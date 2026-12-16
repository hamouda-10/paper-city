import React from 'react';
import type { NavTarget } from './Navbar';

interface FooterProps {
  isMobile: boolean;
  onNavigate: (target: NavTarget) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  isMobile,
  onNavigate,
  onOpenBooking,
}) => {
  return (
    <footer
      className="w-full bg-[#F1EEE8] text-[#141821] border-t border-[#141821]/10"
      style={{
        marginTop: 'calc(84 * var(--u))',
        paddingTop: isMobile ? 'calc(36 * var(--u))' : 'calc(44 * var(--u))',
        paddingBottom: isMobile ? 'calc(44 * var(--u))' : 'calc(52 * var(--u))',
        paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
      }}
    >
      <div className="max-w-[1360px] mx-auto flex flex-wrap items-center justify-between gap-[calc(24*var(--u))]">
        <div className="flex flex-col gap-[calc(6*var(--u))]">
          <button
            type="button"
            onClick={() => onNavigate('top')}
            className="font-ruqaa font-bold text-[#141821] hover:text-[#B8893A] transition-colors bg-transparent border-0 p-0 cursor-pointer text-start"
            style={{
              fontSize: isMobile ? 'calc(26 * var(--u))' : 'calc(30 * var(--u))',
              lineHeight: 1.2,
            }}
          >
            دار السادة
          </button>
          <div
            className="flex flex-wrap items-center gap-x-[calc(10*var(--u))] gap-y-[calc(4*var(--u))] font-body text-[#433A2D]"
            style={{ fontSize: isMobile ? 'calc(13 * var(--u))' : 'calc(14 * var(--u))' }}
          >
            <span>حلاقة كلاسيكية ملكية منذ ٢٠٠٤</span>
            <span aria-hidden="true">·</span>
            <span>يومياً ١٠:٠٠ ص – ١٠:٠٠ م</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono-num">
              +966 11 482 2004
            </span>
          </div>
        </div>

        <nav
          aria-label="روابط التذييل"
          className="flex flex-wrap items-center gap-[calc(22*var(--u))]"
        >
          <button
            type="button"
            onClick={() => onNavigate('story')}
            className="font-ruqaa font-bold text-[#141821] hover:text-[#B8893A] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            style={{ fontSize: isMobile ? 'calc(16 * var(--u))' : 'calc(18 * var(--u))' }}
          >
            قصتنا
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ritual')}
            className="font-ruqaa font-bold text-[#141821] hover:text-[#B8893A] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            style={{ fontSize: isMobile ? 'calc(16 * var(--u))' : 'calc(18 * var(--u))' }}
          >
            طقوس الدار
          </button>
          <button
            type="button"
            onClick={() => onNavigate('barbers')}
            className="font-ruqaa font-bold text-[#141821] hover:text-[#B8893A] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            style={{ fontSize: isMobile ? 'calc(16 * var(--u))' : 'calc(18 * var(--u))' }}
          >
            نخبة الحلّاقين
          </button>
          <button
            type="button"
            onClick={() => onNavigate('prices')}
            className="font-ruqaa font-bold text-[#141821] hover:text-[#B8893A] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            style={{ fontSize: isMobile ? 'calc(16 * var(--u))' : 'calc(18 * var(--u))' }}
          >
            الباقات والأسعار
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gift')}
            className="font-ruqaa font-bold text-[#141821] hover:text-[#B8893A] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            style={{ fontSize: isMobile ? 'calc(16 * var(--u))' : 'calc(18 * var(--u))' }}
          >
            بطاقة الإهداء
          </button>
          <button
            type="button"
            onClick={onOpenBooking}
            className="font-ruqaa font-bold text-[#B8893A] hover:text-[#141821] transition-colors bg-transparent border-0 p-0 cursor-pointer"
            style={{ fontSize: isMobile ? 'calc(16 * var(--u))' : 'calc(18 * var(--u))' }}
          >
            احجز موعدك
          </button>
        </nav>
      </div>
    </footer>
  );
};
