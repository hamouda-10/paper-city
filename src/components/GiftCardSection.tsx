import React, { useRef, useState } from 'react';
import { Check, Copy, Gift } from 'lucide-react';
import { BRAND_NAME, PRICE_PACKAGES } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

interface GiftCardSectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
}

export const GiftCardSection: React.FC<GiftCardSectionProps> = ({ viewportMode }) => {
  const [recipientName, setRecipientName] = useState('');
  const [senderNote, setSenderNote] = useState('لأنك تستحق الأفضل دائماً');
  const [selectedPkgId, setSelectedPkgId] = useState('royal');
  const [issuedCode, setIssuedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Interactive 3D tilt & specular glare tracking
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const isMobile = viewportMode === 'mobile';
  const activePkg =
    PRICE_PACKAGES.find((p) => p.id === selectedPkgId) || PRICE_PACKAGES[2];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 14;
    const rx = (0.5 - y) * 12;
    setTilt({ rx, ry, gx: x * 100, gy: y * 100 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleIssueGift = (e: React.FormEvent) => {
    e.preventDefault();
    const code = `GIFT-DS-${Math.floor(10000 + Math.random() * 89999)}`;
    setIssuedCode(code);
    setCopied(false);
  };

  const handleCopyInvite = () => {
    if (!issuedCode) return;
    const text = `دعوة إهداء من ${BRAND_NAME} إلى ${
      recipientName.trim() || 'ضيفنا العزيز'
    } — ${activePkg.name} ($${activePkg.total}) · رمز الدعوة: ${issuedCode}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <section
      id="gift"
      aria-label="بطاقة إهداء دار السادة"
      className="w-full text-[#141821]"
      style={{
        paddingTop: isMobile ? 'calc(76 * var(--u))' : 'calc(112 * var(--u))',
        paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
      }}
    >
      <div className="max-w-[1360px] mx-auto bg-[#F7F4ED] border border-[#141821]/12 p-6 sm:p-10 lg:p-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Interactive 3D Metallic Gift Card Preview */}
          <RevealBlock delay={0} className="lg:col-span-6">
            <div style={{ perspective: '1000px' }}>
              <div
                ref={cardRef}
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                className="relative w-full aspect-[16/10] bg-gradient-to-br from-[#1b202b] via-[#10141d] to-[#0a0d14] text-[#F1EEE8] p-6 sm:p-8 flex flex-col justify-between border border-[#D2A65A]/45 shadow-[0_28px_60px_rgba(15,20,30,0.28)] select-none overflow-hidden"
                style={{
                  transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                    2
                  )}deg)`,
                  transition:
                    tilt.rx === 0 && tilt.ry === 0
                      ? 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'transform 0.08s linear',
                }}
              >
                {/* Dynamic pointer-tracking warm brass sheen */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none opacity-65"
                  style={{
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(210,166,90,0.26) 0%, rgba(210,166,90,0.04) 40%, transparent 72%)`,
                  }}
                />
                {/* Fine inner brass frame */}
                <div
                  aria-hidden="true"
                  className="absolute inset-3 border border-[#D2A65A]/22 pointer-events-none"
                />

                {/* Top row */}
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-body text-[11px] text-[#D2A65A] tracking-wide">
                      دعوة إهداء ملكية · صالحة ٦ أشهر
                    </div>
                    <div className="font-ruqaa font-bold text-2xl sm:text-3xl text-[#D2A65A] mt-0.5">
                      {BRAND_NAME}
                    </div>
                  </div>
                  <div dir="ltr" className="text-end">
                    <div className="font-mono-num text-2xl sm:text-3xl font-medium text-[#F1EEE8]">
                      ${activePkg.total}
                    </div>
                    <div className="font-body text-[11px] text-[#F1EEE8]/60">
                      {activePkg.name}
                    </div>
                  </div>
                </div>

                {/* Engraved Recipient Name */}
                <div className="relative z-10 my-auto py-3">
                  <div className="font-body text-xs text-[#F1EEE8]/55">
                    مُهداة بكل تقدير إلى
                  </div>
                  <div className="font-ruqaa font-bold text-3xl sm:text-4xl text-[#F1EEE8] mt-1 truncate">
                    {recipientName.trim() || 'الأستاذ الكريم'}
                  </div>
                  {senderNote.trim() && (
                    <div className="font-body text-xs text-[#D2A65A]/85 mt-1.5 truncate">
                      «{senderNote.trim()}»
                    </div>
                  )}
                </div>

                {/* Bottom row */}
                <div className="relative z-10 flex items-center justify-between pt-3 border-t border-[#D2A65A]/20 text-xs font-body text-[#F1EEE8]/60">
                  <span>{activePkg.duration} · حلاقة وعناية ملكية</span>
                  <span dir="ltr" className="font-mono-num text-[#D2A65A]">
                    {issuedCode || 'DAR-AL-SADA · VIP'}
                  </span>
                </div>
              </div>
            </div>
            <p className="font-body text-xs text-[#433A2D] text-center mt-3 mb-0">
              حرّك المؤشر فوق البطاقة لمعاينة البريق النحاسي ثلاثي الأبعاد
            </p>
          </RevealBlock>

          {/* Gift Card Customizer Controls */}
          <RevealBlock delay={0.12} className="lg:col-span-6">
            <div>
              <p className="font-ruqaa font-normal text-2xl text-[#8c6320] m-0">
                هديّة تليق بالكبار
              </p>
              <h2 className="font-ruqaa font-bold text-3xl sm:text-5xl text-[#141821] m-0 mt-1.5 leading-tight">
                أهدِ جلسة في دار السادة.
              </h2>
              <p className="font-body text-sm sm:text-base text-[#2B2F38] mt-3 mb-6 leading-relaxed">
                انقش اسم من تحب مباشرة على بطاقة الإهداء واختر الباقة التي تليق به لتصلك
                دعوة رقمية جاهزة للمشاركة فوراً.
              </p>

              <form onSubmit={handleIssueGift} className="space-y-4">
                {/* Package tier selector */}
                <div className="grid grid-cols-3 gap-2">
                  {PRICE_PACKAGES.map((pkg) => {
                    const active = pkg.id === selectedPkgId;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => {
                          setSelectedPkgId(pkg.id);
                          setIssuedCode(null);
                        }}
                        className={`p-3 text-center border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#141821] text-[#F1EEE8] border-[#141821]'
                            : 'bg-[#F1EEE8] text-[#141821] border-[#141821]/15 hover:border-[#B8893A]'
                        }`}
                      >
                        <div className="font-ruqaa font-bold text-sm sm:text-base">
                          {pkg.name}
                        </div>
                        <div
                          dir="ltr"
                          className={`font-mono-num text-sm mt-0.5 ${
                            active ? 'text-[#D2A65A]' : 'text-[#433A2D]'
                          }`}
                        >
                          ${pkg.total}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live engraving inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="gift-recipient"
                      className="block font-body text-xs font-medium text-[#141821] mb-1.5"
                    >
                      اسم المُهدى إليه
                    </label>
                    <input
                      id="gift-recipient"
                      type="text"
                      maxLength={32}
                      placeholder="مثال: الأستاذ خالد العبدالله"
                      value={recipientName}
                      onChange={(e) => {
                        setRecipientName(e.target.value);
                        setIssuedCode(null);
                      }}
                      className="w-full px-3.5 py-2.5 bg-[#F1EEE8] border border-[#141821]/20 text-[#141821] font-body text-sm focus:outline-none focus:border-[#B8893A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="gift-note"
                      className="block font-body text-xs font-medium text-[#141821] mb-1.5"
                    >
                      عبارة الإهداء
                    </label>
                    <input
                      id="gift-note"
                      type="text"
                      maxLength={48}
                      value={senderNote}
                      onChange={(e) => {
                        setSenderNote(e.target.value);
                        setIssuedCode(null);
                      }}
                      className="w-full px-3.5 py-2.5 bg-[#F1EEE8] border border-[#141821]/20 text-[#141821] font-body text-sm focus:outline-none focus:border-[#B8893A]"
                    />
                  </div>
                </div>

                {issuedCode ? (
                  <div className="animate-panel-in p-4 bg-[#141821] text-[#F1EEE8] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-body text-[#D2A65A]">
                        تمّ إصدار رمز الدعوة بنجاح
                      </div>
                      <div dir="ltr" className="font-mono-num text-base text-[#F1EEE8] mt-0.5">
                        {issuedCode}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyInvite}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B8893A] text-[#141821] hover:bg-[#D2A65A] font-body text-xs font-semibold border-0 cursor-pointer transition-colors"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'تمّ نسخ الدعوة' : 'نسخ نص الدعوة'}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#141821] text-[#F1EEE8] hover:bg-[#433A2D] font-ruqaa font-bold text-lg border-0 cursor-pointer transition-colors"
                  >
                    <Gift className="w-4 h-4 text-[#D2A65A]" />
                    <span>إصدار بطاقة الإهداء</span>
                  </button>
                )}
              </form>
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
};
