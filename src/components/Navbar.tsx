import React, { useEffect, useRef } from 'react';

export type NavTarget =
  | 'top'
  | 'story'
  | 'services'
  | 'ritual'
  | 'barbers'
  | 'prices'
  | 'gift';

export type ScrollSubscriber = (scrollY: number, pageProgress: number) => void;

interface NavbarProps {
  subscribeScroll: (cb: ScrollSubscriber) => () => void;
  viewportHeight: number;
  isLight: boolean;
  menuOpen: boolean;
  isMobile: boolean;
  onToggleMenu: () => void;
  onBookNow: () => void;
  onNavigate: (target: NavTarget) => void;
  onOpenBookingModal: () => void;
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

export const Navbar: React.FC<NavbarProps> = ({
  subscribeScroll,
  viewportHeight,
  isLight,
  menuOpen,
  isMobile,
  onToggleMenu,
  onBookNow,
  onNavigate,
  onOpenBookingModal,
}) => {
  const progressBarRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLButtonElement>(null);
  const vhRef = useRef(viewportHeight);
  const isLightRef = useRef(isLight);
  const menuOpenRef = useRef(menuOpen);

  vhRef.current = viewportHeight;
  isLightRef.current = isLight;
  menuOpenRef.current = menuOpen;

  // Update brass progress hairline and wordmark fade directly via refs (0 React re-renders)
  useEffect(() => {
    const updateVisuals = (y: number, pageProgress: number) => {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamp(pageProgress, 0, 1).toFixed(4)})`;
      }
      if (wordmarkRef.current) {
        const walkPx = Math.max(1, 1.2 * (vhRef.current || window.innerHeight || 900));
        const walkProgress = clamp(y / walkPx, 0, 1);
        const opacity =
          menuOpenRef.current || isLightRef.current
            ? 1
            : clamp((walkProgress - 0.14) / 0.1, 0, 1);
        wordmarkRef.current.style.opacity = opacity.toFixed(3);
        wordmarkRef.current.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none';
      }
    };

    const unsubscribe = subscribeScroll(updateVisuals);
    updateVisuals(window.scrollY || 0, 0);
    return unsubscribe;
  }, [subscribeScroll]);

  // Ensure wordmark stays visible whenever menu opens or light state activates
  useEffect(() => {
    if (!wordmarkRef.current) return;
    if (menuOpen || isLight) {
      wordmarkRef.current.style.opacity = '1';
      wordmarkRef.current.style.pointerEvents = 'auto';
    }
  }, [menuOpen, isLight]);

  // Close burger menu on Escape
  useEffect(() => {
    if (!menuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onToggleMenu();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen, onToggleMenu]);

  const showLight = isLight && !menuOpen;
  const textColor = showLight ? '#141821' : '#F1EEE8';
  const wordmarkColor = showLight ? '#141821' : '#D2A65A';

  const burgerShift = isMobile ? 'calc(8.5 * var(--u))' : 'calc(10 * var(--u))';

  const menuLinks: Array<{ key: NavTarget; label: string }> = [
    { key: 'story', label: 'قصتنا' },
    { key: 'services', label: 'خدماتنا' },
    { key: 'ritual', label: 'طقوس الدار' },
    { key: 'barbers', label: 'نخبة الحلّاقين' },
    { key: 'prices', label: 'الباقات والأسعار' },
    { key: 'gift', label: 'بطاقة الإهداء' },
  ];

  return (
    <>
      {/* Global Brass Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[55] h-[2px] pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-l from-[#B8893A] via-[#D2A65A] to-[#B8893A] origin-right will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <header
        className="fixed inset-x-0 top-0 z-50 flex items-center"
        style={{
          padding: isMobile
            ? 'calc(22 * var(--u)) calc(20 * var(--u))'
            : 'calc(26 * var(--u)) calc(46 * var(--u))',
          gap: isMobile ? 'calc(20 * var(--u))' : 'calc(40 * var(--u))',
          color: textColor,
          transition: 'color 0.4s ease',
        }}
      >
        {/* Light-state frosted bone backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 pointer-events-none"
          style={{
            backgroundColor: 'rgba(241, 238, 232, 0.90)',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            boxShadow: '0 1px 0 rgba(20, 24, 33, 0.08)',
            opacity: showLight ? 1 : 0,
            transition: 'opacity 0.4s ease',
          }}
        />

        {/* Burger Toggle */}
        <button
          type="button"
          onClick={onToggleMenu}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          className="reveal-onload relative flex flex-col justify-between bg-transparent border-0 p-0 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#D2A65A] focus-visible:outline-offset-4"
          style={{
            width: isMobile ? 'calc(28 * var(--u))' : 'calc(32 * var(--u))',
            height: isMobile ? 'calc(19 * var(--u))' : 'calc(22 * var(--u))',
            animationDelay: '0s',
          }}
        >
          <span
            className="block w-full h-[2px] bg-current origin-center"
            style={{
              transform: menuOpen
                ? `translateY(${burgerShift}) rotate(45deg)`
                : 'translateY(0) rotate(0deg)',
              transition:
                'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.4s ease',
            }}
          />
          <span
            className="block w-full h-[2px] bg-current"
            style={{
              opacity: menuOpen ? 0 : 1,
              transition: 'opacity 0.3s ease, background-color 0.4s ease',
            }}
          />
          <span
            className="block w-full h-[2px] bg-current origin-center"
            style={{
              transform: menuOpen
                ? `translateY(calc(-1 * ${burgerShift})) rotate(-45deg)`
                : 'translateY(0) rotate(0deg)',
              transition:
                'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.4s ease',
            }}
          />
        </button>

        {/* Quick Book Now Link */}
        <button
          type="button"
          onClick={() => {
            if (menuOpen) onToggleMenu();
            onBookNow();
          }}
          className="reveal-onload font-ruqaa font-bold bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0 hover:text-[#D2A65A] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#D2A65A] focus-visible:outline-offset-4"
          style={{
            fontSize: isMobile ? 'calc(17 * var(--u))' : 'calc(21 * var(--u))',
            lineHeight: 1.2,
            color: 'inherit',
            animationDelay: '0.12s',
          }}
        >
          احجز الآن
        </button>

        {/* Wordmark on the far side */}
        <button
          ref={wordmarkRef}
          type="button"
          onClick={() => {
            if (menuOpen) onToggleMenu();
            onNavigate('top');
          }}
          aria-label="العودة لأعلى الصفحة — دار السادة"
          className="font-ruqaa font-bold bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D2A65A] focus-visible:outline-offset-4"
          style={{
            marginInlineStart: 'auto',
            fontSize: isMobile ? 'calc(21 * var(--u))' : 'calc(28 * var(--u))',
            lineHeight: 1.2,
            color: wordmarkColor,
            opacity: 0,
            pointerEvents: 'none',
            transition: 'color 0.4s ease',
          }}
        >
          دار السادة
        </button>
      </header>

      {/* Full-Screen Dark Burger Menu Overlay */}
      <div
        aria-hidden={!menuOpen}
        className={`hs-menu-overlay fixed inset-0 z-40 bg-[#0F141E] flex flex-col justify-between overflow-y-auto ${
          menuOpen ? 'is-open' : ''
        }`}
        style={{
          paddingTop: isMobile ? 'calc(100 * var(--u))' : 'calc(112 * var(--u))',
          paddingBottom: isMobile ? 'calc(32 * var(--u))' : 'calc(44 * var(--u))',
          paddingInline: isMobile ? 'calc(24 * var(--u))' : 'calc(66 * var(--u))',
        }}
      >
        <nav
          aria-label="التنقل الرئيسي"
          className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-2 my-auto"
        >
          {menuLinks.map((item, idx) => (
            <button
              key={item.key}
              type="button"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => {
                onToggleMenu();
                onNavigate(item.key);
              }}
              className="hs-menu-link font-ruqaa font-bold text-[#F1EEE8] hover:text-[#D2A65A] bg-transparent border-0 p-0 cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-[#D2A65A] focus-visible:outline-offset-4"
              style={{
                fontSize: isMobile ? 'calc(42 * var(--u))' : 'calc(68 * var(--u))',
                lineHeight: 1.2,
                transitionDelay: menuOpen ? `${0.14 + idx * 0.05}s` : '0s',
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Quiet bottom details inside overlay */}
        <div
          className="flex flex-wrap items-center justify-between gap-[calc(16*var(--u))] border-t border-[#F1EEE8]/12 mt-8"
          style={{ paddingTop: 'calc(22 * var(--u))' }}
        >
          <div
            className="flex flex-wrap items-center gap-x-[calc(14*var(--u))] gap-y-[calc(6*var(--u))] font-body text-[#F1EEE8]/70"
            style={{ fontSize: isMobile ? 'calc(13 * var(--u))' : 'calc(14.5 * var(--u))' }}
          >
            <span>منذ عام ٢٠٠٤</span>
            <span aria-hidden="true">·</span>
            <span>يومياً ١٠:٠٠ صباحاً – ١٠:٠٠ مساءً</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono-num">
              +966 11 482 2004
            </span>
          </div>

          <button
            type="button"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => {
              onToggleMenu();
              onOpenBookingModal();
            }}
            className="hs-btn hs-btn-brass"
          >
            احجز موعدك الآن
          </button>
        </div>
      </div>
    </>
  );
};
