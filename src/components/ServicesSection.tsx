import React, { useEffect, useRef } from 'react';
import { ASSETS, SERVICES, type ServiceItem } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

import type { ScrollSubscriber } from './Navbar';

interface ServicesSectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
  subscribeScroll: (cb: ScrollSubscriber) => () => void;
  onSelectService: (service: ServiceItem) => void;
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  viewportMode,
  subscribeScroll,
  onSelectService,
}) => {
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const imgRefs = useRef<Array<HTMLDivElement | null>>([]);
  const isMobile = viewportMode === 'mobile';
  const isTablet = viewportMode === 'tablet';

  useEffect(() => {
    const updateCards = () => {
      const vh = window.innerHeight || 1;
      const uPx =
        viewportMode === 'mobile'
          ? window.innerWidth / 420
          : viewportMode === 'tablet'
            ? window.innerWidth / 1000
            : window.innerWidth / 1440;

      for (let i = 0; i < SERVICES.length; i++) {
        const cardEl = cardRefs.current[i];
        const imgEl = imgRefs.current[i];
        if (!cardEl) continue;

        const rect = cardEl.getBoundingClientRect();
        const prevRise = Number(cardEl.dataset.risePx || '0');
        const naturalTop = rect.top - prevRise;
        const cardHeight = rect.height;

        const stagger = viewportMode === 'desktop' ? i * 0.07 : (i % 2) * 0.08;
        const rawQ = (vh - naturalTop) / (0.6 * vh) - stagger;
        const q = easeOutCubic(clamp(rawQ, 0, 1));
        const risePx = (1 - q) * 160 * uPx;

        cardEl.dataset.risePx = String(risePx);
        cardEl.style.transform = `translate3d(0, ${risePx.toFixed(2)}px, 0)`;

        if (imgEl) {
          const k = clamp((vh - naturalTop) / (vh + cardHeight), 0, 1);
          const driftPx = (0.5 - k) * 0.1 * cardHeight;
          imgEl.style.transform = `translate3d(0, ${driftPx.toFixed(2)}px, 0) scale(1.08)`;
        }
      }
    };

    const unsubscribe = subscribeScroll(updateCards);
    updateCards();
    return unsubscribe;
  }, [subscribeScroll, viewportMode]);

  const gridStyle: React.CSSProperties = isMobile
    ? {
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        columnGap: 'calc(10 * var(--u))',
        rowGap: 'calc(24 * var(--u))',
        paddingTop: 'calc(28 * var(--u))',
        paddingInline: 'calc(20 * var(--u))',
      }
    : isTablet
      ? {
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          columnGap: 'calc(16 * var(--u))',
          rowGap: 'calc(30 * var(--u))',
          paddingTop: 'calc(32 * var(--u))',
          paddingInline: 'calc(29 * var(--u))',
        }
      : {
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: 'calc(10 * var(--u))',
          paddingTop: 'calc(28 * var(--u))',
          paddingInline: 'calc(29 * var(--u))',
        };

  return (
    <section
      id="services"
      aria-label="خدمات الحلاقة"
      className="w-full text-[#141821]"
      style={{
        paddingTop: isTablet
          ? 'calc(90 * var(--u))'
          : isMobile
            ? 'calc(64 * var(--u))'
            : 'calc(72 * var(--u))',
      }}
    >
      {/* Subtle Arabic Ruq'ah editorial header */}
      <div
        className="flex flex-wrap items-baseline justify-between gap-[calc(12*var(--u))]"
        style={{
          paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(29 * var(--u))',
        }}
      >
        <RevealBlock delay={0}>
          <h2
            className="font-ruqaa font-bold text-[#141821] m-0"
            style={{
              fontSize: isMobile
                ? 'calc(30 * var(--u))'
                : isTablet
                  ? 'calc(38 * var(--u))'
                  : 'calc(42 * var(--u))',
              lineHeight: 1.2,
            }}
          >
            خدمات الحلاقة والعناية
          </h2>
        </RevealBlock>
        <RevealBlock delay={0.08}>
          <p
            className="font-body text-[#30343d] m-0"
            style={{
              fontSize: isMobile ? 'calc(13.5 * var(--u))' : 'calc(15 * var(--u))',
            }}
          >
            اختر الإطلالة المناسبة لحجز موعدك مباشرة
          </p>
        </RevealBlock>
      </div>

      {/* 4 Portrait Service Cards */}
      <div style={gridStyle}>
        {SERVICES.map((service, index) => (
          <button
            key={service.id}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            type="button"
            onClick={() => onSelectService(service)}
            className="group text-start bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B8893A] focus-visible:outline-offset-4 will-change-transform"
          >
            <div
              className="relative w-full overflow-hidden bg-[#d8d3c9]"
              style={{ aspectRatio: '268 / 318' }}
            >
              <div
                ref={(el) => {
                  imgRefs.current[index] = el;
                }}
                role="img"
                aria-label={service.title}
                className="w-full h-full will-change-transform transition-[filter] duration-300 group-hover:brightness-105"
                style={{
                  backgroundImage: `url("${ASSETS.servicePortraits}")`,
                  backgroundSize: '200% 200%',
                  backgroundPosition: `${service.gridX * 100}% ${service.gridY * 100}%`,
                  backgroundRepeat: 'no-repeat',
                  aspectRatio: '4 / 5',
                  transform: 'scale(1.08)',
                }}
              />
            </div>

            <h3
              className="font-ruqaa font-bold text-[#141821] m-0 transition-colors duration-200 group-hover:text-[#B8893A]"
              style={{
                fontSize: isMobile
                  ? 'calc(17.5 * var(--u))'
                  : isTablet
                    ? 'calc(28 * var(--u))'
                    : 'calc(25 * var(--u))',
                marginTop: isMobile ? 'calc(14 * var(--u))' : 'calc(22 * var(--u))',
                lineHeight: 1.25,
              }}
            >
              {service.title}
            </h3>
            <p
              className="font-body text-[#30343d] m-0"
              style={{
                fontSize: isMobile
                  ? 'calc(13.5 * var(--u))'
                  : isTablet
                    ? 'calc(18 * var(--u))'
                    : 'calc(15 * var(--u))',
                marginTop: 'calc(6 * var(--u))',
                lineHeight: 1.5,
              }}
            >
              {service.caption}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
};
