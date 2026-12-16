import React, { useEffect, useRef, useState } from 'react';
import { HERITAGE_STATS, type HeritageStat } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

interface HeritageStripProps {
  isMobile: boolean;
}

const MARQUEE_PHRASES = [
  'دار السادة',
  'حلاقة بالموس الياباني',
  'الفوطة الساخنة وزيوت الصندل',
  'صناعة الهيبة منذ ٢٠٠٤',
  'دهن العود المعتّق',
  'عناية ملكية متكاملة',
];

const AnimatedStatItem: React.FC<{ stat: HeritageStat; active: boolean; delay: number }> = ({
  stat,
  active,
  delay,
}) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(stat.value);
      return;
    }

    const duration = 1400;
    const startTime = performance.now() + delay * 1000;
    let rafId = 0;

    const tick = (now: number) => {
      if (now < startTime) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(stat.value * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(stat.value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, delay, stat.value]);

  const formatted = stat.decimals
    ? display.toFixed(stat.decimals)
    : Math.round(display).toLocaleString('en-US');

  return (
    <div className="flex flex-col items-start border-t border-[#141821]/15 pt-5">
      <div
        dir="ltr"
        className="font-mono-num font-medium text-[#141821] tracking-tight"
        style={{ fontSize: 'clamp(1.85rem, 2.8vw, 2.75rem)', lineHeight: 1.05 }}
      >
        {stat.prefix ?? ''}
        {formatted}
        {stat.suffix ?? ''}
      </div>
      <div className="font-ruqaa font-bold text-xl text-[#141821] mt-2">
        {stat.label}
      </div>
      <div className="font-body text-xs sm:text-sm text-[#433A2D] mt-1">
        {stat.detail}
      </div>
    </div>
  );
};

export const HeritageStrip: React.FC<HeritageStripProps> = ({ isMobile }) => {
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setStatsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full" style={{ marginTop: isMobile ? 'calc(72 * var(--u))' : 'calc(96 * var(--u))' }}>
      {/* Animated Calligraphic Heritage Marquee Ribbon */}
      <div
        aria-hidden="true"
        className="hs-marquee-wrap w-full overflow-hidden bg-[#141821] text-[#D2A65A] border-y border-[#D2A65A]/20 select-none"
        style={{ paddingBlock: isMobile ? 'calc(14 * var(--u))' : 'calc(18 * var(--u))' }}
      >
        <div className="hs-marquee-track items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {MARQUEE_PHRASES.map((phrase, idx) => (
                <React.Fragment key={`${dup}-${idx}`}>
                  <span
                    className="font-ruqaa font-bold whitespace-nowrap px-[calc(26*var(--u))]"
                    style={{
                      fontSize: isMobile ? 'calc(20 * var(--u))' : 'calc(26 * var(--u))',
                    }}
                  >
                    {phrase}
                  </span>
                  <span className="text-[#F1EEE8]/30 text-sm">✦</span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Scroll-Triggered Heritage Numbers Strip */}
      <div
        ref={statsRef}
        className="max-w-[1360px] mx-auto"
        style={{
          paddingTop: isMobile ? 'calc(44 * var(--u))' : 'calc(64 * var(--u))',
          paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
        }}
      >
        <RevealBlock delay={0}>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
            {HERITAGE_STATS.map((stat, idx) => (
              <AnimatedStatItem
                key={stat.id}
                stat={stat}
                active={statsVisible}
                delay={idx * 0.1}
              />
            ))}
          </div>
        </RevealBlock>
      </div>
    </div>
  );
};
