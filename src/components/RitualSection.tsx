import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { ASSETS, RITUAL_STEPS } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

import type { ScrollSubscriber } from './Navbar';

interface RitualSectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
  subscribeScroll: (cb: ScrollSubscriber) => () => void;
  onBookRitual: () => void;
}

export const RitualSection: React.FC<RitualSectionProps> = ({
  viewportMode,
  subscribeScroll,
  onBookRitual,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const isMobile = viewportMode === 'mobile';
  const isTablet = viewportMode === 'tablet';

  // Gentle auto-advance every 5.5s unless user is interacting
  useEffect(() => {
    if (paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % RITUAL_STEPS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  // Subtle scroll-linked parallax on the ritual photography (0 React renders)
  useEffect(() => {
    const updateParallax = () => {
      const wrap = imgWrapRef.current;
      const img = imgRef.current;
      if (!wrap || !img) return;

      const rect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      const shift = (0.5 - progress) * 28;
      img.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(1.08)`;
    };

    const unsubscribe = subscribeScroll(updateParallax);
    updateParallax();
    return unsubscribe;
  }, [subscribeScroll]);

  const activeStep = RITUAL_STEPS[activeIndex];

  return (
    <section
      id="ritual"
      aria-label="طقوس دار السادة"
      className="relative w-full bg-[#0F141E] text-[#F1EEE8] overflow-hidden"
      style={{
        marginTop: isMobile ? 'calc(76 * var(--u))' : 'calc(112 * var(--u))',
        paddingBlock: isMobile ? 'calc(72 * var(--u))' : 'calc(108 * var(--u))',
        paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="max-w-[1360px] mx-auto">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealBlock delay={0}>
            <p
              className="font-ruqaa font-normal text-[#D2A65A] m-0"
              style={{ fontSize: isMobile ? 'calc(22 * var(--u))' : 'calc(28 * var(--u))' }}
            >
              طقوس العناية الملكية
            </p>
            <h2
              className="font-ruqaa font-bold text-[#F1EEE8] m-0 mt-2"
              style={{
                fontSize: isMobile
                  ? 'calc(38 * var(--u))'
                  : isTablet
                    ? 'calc(50 * var(--u))'
                    : 'calc(62 * var(--u))',
                lineHeight: 1.15,
              }}
            >
              أربع مراحل تصنع الفارق.
            </h2>
          </RevealBlock>

          <RevealBlock delay={0.1}>
            <button
              type="button"
              onClick={onBookRitual}
              className="hs-btn hs-btn-brass inline-flex items-center gap-2"
            >
              <span>احجز تجربتك الملكية</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </RevealBlock>
        </div>

        {/* Main Asymmetric Interactive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mt-12 items-stretch">
          {/* Interactive 4-Step Rail */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            {RITUAL_STEPS.map((step, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={step.number}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setPaused(true);
                  }}
                  className={`group relative w-full text-start p-5 border transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#171d2a] border-[#D2A65A]/55'
                      : 'bg-transparent border-[#F1EEE8]/10 hover:border-[#F1EEE8]/28 hover:bg-[#F1EEE8]/[0.03]'
                  }`}
                >
                  {/* Animated active progress bar on top */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#D2A65A] origin-right transition-transform duration-500"
                    style={{ transform: isActive ? 'scaleX(1)' : 'scaleX(0)' }}
                  />

                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-3">
                      <span
                        className={`font-ruqaa font-bold text-xl transition-colors ${
                          isActive ? 'text-[#D2A65A]' : 'text-[#F1EEE8]/40'
                        }`}
                      >
                        {step.number}.
                      </span>
                      <h3
                        className={`font-ruqaa font-bold text-2xl m-0 transition-colors ${
                          isActive
                            ? 'text-[#F1EEE8]'
                            : 'text-[#F1EEE8]/75 group-hover:text-[#F1EEE8]'
                        }`}
                      >
                        {step.title}
                      </h3>
                    </div>
                    <span className="font-body text-xs text-[#D2A65A]/80 shrink-0">
                      {step.duration}
                    </span>
                  </div>

                  {/* Smooth expandable description for active step */}
                  <div className={`hs-accordion-content ${isActive ? 'is-open' : ''}`}>
                    <div className="hs-accordion-inner">
                      <p className="font-body text-sm text-[#F1EEE8]/75 leading-relaxed mt-3 mb-0">
                        {step.description}
                      </p>
                      <div className="font-body text-xs text-[#D2A65A]/90 mt-3 pt-2.5 border-t border-[#F1EEE8]/10">
                        {step.detail}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Cinematic Ritual Photography & Active Stage Caption */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              ref={imgWrapRef}
              className="relative flex-1 min-h-[280px] sm:min-h-[380px] overflow-hidden border border-[#F1EEE8]/12 bg-[#141821]"
            >
              <img
                ref={imgRef}
                src={ASSETS.ritualTools}
                alt="أدوات الحلاقة الملكية في دار السادة: موس ياباني وفوطة ساخنة وزيت عود"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover will-change-transform"
                style={{ transform: 'scale(1.08)' }}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0F141E] via-[#0F141E]/25 to-transparent"
              />

              {/* Live Active Step Overlay Caption */}
              <div
                key={activeStep.number}
                className="animate-panel-in absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-wrap items-end justify-between gap-4"
              >
                <div className="max-w-lg">
                  <div className="font-body text-xs text-[#D2A65A]">
                    المرحلة {activeStep.number} من ٠٤ · {activeStep.duration}
                  </div>
                  <div className="font-ruqaa font-bold text-2xl sm:text-3xl text-[#F1EEE8] mt-1">
                    {activeStep.title}
                  </div>
                </div>

                {/* Step progress indicators */}
                <div className="flex items-center gap-2">
                  {RITUAL_STEPS.map((s, idx) => (
                    <button
                      key={s.number}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setPaused(true);
                      }}
                      aria-label={`المرحلة ${s.number}: ${s.title}`}
                      className={`h-1.5 border-0 p-0 cursor-pointer transition-all duration-300 ${
                        idx === activeIndex
                          ? 'w-8 bg-[#D2A65A]'
                          : 'w-2.5 bg-[#F1EEE8]/30 hover:bg-[#F1EEE8]/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
