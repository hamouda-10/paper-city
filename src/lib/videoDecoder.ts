import { createFile, DataStream, Endianness, type MP4BoxBuffer, type Sample } from 'mp4box';

interface DecodedRawFrame {
  blob: Blob;
  mad: number;
}

export class WalkFrameStore {
  private blobs: Blob[] = [];
  private cache = new Map<number, ImageBitmap>();
  private inFlight = new Set<number>();
  private readonly maxCache = 48;
  private disposed = false;

  get count(): number {
    return this.blobs.length;
  }

  get ready(): boolean {
    return this.blobs.length > 0;
  }

  setBlobs(blobs: Blob[]): void {
    this.clearCache();
    this.blobs = blobs;
  }

  getBitmap(index: number): ImageBitmap | null {
    if (this.blobs.length === 0) return null;
    const clamped = Math.max(0, Math.min(this.blobs.length - 1, index));
    const bmp = this.cache.get(clamped);
    if (bmp) {
      // Refresh LRU position
      this.cache.delete(clamped);
      this.cache.set(clamped, bmp);
      return bmp;
    }
    this.requestDecode(clamped);
    return null;
  }

  /**
   * Returns the closest already-decoded ImageBitmap so fast scrubbing NEVER
   * falls back to the street poster or flashes frame 0 mid-walk.
   */
  getNearestBitmap(targetIndex: number): ImageBitmap | null {
    if (this.cache.size === 0) return null;
    let bestBmp: ImageBitmap | null = null;
    let bestDist = Infinity;
    for (const [idx, bmp] of this.cache.entries()) {
      const dist = Math.abs(idx - targetIndex);
      if (dist < bestDist) {
        bestDist = dist;
        bestBmp = bmp;
      }
    }
    return bestBmp;
  }

  /**
   * Pre-warm the opening frames immediately so the start of the walk has 0ms latency.
   */
  prewarmRange(start: number, end: number, onFirstReady?: () => void): void {
    if (this.disposed || this.blobs.length === 0) return;
    const clampedStart = Math.max(0, start);
    const clampedEnd = Math.min(this.blobs.length - 1, end);
    for (let i = clampedStart; i <= clampedEnd; i++) {
      this.requestDecode(i, i === clampedStart ? onFirstReady : undefined);
    }
  }

  /**
   * Keep up to 48 decoded ImageBitmaps in an LRU around center (4 behind, 12 ahead).
   */
  prefetchAround(center: number, onDecoded?: () => void): void {
    if (this.disposed || this.blobs.length === 0) return;
    const n = this.blobs.length;
    const base = Math.max(0, Math.min(n - 1, Math.round(center)));
    const order: number[] = [base];
    for (let offset = 1; offset <= 12; offset++) {
      if (base + offset < n) order.push(base + offset);
      if (offset <= 4 && base - offset >= 0) order.push(base - offset);
    }
    for (const idx of order) {
      this.requestDecode(idx, idx === base || idx === base + 1 ? onDecoded : undefined);
    }
  }

  private requestDecode(index: number, onDecoded?: () => void): void {
    if (
      this.disposed ||
      index < 0 ||
      index >= this.blobs.length ||
      this.cache.has(index) ||
      this.inFlight.has(index)
    ) {
      return;
    }

    this.inFlight.add(index);
    const blob = this.blobs[index];
    createImageBitmap(blob)
      .then((bmp) => {
        this.inFlight.delete(index);
        if (this.disposed) {
          try {
            bmp.close();
          } catch {
            // Ignore
          }
          return;
        }
        this.cache.set(index, bmp);
        this.evictIfNeeded();
        if (onDecoded) onDecoded();
      })
      .catch(() => {
        this.inFlight.delete(index);
      });
  }

  private evictIfNeeded(): void {
    while (this.cache.size > this.maxCache) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey === undefined) break;
      const bmp = this.cache.get(oldestKey);
      this.cache.delete(oldestKey);
      if (bmp) {
        try {
          bmp.close();
        } catch {
          // Ignore
        }
      }
    }
  }

  clearCache(): void {
    for (const bmp of this.cache.values()) {
      try {
        bmp.close();
      } catch {
        // Ignore
      }
    }
    this.cache.clear();
    this.inFlight.clear();
  }

  dispose(): void {
    this.disposed = true;
    this.clearCache();
    this.blobs = [];
  }
}

