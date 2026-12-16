import React, { useMemo, useState } from 'react';
import { Check, Clock, Plus, Minus, ArrowLeft } from 'lucide-react';
import {
  BOOKING_ADDONS,
  BRAND_NAME,
  CUSTOM_SESSION_SERVICES,
  PRICE_PACKAGES,
} from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

interface PriceListSectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
  pricesTrackRef: React.RefObject<HTMLDivElement | null>;
  onOpenBooking: (packageId?: string, styleNote?: string) => void;
}

export const PriceListSection: React.FC<PriceListSectionProps> = ({
  viewportMode,
  pricesTrackRef,
  onOpenBooking,
}) => {
  const [mode, setMode] = useState<'packages' | 'custom'>('packages');
  const [customKeys, setCustomKeys] = useState<string[]>([
    'cut-classic',
    'beard-sculpt',
    'hot-towel-shave',
  ]);

  const isMobile = viewportMode === 'mobile';
  const isTablet = viewportMode === 'tablet';

  const toggleCustomService = (key: string) => {
    setCustomKeys((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const customSummary = useMemo(() => {
    const selected = CUSTOM_SESSION_SERVICES.filter((s) => customKeys.includes(s.key));
    const total = selected.reduce((sum, s) => sum + s.price, 0);
    const durationMin = selected.reduce((sum, s) => sum + s.durationMin, 0);
    return { selected, total, durationMin };
  }, [customKeys]);

  const handleBookCustom = () => {
    const summaryText = `جلسة مخصّصة (${customSummary.selected
      .map((s) => s.label)
      .join(' + ')}) — $${customSummary.total}`;
    const suggestedPkg =
      customSummary.total >= 140
        ? 'royal'
        : customSummary.total >= 95
          ? 'elite'
          : 'classic';
    onOpenBooking(suggestedPkg, summaryText);
  };

  return (
    <section
      id="prices"
      ref={pricesTrackRef}
      aria-label="باقات الحلاقة والأسعار"
      className="relative w-full text-[#141821]"
      style={{
        paddingTop: isMobile
          ? 'calc(84 * var(--u))'
          : isTablet
            ? 'calc(112 * var(--u))'
            : 'calc(120 * var(--u))',
        paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
      }}
    >
      <div className="max-w-[1360px] mx-auto">
        {/* Section Header + Interactive Mode Switcher */}
        <div
          className={
            isMobile
              ? 'flex flex-col items-start gap-[calc(20*var(--u))]'
              : 'flex flex-wrap items-end justify-between gap-[calc(24*var(--u))]'
          }
        >
          <RevealBlock delay={0}>
            <div>
              <p
                className="font-ruqaa font-normal text-[#8c6320] m-0"
                style={{
                  fontSize: isMobile ? 'calc(22 * var(--u))' : 'calc(26 * var(--u))',
                  lineHeight: 1.25,
                }}
              >
                قائمة الباقات
              </p>
              <h2
                className="font-ruqaa font-bold text-[#141821] m-0"
                style={{
                  fontSize: isMobile
                    ? 'calc(38 * var(--u))'
                    : isTablet
                      ? 'calc(50 * var(--u))'
                      : 'calc(60 * var(--u))',
                  lineHeight: 1.15,
                  marginTop: 'calc(6 * var(--u))',
                }}
              >
                باقات الحلاقة والأسعار.
              </h2>
              <p
                className="font-body text-[#433A2D] m-0"
                style={{
                  fontSize: isMobile ? 'calc(14 * var(--u))' : 'calc(16 * var(--u))',
                  marginTop: 'calc(10 * var(--u))',
                }}
              >
                اختر إحدى باقاتنا الثلاث الجاهزة أو صمّم جلستك الخاصة واحسب التكلفة والمدة فوراً.
              </p>
            </div>
          </RevealBlock>

          {/* Interactive Segmented Tab Control */}
          <RevealBlock delay={0.08}>
            <div
              role="tablist"
              aria-label="طريقة عرض الأسعار"
              className="inline-flex p-1 bg-[#E5E0D6] border border-[#141821]/12"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'packages'}
                onClick={() => setMode('packages')}
                className={`px-5 py-2.5 font-ruqaa font-bold text-base sm:text-lg border-0 cursor-pointer transition-all duration-200 whitespace-nowrap ${
                  mode === 'packages'
                    ? 'bg-[#141821] text-[#F1EEE8] shadow-sm'
                    : 'bg-transparent text-[#2B2F38] hover:text-[#141821]'
                }`}
              >
                الباقات الجاهزة
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'custom'}
                onClick={() => setMode('custom')}
                className={`px-5 py-2.5 font-ruqaa font-bold text-base sm:text-lg border-0 cursor-pointer transition-all duration-200 whitespace-nowrap ${
                  mode === 'custom'
                    ? 'bg-[#141821] text-[#F1EEE8] shadow-sm'
                    : 'bg-transparent text-[#2B2F38] hover:text-[#141821]'
                }`}
              >
                صمّم جلستك الخاصة
              </button>
            </div>
          </RevealBlock>
        </div>

        {mode === 'packages' ? (
          /* TAB 1: Three Luxury Pricing Package Cards */
          <div key="packages-view" className="animate-panel-in">
            <div
              className="grid grid-cols-1 md:grid-cols-3 items-stretch"
              style={{
                marginTop: isMobile ? 'calc(32 * var(--u))' : 'calc(44 * var(--u))',
                gap: isMobile ? 'calc(20 * var(--u))' : 'calc(24 * var(--u))',
              }}
            >
              {PRICE_PACKAGES.map((pkg, idx) => {
                const isFeatured = Boolean(pkg.featured);

                return (
                  <RevealBlock key={pkg.id} delay={idx * 0.08} className="h-full">
                    <article
                      className={`hs-sheen-card relative h-full flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1.5 ${
                        isFeatured
                          ? 'bg-[#141821] text-[#F1EEE8] border border-[#D2A65A]/45 shadow-[0_24px_48px_rgba(15,20,30,0.22)]'
                          : 'bg-[#F7F4ED] text-[#141821] border border-[#141821]/14 shadow-[0_12px_28px_rgba(20,24,33,0.06)]'
                      }`}
                      style={{
                        padding: isMobile
                          ? 'calc(26 * var(--u)) calc(22 * var(--u))'
                          : 'calc(34 * var(--u)) calc(30 * var(--u))',
                      }}
                    >
                      {isFeatured && (
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-l from-[#B8893A] via-[#D2A65A] to-[#B8893A]"
                        />
                      )}

                      <div>
                        <div
                          className={`flex items-center justify-between gap-2 font-body text-xs sm:text-sm ${
                            isFeatured ? 'text-[#D2A65A]' : 'text-[#8c6320]'
                          }`}
                        >
                          <span>
                            {BRAND_NAME} · {pkg.duration}
                          </span>
                          {isFeatured && <span className="font-medium">الأكثر طلباً</span>}
                        </div>

                        <h3
                          className={`font-ruqaa font-bold m-0 mt-3 ${
                            isFeatured ? 'text-[#F1EEE8]' : 'text-[#141821]'
                          }`}
                          style={{
                            fontSize: isMobile
                              ? 'calc(28 * var(--u))'
                              : isTablet
                                ? 'calc(30 * var(--u))'
                                : 'calc(34 * var(--u))',
                            lineHeight: 1.25,
                          }}
                        >
                          {pkg.name}
                        </h3>

                        <p
                          className={`font-body text-sm m-0 mt-1.5 ${
                            isFeatured ? 'text-[#F1EEE8]/70' : 'text-[#433A2D]'
                          }`}
                        >
                          {pkg.subtitle}
                        </p>

                        {/* Prominent Price Display */}
                        <div
                          className={`flex items-baseline justify-between mt-6 pb-6 border-b ${
                            isFeatured ? 'border-[#F1EEE8]/14' : 'border-[#141821]/12'
                          }`}
                        >
                          <div className="flex items-baseline gap-2" dir="ltr">
                            <span
                              className={`font-mono-num font-medium tracking-tight ${
                                isFeatured ? 'text-[#D2A65A]' : 'text-[#141821]'
                              }`}
                              style={{
                                fontSize: isMobile
                                  ? 'calc(40 * var(--u))'
                                  : isTablet
                                    ? 'calc(44 * var(--u))'
                                    : 'calc(50 * var(--u))',
                                lineHeight: 1,
                              }}
                            >
                              ${pkg.total}
                            </span>
                          </div>
                          <span
                            className={`font-body text-xs ${
                              isFeatured ? 'text-[#F1EEE8]/60' : 'text-[#433A2D]/80'
                            }`}
                          >
                            شامل جميع الخدمات أدناه
                          </span>
                        </div>

                        {/* Included Services List */}
                        <ul className="list-none p-0 m-0 mt-6 space-y-3.5">
                          {pkg.lines.map((line) => (
                            <li
                              key={line.key}
                              className="flex items-start justify-between gap-3 text-sm font-body"
                            >
                              <span
                                className={`flex items-start gap-2.5 leading-relaxed ${
                                  isFeatured ? 'text-[#F1EEE8]/90' : 'text-[#2B2F38]'
                                }`}
                              >
                                <Check
                                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                                    isFeatured ? 'text-[#D2A65A]' : 'text-[#B8893A]'
                                  }`}
                                />
                                <span>{line.label}</span>
                              </span>
                              <span
                                dir="ltr"
                                className={`font-mono-num text-xs mt-0.5 shrink-0 ${
                                  isFeatured ? 'text-[#F1EEE8]/50' : 'text-[#433A2D]/70'
                                }`}
                              >
                                ${line.price}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Package Booking CTA */}
                      <div className="mt-8 pt-4">
                        <button
                          type="button"
                          onClick={() => onOpenBooking(pkg.id)}
                          className={`w-full py-3.5 px-5 font-ruqaa font-bold text-lg border-0 cursor-pointer transition-colors duration-200 ${
                            isFeatured
                              ? 'bg-[#B8893A] text-[#141821] hover:bg-[#D2A65A]'
                              : 'bg-[#141821] text-[#F1EEE8] hover:bg-[#433A2D]'
                          }`}
                        >
                          {pkg.ctaLabel}
                        </button>
                      </div>
                    </article>
                  </RevealBlock>
                );
              })}
            </div>

            {/* Optional À-la-carte Add-ons Quiet Strip */}
            <RevealBlock delay={0.2}>
              <div className="mt-10 pt-7 border-t border-[#141821]/12 flex flex-wrap items-center justify-between gap-4">
                <div className="font-ruqaa font-bold text-xl text-[#141821]">
                  إضافات اختيارية لأي باقة
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-body text-[#2B2F38]">
                  {BOOKING_ADDONS.map((addon, i) => (
                    <React.Fragment key={addon.key}>
                      {i > 0 && (
                        <span
                          aria-hidden="true"
                          className="hidden sm:inline text-[#141821]/25"
                        >
                          ·
                        </span>
                      )}
                      <span className="inline-flex items-baseline gap-2">
                        <span>{addon.label}</span>
                        <span
                          dir="ltr"
                          className="font-mono-num font-medium text-[#8c6320]"
                        >
                          +${addon.price}
                        </span>
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </RevealBlock>
          </div>
        ) : (
          /* TAB 2: Interactive Custom Grooming Session Builder */
          <div
            key="custom-view"
            className="animate-panel-in grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            style={{ marginTop: isMobile ? 'calc(28 * var(--u))' : 'calc(40 * var(--u))' }}
          >
            {/* Selectable Services Grid */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CUSTOM_SESSION_SERVICES.map((service) => {
                const selected = customKeys.includes(service.key);
                return (
                  <button
                    key={service.key}
                    type="button"
                    onClick={() => toggleCustomService(service.key)}
                    className={`flex items-center justify-between gap-4 p-4 text-start border transition-all duration-200 cursor-pointer ${
                      selected
                        ? 'bg-[#F7F4ED] border-[#B8893A] shadow-[0_6px_18px_rgba(184,137,58,0.12)]'
                        : 'bg-[#F7F4ED]/60 border-[#141821]/12 hover:border-[#141821]/35'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 w-6 h-6 flex items-center justify-center border shrink-0 transition-colors ${
                          selected
                            ? 'bg-[#141821] border-[#141821] text-[#D2A65A]'
                            : 'border-[#141821]/25 text-[#433A2D]'
                        }`}
                      >
                        {selected ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      </span>
                      <div>
                        <div className="font-body text-sm font-medium text-[#141821]">
                          {service.label}
                        </div>
                        <div className="font-body text-xs text-[#433A2D] mt-1">
                          {service.category} · {service.durationMin} دقيقة
                        </div>
                      </div>
                    </div>

                    <span
                      dir="ltr"
                      className="font-mono-num font-medium text-base text-[#141821] shrink-0"
                    >
                      ${service.price}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Custom Session Summary Panel */}
            <aside className="lg:col-span-4 bg-[#141821] text-[#F1EEE8] p-7 border border-[#D2A65A]/35 shadow-xl">
              <div className="font-body text-xs text-[#D2A65A]">
                ملخّص جلستك المخصّصة · {customSummary.selected.length} خدمات
              </div>
              <h3 className="font-ruqaa font-bold text-3xl text-[#F1EEE8] m-0 mt-1.5">
                جلستك على مقاسك
              </h3>

              <ul className="list-none p-0 m-0 mt-5 space-y-2.5 border-y border-[#F1EEE8]/12 py-4">
                {customSummary.selected.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-baseline justify-between gap-3 text-sm font-body"
                  >
                    <span className="text-[#F1EEE8]/85">{item.label}</span>
                    <span dir="ltr" className="font-mono-num text-[#D2A65A] shrink-0">
                      ${item.price}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between text-xs font-body text-[#F1EEE8]/70 mt-4">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#D2A65A]" />
                  <span>المدة التقديرية</span>
                </span>
                <span className="font-medium text-[#F1EEE8]">
                  {customSummary.durationMin} دقيقة
                </span>
              </div>

              <div className="flex items-baseline justify-between mt-4 pt-4 border-t border-[#F1EEE8]/12">
                <span className="font-ruqaa font-bold text-xl text-[#F1EEE8]">
                  التكلفة التقديرية
                </span>
                <span
                  dir="ltr"
                  className="font-mono-num font-medium text-3xl text-[#D2A65A]"
                >
                  ${customSummary.total}
                </span>
              </div>

              <button
                type="button"
                onClick={handleBookCustom}
                className="w-full mt-6 py-3.5 px-5 bg-[#B8893A] text-[#141821] hover:bg-[#D2A65A] transition-colors font-ruqaa font-bold text-lg border-0 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <span>احجز جلستك المخصّصة</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
};
