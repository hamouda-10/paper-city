import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Phone, Clock, Plus } from 'lucide-react';
import { FAQ_ITEMS, GUEST_REVIEWS } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

interface TestimonialsAndFaqSectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
  onOpenBooking: () => void;
}

const ARABIC_INDEX = ['٠١', '٠٢', '٠٣', '٠٤'];

export const TestimonialsAndFaqSection: React.FC<TestimonialsAndFaqSectionProps> = ({
  viewportMode,
  onOpenBooking,
}) => {
  const [reviewIdx, setReviewIdx] = useState(0);
  const [reviewsPaused, setReviewsPaused] = useState(false);
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const isMobile = viewportMode === 'mobile';
  const isTablet = viewportMode === 'tablet';

  useEffect(() => {
    if (reviewsPaused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setReviewIdx((prev) => (prev + 1) % GUEST_REVIEWS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [reviewsPaused]);

  const activeReview = GUEST_REVIEWS[reviewIdx];

  const handlePrev = () => {
    setReviewsPaused(true);
    setReviewIdx((prev) => (prev - 1 + GUEST_REVIEWS.length) % GUEST_REVIEWS.length);
  };

  const handleNext = () => {
    setReviewsPaused(true);
    setReviewIdx((prev) => (prev + 1) % GUEST_REVIEWS.length);
  };

  return (
    <div
      className="w-full text-[#141821]"
      style={{
        paddingTop: isMobile ? 'calc(76 * var(--u))' : 'calc(116 * var(--u))',
        paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
      }}
    >
      <div className="max-w-[1360px] mx-auto space-y-24">
        {/* Guest Testimonials Editorial Carousel */}
        <section
          aria-label="آراء ضيوف دار السادة"
          onMouseEnter={() => setReviewsPaused(true)}
          onMouseLeave={() => setReviewsPaused(false)}
          className="border-t border-[#141821]/14 pt-12"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <RevealBlock delay={0} className="lg:col-span-4">
              <p className="font-ruqaa font-normal text-2xl text-[#8c6320] m-0">
                أصوات الضيوف
              </p>
              <h2
                className="font-ruqaa font-bold text-[#141821] m-0 mt-1.5"
                style={{
                  fontSize: isMobile
                    ? 'calc(36 * var(--u))'
                    : isTablet
                      ? 'calc(44 * var(--u))'
                      : 'calc(52 * var(--u))',
                  lineHeight: 1.18,
                }}
              >
                ثقة تُبنى في كل زيارة.
              </h2>

              {/* Carousel Navigation Controls */}
              <div className="flex items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="الشهادة السابقة"
                  className="w-11 h-11 flex items-center justify-center bg-transparent border border-[#141821]/20 text-[#141821] hover:bg-[#141821] hover:text-[#F1EEE8] hover:border-[#141821] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="الشهادة التالية"
                  className="w-11 h-11 flex items-center justify-center bg-transparent border border-[#141821]/20 text-[#141821] hover:bg-[#141821] hover:text-[#F1EEE8] hover:border-[#141821] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="font-ruqaa font-bold text-lg text-[#433A2D] ms-2">
                  {ARABIC_INDEX[reviewIdx]} / ٠٤
                </span>
              </div>
            </RevealBlock>

            {/* Active Quote Stage */}
            <div className="lg:col-span-8">
              <div
                key={activeReview.id}
                className="animate-panel-in bg-[#F7F4ED] border border-[#141821]/12 p-7 sm:p-10"
              >
                <blockquote className="m-0 font-body text-lg sm:text-2xl text-[#141821] leading-relaxed">
                  «{activeReview.quote}»
                </blockquote>

                <div className="flex flex-wrap items-baseline justify-between gap-4 mt-8 pt-6 border-t border-[#141821]/10">
                  <div>
                    <div className="font-ruqaa font-bold text-2xl text-[#141821]">
                      {activeReview.author}
                    </div>
                    <div className="font-body text-xs sm:text-sm text-[#433A2D] mt-0.5">
                      {activeReview.role}
                    </div>
                  </div>
                  <div className="font-body text-xs sm:text-sm font-medium text-[#8c6320]">
                    {activeReview.packageUsed}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Animated FAQ Accordion */}
        <section id="faq" aria-label="الأسئلة الشائعة" className="border-t border-[#141821]/14 pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <RevealBlock delay={0} className="lg:col-span-4">
              <p className="font-ruqaa font-normal text-2xl text-[#8c6320] m-0">
                استفسارات متكرّرة
              </p>
              <h2
                className="font-ruqaa font-bold text-[#141821] m-0 mt-1.5"
                style={{
                  fontSize: isMobile
                    ? 'calc(36 * var(--u))'
                    : isTablet
                      ? 'calc(44 * var(--u))'
                      : 'calc(52 * var(--u))',
                  lineHeight: 1.18,
                }}
              >
                كل ما تودّ معرفته قبل زيارتك.
              </h2>
            </RevealBlock>

            <div className="lg:col-span-8 divide-y divide-[#141821]/12 border-y border-[#141821]/12">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-start bg-transparent border-0 cursor-pointer group"
                    >
                      <span className="font-ruqaa font-bold text-xl sm:text-2xl text-[#141821] group-hover:text-[#8c6320] transition-colors">
                        {item.question}
                      </span>
                      <Plus
                        className={`w-5 h-5 shrink-0 text-[#8c6320] transition-transform duration-300 ${
                          isOpen ? 'rotate-45' : 'rotate-0'
                        }`}
                      />
                    </button>
                    <div className={`hs-accordion-content ${isOpen ? 'is-open' : ''}`}>
                      <div className="hs-accordion-inner">
                        <p className="font-body text-sm sm:text-base text-[#2B2F38] leading-relaxed pb-5 m-0 max-w-2xl">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final Obsidian & Brass Invitation Banner */}
        <RevealBlock delay={0.05}>
          <section
            aria-label="دعوة لزيارة دار السادة"
            className="relative bg-[#0F141E] text-[#F1EEE8] p-8 sm:p-12 lg:p-16 border border-[#D2A65A]/30 overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-l from-transparent via-[#D2A65A] to-transparent"
            />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <p className="font-ruqaa font-normal text-2xl text-[#D2A65A] m-0">
                  بانتظار تشريفك
                </p>
                <h2 className="font-ruqaa font-bold text-4xl sm:text-5xl text-[#F1EEE8] m-0 mt-2 leading-tight">
                  كرسيّك في دار السادة جاهز دائماً.
                </h2>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6 text-sm font-body text-[#F1EEE8]/75">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#D2A65A]" />
                    <span>طريق التحلية، الرياض — بوابة النحاس</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#D2A65A]" />
                    <span>يومياً ١٠:٠٠ صباحاً – ١٠:٠٠ مساءً</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#D2A65A]" />
                    <span dir="ltr" className="font-mono-num">
                      +966 11 482 2004
                    </span>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex lg:justify-end">
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="hs-btn hs-btn-brass"
                >
                  احجز موعدك الآن
                </button>
              </div>
            </div>
          </section>
        </RevealBlock>
      </div>
    </div>
  );
};