function extractCodecDescription(
  mp4boxfile: ReturnType<typeof createFile>,
  trackId: number
): Uint8Array | undefined {
  const trak = mp4boxfile.getTrackById(trackId) as unknown as
    | {
        mdia?: {
          minf?: {
            stbl?: {
              stsd?: {
                entries?: Array<Record<string, unknown>>;
              };
            };
          };
        };
      }
    | undefined;

  const entries = trak?.mdia?.minf?.stbl?.stsd?.entries;
  if (!entries || entries.length === 0) return undefined;

  for (const entry of entries) {
    const box = (entry.avcC || entry.hvcC || entry.vpcC || entry.av1C) as
      | { write?: (stream: DataStream) => void }
      | undefined;
    if (box && typeof box.write === 'function') {
      const stream = new DataStream(undefined, 0, Endianness.BIG_ENDIAN);
      box.write(stream);
      return new Uint8Array(stream.buffer, 8);
    }
  }
  return undefined;
}

function computeMAD(prev: Uint8ClampedArray | null, curr: Uint8ClampedArray): number {
  if (!prev) return 0;
  let sum = 0;
  const len = curr.length;
  for (let i = 0; i < len; i += 4) {
    sum +=
      Math.abs(curr[i] - prev[i]) +
      Math.abs(curr[i + 1] - prev[i + 1]) +
      Math.abs(curr[i + 2] - prev[i + 2]);
  }
  return sum / ((len / 4) * 3);
}

function yieldToMain(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

interface DemuxResult {
  codec: string;
  width: number;
  height: number;
  description?: Uint8Array;
  samples: Sample[];
}

function demuxMp4Samples(arrayBuffer: ArrayBuffer): Promise<DemuxResult> {
  return new Promise((resolve, reject) => {
    const mp4boxfile = createFile(true);
    let codec = '';
    let width = 1920;
    let height = 1080;
    let description: Uint8Array | undefined;
    let expectedSamples = 0;
    const collected: Sample[] = [];
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      resolve({ codec, width, height, description, samples: collected });
    };

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    mp4boxfile.onError = (_module: string, message: string) => {
      fail(new Error(`MP4Box error: ${message}`));
    };

    mp4boxfile.onReady = (info) => {
      const videoTrack = info.videoTracks[0];
      if (!videoTrack) {
        fail(new Error('No video track found'));
        return;
      }
      codec = videoTrack.codec;
      width = videoTrack.video?.width ?? videoTrack.track_width ?? 1920;
      height = videoTrack.video?.height ?? videoTrack.track_height ?? 1080;
      description = extractCodecDescription(mp4boxfile, videoTrack.id);
      expectedSamples = videoTrack.nb_samples;

      mp4boxfile.setExtractionOptions(videoTrack.id, null, {
        nbSamples: Math.max(expectedSamples, 300),
      });
      mp4boxfile.start();
    };

    mp4boxfile.onSamples = (_trackId: number, _user: unknown, samples: Sample[]) => {
      for (const s of samples) {
        collected.push(s);
      }
      if (expectedSamples > 0 && collected.length >= expectedSamples) {
        finish();
      }
    };

    const mp4Buf = arrayBuffer as MP4BoxBuffer;
    mp4Buf.fileStart = 0;
    mp4boxfile.appendBuffer(mp4Buf);
    mp4boxfile.flush();

    // If flush extracted all available samples synchronously/asynchronously
    window.setTimeout(() => {
      if (!settled) {
        if (collected.length > 0) finish();
        else fail(new Error('MP4 demux timed out'));
      }
    }, 1500);
  });
}

/**
 * Decode walk-in MP4 smoothly without freezing the main thread:
 * - Demuxes cleanly with mp4box
 * - Validates codec support with VideoDecoder.isConfigSupported
 * - Uses ONE reusable OffscreenCanvas at crisp 1280x720 (desktop) / 854x480 (mobile)
 * - Decodes in small yielded batches so UI animations stay at 60fps during load
 * - Deduplicates repeated neighbor frames via 32x18 MAD
 */
