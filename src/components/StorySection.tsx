import React, { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';
import { SeamlessVideoLoop } from './SeamlessVideoLoop';

interface StorySectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
  onBookNow: () => void;
}

export const StorySection: React.FC<StorySectionProps> = ({
  viewportMode,
  onBookNow,
}) => {
  const mediaRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = mediaRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isDesktop = viewportMode === 'desktop';
  const isTablet = viewportMode === 'tablet';
  const isMobile = viewportMode === 'mobile';

  const containerStyle: React.CSSProperties = isMobile
    ? {
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: 'calc(40 * var(--u))',
        paddingTop: 'calc(110 * var(--u))',
        paddingInline: 'calc(20 * var(--u))',
      }
    : isTablet
      ? {
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'calc(56 * var(--u))',
          paddingTop: 'calc(170 * var(--u))',
          paddingInline: 'calc(44 * var(--u))',
          alignItems: 'start',
        }
      : {
          display: 'grid',
          gridTemplateColumns: 'calc(560 * var(--u)) 1fr',
          gap: 'calc(96 * var(--u))',
          paddingTop: 'calc(150 * var(--u))',
          paddingInlineStart: 'calc(66 * var(--u))',
          paddingInlineEnd: 'calc(34 * var(--u))',
          alignItems: 'start',
        };

  return (
    <section
      id="story"
      aria-label="قصتنا"
      className="w-full text-[#141821]"
      style={containerStyle}
    >
      {/* Editorial Story Copy */}
      <div className="flex flex-col items-start">
        <RevealBlock delay={0}>
          <p
            className="font-ruqaa font-normal text-[#141821] m-0"
            style={{
              fontSize: isMobile ? 'calc(28 * var(--u))' : 'calc(36 * var(--u))',
              lineHeight: 1.25,
            }}
          >
            قصتنا
          </p>
        </RevealBlock>

        <RevealBlock delay={0.08}>
          <h2
            className="font-ruqaa font-bold text-[#141821]"
            style={{
              fontSize: isMobile
                ? 'calc(50 * var(--u))'
                : isTablet
                  ? 'calc(68 * var(--u))'
                  : 'calc(84 * var(--u))',
              lineHeight: 1.14,
              marginTop: isDesktop ? 'calc(36 * var(--u))' : 'calc(28 * var(--u))',
              marginBottom: isDesktop ? 'calc(32 * var(--u))' : 'calc(24 * var(--u))',
            }}
          >
            <span className="block">عشرون عاماً،</span>
            <span className="block">صِيغت في</span>
            <span className="block">النحاس.</span>
          </h2>
        </RevealBlock>

        <RevealBlock delay={0.16}>
          <p
            className="font-body font-normal text-[#2B2F38] m-0"
            style={{
              fontSize: isMobile ? 'calc(17 * var(--u))' : 'calc(19 * var(--u))',
              lineHeight: 1.65,
              maxWidth: 'calc(500 * var(--u))',
            }}
          >
            منذ عام ٢٠٠٤، ظلّت دار السادة ملاذاً للحلاقة الكلاسيكية الملكية — قصّات متقنة،
            حلاقة ناعمة بالموس والفوطة الساخنة، وعناية فائقة بأدق التفاصيل. على أسس الحِرفة
            والأصالة والوقار المعاصر، نتمسّك بمبدأ واحد بسيط: فخامة حقيقية، تُؤدّى على
            أصولها.
          </p>
        </RevealBlock>

        <RevealBlock delay={0.24} style={{ marginTop: 'calc(40 * var(--u))' }}>
          <button type="button" onClick={onBookNow} className="hs-btn hs-btn-ink">
            استكشف الباقات
          </button>
        </RevealBlock>
      </div>

      {/* Story Still + Cropped Seamless Razor Loop */}
      <RevealBlock delay={0.14} className="w-full">
        <div
          ref={mediaRef}
          className="relative w-full overflow-hidden bg-[#1e2128]"
          style={{ aspectRatio: '1532 / 1248' }}
        >
          <img
            src={ASSETS.storyStill}
            alt="حلاقة كلاسيكية بالموس في دار السادة"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 overflow-hidden">
            <SeamlessVideoLoop
              src={ASSETS.storyRazorLoop}
              active={inView}
              loopAt={4.0}
              fadeDuration={200}
              videoClassName="max-w-none"
              videoStyle={{
                width: '108.616%',
                left: '-4.308%',
                right: 'auto',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>
        </div>
      </RevealBlock>
    </section>
  );
};
