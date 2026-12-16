import React, { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/barbershopData';
import { decodeWalkVideoWithWebCodecs, WalkFrameStore } from '../lib/videoDecoder';
import { SeamlessVideoLoop } from './SeamlessVideoLoop';

interface HeroWalkInProps {
  scrollYRef: React.RefObject<number>;
  viewportHeight: number;
  isMobile: boolean;
  onBookNow: () => void;
  onSeePrices: () => void;
  onOurStory: () => void;
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

export const HeroWalkIn: React.FC<HeroWalkInProps> = ({
  scrollYRef,
  viewportHeight,
  isMobile,
  onBookNow,
  onSeePrices,
  onOurStory,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<WalkFrameStore | null>(null);
  const posterImgRef = useRef<HTMLImageElement | null>(null);
  const smoothPRef = useRef(0);
  const lastRenderedPRef = useRef(-1);
  const needsRedrawRef = useRef(true);
  const atChairRef = useRef(false);
  const inWalkResetRef = useRef(true);
  const vhRef = useRef(viewportHeight);
  const isMobileRef = useRef(isMobile);

  const [atChair, setAtChair] = useState(false);
  const [resetIdle, setResetIdle] = useState(true);

  vhRef.current = viewportHeight;
  isMobileRef.current = isMobile;

  // Track height: WALK + HOLD + 2 * vh (WALK = 1.2vh, HOLD = 0.35vh)
  const walkPx = Math.round(1.2 * viewportHeight);
  const holdPx = Math.round(0.35 * viewportHeight);
  const trackHeight = walkPx + holdPx + 2 * viewportHeight;

  useEffect(() => {
    const controller = new AbortController();
    const store = new WalkFrameStore();
    storeRef.current = store;

    const drawCover = (
      ctx: CanvasRenderingContext2D,
      source: CanvasImageSource,
      srcW: number,
      srcH: number,
      cw: number,
      ch: number,
      p: number,
      mobile: boolean,
      alpha = 1,
      extraScale = 1
    ) => {
      if (!srcW || !srcH || !cw || !ch) return;
      const scale = Math.max(cw / srcW, ch / srcH) * extraScale;
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const anchorX = mobile ? 0.5 - 0.12 * p : 0.5;
      const dx = (cw - drawW) * anchorX;
      const dy = (ch - drawH) * 0.5;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(source, dx, dy, drawW, drawH);
      ctx.restore();
    };

    const drawCurrentFrame = (p: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const mobile = isMobileRef.current;

      if (store.ready) {
        const f = p * (store.count - 1);
        const idx0 = Math.floor(f);
        const idx1 = Math.min(store.count - 1, idx0 + 1);
        const frac = f - idx0;

        store.prefetchAround(idx0, () => {
          needsRedrawRef.current = true;
        });

        const bmp0 = store.getBitmap(idx0);
        const bmp1 = idx1 !== idx0 ? store.getBitmap(idx1) : null;

        if (bmp0) {
          drawCover(ctx, bmp0, bmp0.width, bmp0.height, cw, ch, p, mobile, 1);
          if (bmp1 && frac > 0.005) {
            drawCover(ctx, bmp1, bmp1.width, bmp1.height, cw, ch, p, mobile, frac);
          }
          return;
        }

        // Fast scrub safety: draw nearest cached frame so we NEVER flash back to street poster
        const nearest = store.getNearestBitmap(idx0);
        if (nearest) {
          drawCover(ctx, nearest, nearest.width, nearest.height, cw, ch, p, mobile, 1);
          return;
        }
      }

      // Crisp street plate poster while frames decode (gentle zoom if user scrolls early)
      const poster = posterImgRef.current;
      if (poster && poster.complete && poster.naturalWidth > 0) {
        const gentleZoom = 1 + p * 0.06;
        drawCover(
          ctx,
          poster,
          poster.naturalWidth,
          poster.naturalHeight,
          cw,
          ch,
          p,
          mobile,
          1,
          gentleZoom
        );
      } else {
        ctx.fillStyle = '#0F141E';
        ctx.fillRect(0, 0, cw, ch);
      }
    };

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(window.innerWidth * dpr);
      const h = Math.round(window.innerHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      needsRedrawRef.current = true;
      drawCurrentFrame(smoothPRef.current);
    };

    // Load street poster immediately
    const poster = new Image();
    poster.crossOrigin = 'anonymous';
    poster.referrerPolicy = 'no-referrer';
    poster.onload = () => {
      needsRedrawRef.current = true;
      drawCurrentFrame(smoothPRef.current);
    };
    poster.src = ASSETS.streetPlate;
    posterImgRef.current = poster;

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Background WebCodecs frame decoding (non-blocking, batched, zero freeze)
    decodeWalkVideoWithWebCodecs(ASSETS.walkFilm, controller.signal)
      .then((blobs) => {
        if (controller.signal.aborted || blobs.length === 0) return;
        store.setBlobs(blobs);
        // Pre-warm opening 22 frames immediately for instant 0ms scroll start
        store.prewarmRange(0, Math.min(22, blobs.length - 1), () => {
          needsRedrawRef.current = true;
        });
        needsRedrawRef.current = true;
      })
      .catch(() => {
        // Silent graceful degradation: street plate + idle chair loop still work seamlessly
      });

    // Dedicated zero-React-render RAF loop for velvet 60-120fps scrubbing
    let rafId = 0;
    const tick = () => {
      const vh = vhRef.current || window.innerHeight || 900;
      const wPx = Math.max(1, 1.2 * vh);
      const hPx = 0.35 * vh;
      const totalHero = wPx + hPx + 2 * vh;
      const y = scrollYRef.current ?? 0;

      // Only run canvas work while hero is within view
      if (y <= totalHero + 200) {
        const targetP = clamp(y / wPx, 0, 1);
        const diff = targetP - smoothPRef.current;

        if (Math.abs(diff) > 0.0004) {
          smoothPRef.current += diff * 0.24;
        } else {
          smoothPRef.current = targetP;
        }

        const p = smoothPRef.current;

        // Update scroll cue directly via DOM ref (0 React renders)
        if (cueRef.current) {
          const cueOpacity = clamp(1 - p / 0.06, 0, 1);
          cueRef.current.style.opacity = cueOpacity.toFixed(3);
          cueRef.current.style.visibility = cueOpacity > 0.005 ? 'visible' : 'hidden';
        }

        // Only redraw canvas when progress actually moved or new bitmap arrived
        if (
          needsRedrawRef.current ||
          Math.abs(p - lastRenderedPRef.current) > 0.0003
        ) {
          drawCurrentFrame(p);
          lastRenderedPRef.current = p;
          needsRedrawRef.current = false;
        }

        // Discrete boolean transitions only (no per-frame setState!)
        const nextAtChair = p >= 0.992 && y < wPx + hPx + vh;
        if (nextAtChair !== atChairRef.current) {
          atChairRef.current = nextAtChair;
          setAtChair(nextAtChair);
        }

        const nextResetIdle = p < 0.94;
        if (nextResetIdle !== inWalkResetRef.current) {
          inWalkResetRef.current = nextResetIdle;
          setResetIdle(nextResetIdle);
        }
      } else if (atChairRef.current) {
        atChairRef.current = false;
        setAtChair(false);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      controller.abort();
      store.dispose();
      storeRef.current = null;
    };
  }, [scrollYRef]);

  const idleVideoObjectPosition = isMobile ? '38% 50%' : '50% 50%';

  return (
    <section
      aria-label="مدخل دار السادة للحلاقة الكلاسيكية"
      className="relative w-full bg-[#0F141E]"
      style={{ height: `${trackHeight}px` }}
    >
      <div className="sticky top-0 w-full h-screen overflow-hidden bg-[#0F141E]">
        {/* Scrubbed walk-in film canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          aria-label="جولة تفاعلية داخل دار السادة للحلاقة الملكية"
        />

        {/* Chair idle seamless loop fading in smoothly over 0.35s */}
        <div
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{
            opacity: atChair ? 1 : 0,
            transition: 'opacity 0.35s ease',
          }}
        >
          <SeamlessVideoLoop
            src={ASSETS.chairIdleLoop}
            active={atChair}
            loopAt={4.0}
            fadeDuration={260}
            resetOnInactive={resetIdle}
            videoStyle={{ objectPosition: idleVideoObjectPosition }}
          />
        </div>

        {/* Bottom 46% dark gradient scrim at the chair */}
        <div
          className="absolute inset-x-0 bottom-0 h-[46%] pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(10,12,18,0.82) 0%, rgba(10,12,18,0.36) 55%, rgba(10,12,18,0) 100%)',
            opacity: atChair ? 1 : 0,
            transition: 'opacity 0.6s ease',
          }}
        />

        {/* Initial Scroll Cue (controlled directly via cueRef for 0 re-renders) */}
        <div
          ref={cueRef}
          className="absolute inset-x-0 flex flex-col items-center pointer-events-none select-none z-10"
          style={{
            bottom: isMobile ? 'calc(30 * var(--u))' : 'calc(34 * var(--u))',
          }}
        >
          <span
            className="font-ruqaa font-bold text-[#F1EEE8] reveal-onload drop-shadow-[0_2px_10px_rgba(10,12,18,0.75)]"
            style={{
              fontSize: isMobile ? 'calc(18 * var(--u))' : 'calc(22 * var(--u))',
              animationDelay: '0.24s',
            }}
          >
            مرّر للأسفل لتخطو للداخل
          </span>
          <div
            className="reveal-onload mt-[calc(10*var(--u))]"
            style={{ animationDelay: '0.45s' }}
          >
            <svg
              viewBox="0 0 28 14"
              fill="none"
              aria-hidden="true"
              className="animate-chevron text-[#F1EEE8]"
              style={{
                width: 'calc(28 * var(--u))',
                height: 'calc(14 * var(--u))',
              }}
            >
              <path
                d="M2 2L14 12L26 2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Chair Payoff & Action Buttons */}
        <div
          className="absolute inset-x-0 flex flex-col items-center text-center z-20 px-[calc(20*var(--u))]"
          style={{
            bottom: isMobile ? 'calc(40 * var(--u))' : 'calc(64 * var(--u))',
            gap: 'calc(24 * var(--u))',
            pointerEvents: atChair ? 'auto' : 'none',
          }}
        >
          <h1
            className="font-ruqaa font-bold text-[#F1EEE8] m-0 drop-shadow-[0_4px_20px_rgba(10,12,18,0.5)]"
            style={{
              fontSize: isMobile ? 'calc(44 * var(--u))' : 'calc(62 * var(--u))',
              lineHeight: 1.12,
              opacity: atChair ? 1 : 0,
              transform: atChair ? 'translateY(0)' : 'translateY(calc(18 * var(--u)))',
              transition:
                'opacity 0.45s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            كرسيّك جاهز.
          </h1>

          <div
            className={
              isMobile
                ? 'grid grid-cols-2 w-full max-w-[calc(340*var(--u))]'
                : 'flex flex-wrap items-center justify-center'
            }
            style={{
              gap: isMobile ? 'calc(8 * var(--u))' : 'calc(12 * var(--u))',
              opacity: atChair ? 1 : 0,
              transform: atChair ? 'translateY(0)' : 'translateY(calc(18 * var(--u)))',
              transition:
                'opacity 0.45s ease 0.08s, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.08s',
            }}
          >
            <button
              type="button"
              onClick={onBookNow}
              className={`hs-btn hs-btn-brass ${isMobile ? 'col-span-2 w-full' : ''}`}
            >
              احجز الآن
            </button>
            <button
              type="button"
              onClick={onSeePrices}
              className={`hs-btn hs-btn-ghost ${isMobile ? 'w-full' : ''}`}
            >
              باقات الأسعار
            </button>
            <button
              type="button"
              onClick={onOurStory}
              className={`hs-btn hs-btn-ghost ${isMobile ? 'w-full' : ''}`}
            >
              قصتنا
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