export async function decodeWalkVideoWithWebCodecs(
  url: string,
  signal?: AbortSignal
): Promise<Blob[]> {
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    throw new Error('WebCodecs unavailable');
  }

  const response = await fetch(url, { signal, mode: 'cors' });
  if (!response.ok) {
    throw new Error(`Fetch walk film failed: ${response.status}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  if (signal?.aborted) throw new Error('Aborted');

  const demuxed = await demuxMp4Samples(arrayBuffer);
  if (signal?.aborted) throw new Error('Aborted');

  const config: VideoDecoderConfig = {
    codec: demuxed.codec,
    codedWidth: demuxed.width,
    codedHeight: demuxed.height,
    description: demuxed.description,
    hardwareAcceleration: 'prefer-hardware',
  };

  const support = await VideoDecoder.isConfigSupported(config);
  if (!support.supported) {
    // Try software fallback config
    config.hardwareAcceleration = 'no-preference';
    const fallbackSupport = await VideoDecoder.isConfigSupported(config);
    if (!fallbackSupport.supported) {
      throw new Error('VideoDecoder codec unsupported');
    }
  }

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
  const targetW = isDesktop ? 1280 : 854;
  const targetH = isDesktop ? 720 : 480;

  const mainCanvas = new OffscreenCanvas(targetW, targetH);
  const mainCtx = mainCanvas.getContext('2d', { alpha: false });
  if (!mainCtx) throw new Error('OffscreenCanvas 2D unavailable');

  const thumbW = 32;
  const thumbH = 18;
  const thumbCanvas = new OffscreenCanvas(thumbW, thumbH);
  const thumbCtx = thumbCanvas.getContext('2d', { willReadFrequently: true });
  if (!thumbCtx) throw new Error('Thumbnail 2D unavailable');

  const pendingFrames: VideoFrame[] = [];
  let decoderError: Error | null = null;

  const decoder = new VideoDecoder({
    output: (frame: VideoFrame) => {
      if (signal?.aborted) {
        frame.close();
        return;
      }
      pendingFrames.push(frame);
    },
    error: (err) => {
      decoderError = err instanceof Error ? err : new Error(String(err));
    },
  });

  const rawFrames: DecodedRawFrame[] = [];
  let prevThumb: Uint8ClampedArray | null = null;

  const drainPendingFrames = async () => {
    while (pendingFrames.length > 0) {
      const frame = pendingFrames.shift()!;
      try {
        if (signal?.aborted) {
          frame.close();
          continue;
        }
        mainCtx.drawImage(frame, 0, 0, targetW, targetH);
        thumbCtx.drawImage(frame, 0, 0, thumbW, thumbH);
        frame.close();

        const thumbData = thumbCtx.getImageData(0, 0, thumbW, thumbH).data;
        const mad = computeMAD(prevThumb, thumbData);
        prevThumb = new Uint8ClampedArray(thumbData);

        const blob = await mainCanvas.convertToBlob({
          type: 'image/jpeg',
          quality: 0.85,
        });
        rawFrames.push({ blob, mad });
      } catch {
        try {
          frame.close();
        } catch {
          // Ignore
        }
      }
    }
  };

  try {
    decoder.configure(config);

    // Feed chunks in smooth small batches with backpressure & main-thread yields
    const BATCH = 6;
    for (let i = 0; i < demuxed.samples.length; i++) {
      if (signal?.aborted) throw new Error('Aborted');
      if (decoderError) throw decoderError;

      const sample = demuxed.samples[i];
      if (!sample.data) continue;

      const chunk = new EncodedVideoChunk({
        type: sample.is_sync ? 'key' : 'delta',
        timestamp: Math.round((1_000_000 * sample.cts) / sample.timescale),
        duration: Math.round((1_000_000 * sample.duration) / sample.timescale),
        data: sample.data,
      });
      decoder.decode(chunk);

      // Drain decoded frames & yield periodically so the page NEVER freezes
      if ((i + 1) % BATCH === 0 || decoder.decodeQueueSize >= 6) {
        await drainPendingFrames();
        await yieldToMain();
      }
    }

    await decoder.flush();
    await drainPendingFrames();
  } finally {
    // Always close any remaining GPU VideoFrames & decoder cleanly
    while (pendingFrames.length > 0) {
      try {
        pendingFrames.shift()?.close();
      } catch {
        // Ignore
      }
    }
    try {
      if (decoder.state !== 'closed') decoder.close();
    } catch {
      // Ignore
    }
  }

  if (signal?.aborted) throw new Error('Aborted');
  if (rawFrames.length === 0) throw new Error('No frames decoded');

  // Filter out near-duplicate frames (< 25% of smaller neighbor MAD)
  const filtered: Blob[] = [];
  const n = rawFrames.length;
  for (let i = 0; i < n; i++) {
    if (i === 0 || i === n - 1) {
      filtered.push(rawFrames[i].blob);
      continue;
    }
    const prevMad = i === 1 ? rawFrames[i + 1].mad : rawFrames[i - 1].mad;
    const nextMad = rawFrames[i + 1].mad;
    const minNeighbor = Math.min(prevMad, nextMad);
    if (minNeighbor > 0 && rawFrames[i].mad < 0.25 * minNeighbor) {
      continue;
    }
    filtered.push(rawFrames[i].blob);
  }

  return filtered;
}
