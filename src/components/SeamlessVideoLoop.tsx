import React, { useEffect, useRef } from 'react';

interface SeamlessVideoLoopProps {
  src: string;
  active: boolean;
  loopAt?: number; // seconds, default 4.0
  fadeDuration?: number; // ms, default 260
  resetOnInactive?: boolean;
  className?: string;
  videoClassName?: string;
  videoStyle?: React.CSSProperties;
}

/**
 * Zero-dip dual-video seamless loop player.
 * Keeps the outgoing video at opacity 1 underneath (zIndex 1) while ONLY the
 * incoming video fades smoothly from 0 -> 1 on top (zIndex 2), preventing any
 * dark flash, alpha dip, or restart glitch at the loop boundary.
 */
export const SeamlessVideoLoop: React.FC<SeamlessVideoLoopProps> = ({
  src,
  active,
  loopAt = 4.0,
  fadeDuration = 260,
  resetOnInactive = false,
  className = '',
  videoClassName = '',
  videoStyle,
}) => {
  const v0Ref = useRef<HTMLVideoElement>(null);
  const v1Ref = useRef<HTMLVideoElement>(null);
  const activeSlotRef = useRef<0 | 1>(0);
  const swappingRef = useRef(false);
  const swapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const v0 = v0Ref.current;
    const v1 = v1Ref.current;
    if (!v0 || !v1) return;

    const applyLayering = (front: 0 | 1, instant: boolean) => {
      const top = front === 0 ? v0 : v1;
      const under = front === 0 ? v1 : v0;

      if (instant) {
        top.style.transition = 'none';
        under.style.transition = 'none';
        top.style.zIndex = '2';
        top.style.opacity = '1';
        under.style.zIndex = '1';
        under.style.opacity = '0';
        return;
      }

      // Under stays solid (opacity 1) while top fades smoothly 0 -> 1 on top
      under.style.transition = 'none';
      under.style.zIndex = '1';
      under.style.opacity = '1';

      top.style.transition = 'none';
      top.style.zIndex = '2';
      top.style.opacity = '0';
      // Force layout flush so CSS transition triggers reliably
      void top.offsetWidth;
      top.style.transition = `opacity ${fadeDuration}ms linear`;
      top.style.opacity = '1';
    };

    if (!active) {
      v0.pause();
      v1.pause();
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
        swapTimerRef.current = null;
      }
      swappingRef.current = false;

      if (resetOnInactive) {
        try {
          if (v0.readyState >= 1) v0.currentTime = 0;
          if (v1.readyState >= 1) v1.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
        activeSlotRef.current = 0;
        applyLayering(0, true);
      }
      return;
    }

    // Ensure current front player is visible and playing
    const initialFront = activeSlotRef.current;
    const frontEl = initialFront === 0 ? v0 : v1;
    applyLayering(initialFront, true);
    frontEl.play().catch(() => {});

    let rafId = 0;
    const tick = () => {
      const currIdx = activeSlotRef.current;
      const curr = currIdx === 0 ? v0 : v1;
      const nextIdx: 0 | 1 = currIdx === 0 ? 1 : 0;
      const next = nextIdx === 0 ? v0 : v1;

      const effectiveLoopAt =
        curr.duration && isFinite(curr.duration)
          ? Math.min(loopAt, Math.max(1, curr.duration - 0.35))
          : loopAt;

      if (!swappingRef.current && curr.currentTime >= effectiveLoopAt && next.readyState >= 2) {
        swappingRef.current = true;
        try {
          next.currentTime = 0;
        } catch {
          // Ignore
        }

        const startCrossfade = () => {
          activeSlotRef.current = nextIdx;
          applyLayering(nextIdx, false);

          swapTimerRef.current = window.setTimeout(() => {
            curr.pause();
            curr.style.transition = 'none';
            curr.style.opacity = '0';
            try {
              curr.currentTime = 0;
            } catch {
              // Ignore
            }
            swappingRef.current = false;
            swapTimerRef.current = null;
          }, fadeDuration + 60);
        };

        const playPromise = next.play();
        if (playPromise) {
          playPromise.then(startCrossfade).catch(() => {
            swappingRef.current = false;
          });
        } else {
          startCrossfade();
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (swapTimerRef.current !== null) {
        window.clearTimeout(swapTimerRef.current);
        swapTimerRef.current = null;
      }
    };
  }, [active, loopAt, fadeDuration, resetOnInactive]);

  const sharedProps = {
    src,
    muted: true,
    playsInline: true,
    preload: 'auto' as const,
    crossOrigin: 'anonymous' as const,
    'aria-hidden': true as const,
  };

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <video
        ref={v0Ref}
        {...sharedProps}
        className={`absolute inset-0 w-full h-full object-cover ${videoClassName}`}
        style={{
          opacity: 1,
          zIndex: 2,
          ...videoStyle,
        }}
      />
      <video
        ref={v1Ref}
        {...sharedProps}
        className={`absolute inset-0 w-full h-full object-cover ${videoClassName}`}
        style={{
          opacity: 0,
          zIndex: 1,
          ...videoStyle,
        }}
      />
    </div>
  );
};
