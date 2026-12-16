import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { BookingModal } from './components/BookingModal';
import { Footer } from './components/Footer';
import { GiftCardSection } from './components/GiftCardSection';
import { HeritageStrip } from './components/HeritageStrip';
import { HeroWalkIn } from './components/HeroWalkIn';
import { MasterBarbersSection } from './components/MasterBarbersSection';
import { Navbar, type NavTarget, type ScrollSubscriber } from './components/Navbar';
import { PriceListSection } from './components/PriceListSection';
import { RitualSection } from './components/RitualSection';
import { ServicesSection } from './components/ServicesSection';
import { StorySection } from './components/StorySection';
import { TestimonialsAndFaqSection } from './components/TestimonialsAndFaqSection';
import type { MasterBarber, SavedBooking, ServiceItem } from './data/barbershopData';

type ViewportMode = 'desktop' | 'tablet' | 'mobile';

const BOOKING_STORAGE_KEY = 'dar_alsada_booking_v1';

function getViewportMode(width: number): ViewportMode {
  if (width <= 767) return 'mobile';
  if (width <= 1023) return 'tablet';
  return 'desktop';
}

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export default function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const pricesTrackRef = useRef<HTMLDivElement>(null);
  const scrollYRef = useRef(0);
  const lastDispatchedYRef = useRef(-1);
  const navLightRef = useRef(false);
  const listenersRef = useRef<Set<ScrollSubscriber>>(new Set());
  const lastMeasureSizeRef = useRef({ w: 0, h: 0 });

  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900
  );
  const [viewportMode, setViewportMode] = useState<ViewportMode>(() =>
    typeof window !== 'undefined' ? getViewportMode(window.innerWidth) : 'desktop'
  );
  const [navLight, setNavLight] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPackageId, setBookingPackageId] = useState('elite');
  const [bookingBarberName, setBookingBarberName] = useState<string | undefined>(undefined);
  const [bookingStyleNote, setBookingStyleNote] = useState<string | undefined>(undefined);

  const [savedBooking, setSavedBooking] = useState<SavedBooking | null>(() => {
    try {
      const raw = localStorage.getItem(BOOKING_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedBooking) : null;
    } catch {
      return null;
    }
  });

  const subscribeScroll = useCallback((cb: ScrollSubscriber) => {
    listenersRef.current.add(cb);
    return () => {
      listenersRef.current.delete(cb);
    };
  }, []);

  const dispatchScroll = useCallback((y: number) => {
    scrollYRef.current = y;
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const pageProgress = clamp(y / maxScroll, 0, 1);

    for (const cb of listenersRef.current) {
      cb(y, pageProgress);
    }

    if (sheetRef.current) {
      const nextLight = sheetRef.current.getBoundingClientRect().top <= 40;
      if (nextLight !== navLightRef.current) {
        navLightRef.current = nextLight;
        setNavLight(nextLight);
      }
    }
  }, []);

  const measureLayout = useCallback(() => {
    const vh = window.innerHeight || 900;
    const vw = window.innerWidth || 1440;
    lastMeasureSizeRef.current = { w: vw, h: vh };
    setViewportHeight(vh);
    setViewportMode(getViewportMode(vw));
    dispatchScroll(window.scrollY || window.pageYOffset || 0);
  }, [dispatchScroll]);

  // Manual scroll restoration: always start on the street at top (0, 0)
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    scrollYRef.current = 0;
  }, []);

  // Single unified RAF loop driving Lenis + ref subscribers (0 React renders while scrolling)
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1,
      wheelMultiplier: 1,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = ({ scroll }: { scroll: number }) => {
      if (Math.abs(scroll - lastDispatchedYRef.current) > 0.05) {
        lastDispatchedYRef.current = scroll;
        dispatchScroll(scroll);
      }
    };

    lenis.on('scroll', handleLenisScroll);

    const handleNativeScroll = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (Math.abs(y - lastDispatchedYRef.current) > 0.05) {
        lastDispatchedYRef.current = y;
        dispatchScroll(y);
      }
    };
    window.addEventListener('scroll', handleNativeScroll, { passive: true });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleNativeScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [dispatchScroll]);

  // Pause Lenis while burger menu or booking modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (menuOpen || bookingOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [menuOpen, bookingOpen]);

  // Recompute layout on resize (width changes or height changes > 120px) and after fonts load
  useEffect(() => {
    measureLayout();
    const timer = window.setTimeout(measureLayout, 250);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        measureLayout();
      });
    }

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const prev = lastMeasureSizeRef.current;
      if (w !== prev.w || Math.abs(h - prev.h) > 120) {
        measureLayout();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [measureLayout]);

  // Lenis 2.2s smooth navigation with easing 1 - (1 - t)^4
  const smoothScrollTo = useCallback((targetY: number) => {
    const lenis = lenisRef.current;
    const clampedY = Math.max(0, Math.round(targetY));
    if (lenis) {
      lenis.start();
      lenis.scrollTo(clampedY, {
        duration: 2.2,
        easing: easeOutQuart,
      });
    } else {
      window.scrollTo({ top: clampedY, behavior: 'smooth' });
    }
  }, []);

  const scrollToElementId = useCallback(
    (id: string, offset = 24) => {
      const el = document.getElementById(id);
      if (!el) return;
      const currentScroll = window.scrollY || 0;
      const target = el.getBoundingClientRect().top + currentScroll - offset;
      smoothScrollTo(target);
    },
    [smoothScrollTo]
  );

  const scrollToPrices = useCallback(() => {
    const currentScroll = window.scrollY || 0;
    const livePricesTop = pricesTrackRef.current
      ? pricesTrackRef.current.getBoundingClientRect().top + currentScroll
      : 0;
    smoothScrollTo(Math.max(0, livePricesTop - 16));
  }, [smoothScrollTo]);

  const scrollToStory = useCallback(() => {
    const currentScroll = window.scrollY || 0;
    const liveSheetTop = sheetRef.current
      ? sheetRef.current.getBoundingClientRect().top + currentScroll
      : 0;
    smoothScrollTo(liveSheetTop);
  }, [smoothScrollTo]);

  const handleNavigate = useCallback(
    (target: NavTarget) => {
      if (target === 'top') smoothScrollTo(0);
      else if (target === 'story') scrollToStory();
      else if (target === 'prices') scrollToPrices();
      else scrollToElementId(target, 28);
    },
    [scrollToElementId, scrollToPrices, scrollToStory, smoothScrollTo]
  );

  const openBookingModal = useCallback(
    (packageId = 'elite', styleNote?: string, barberName?: string) => {
      setBookingPackageId(packageId);
      setBookingStyleNote(styleNote);
      setBookingBarberName(barberName);
      setBookingOpen(true);
    },
    []
  );

  const handleSelectService = useCallback(
    (service: ServiceItem) => {
      openBookingModal(service.defaultPackageId, service.title);
    },
    [openBookingModal]
  );

  const handleBookBarber = useCallback(
    (barber: MasterBarber) => {
      openBookingModal(barber.recommendedPackageId, undefined, barber.name);
    },
    [openBookingModal]
  );

  const handleSaveBooking = useCallback((booking: SavedBooking) => {
    setSavedBooking(booking);
    try {
      localStorage.setItem(BOOKING_STORAGE_KEY, JSON.stringify(booking));
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const handleClearBooking = useCallback(() => {
    setSavedBooking(null);
    try {
      localStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const isMobile = viewportMode === 'mobile';

  return (
    <div className="relative w-full min-h-screen bg-[#0F141E]">
      {/* Fixed Navigation & Full-Screen Burger Overlay */}
      <Navbar
        subscribeScroll={subscribeScroll}
        viewportHeight={viewportHeight}
        isLight={navLight}
        menuOpen={menuOpen}
        isMobile={isMobile}
        onToggleMenu={() => setMenuOpen((prev) => !prev)}
        onBookNow={scrollToPrices}
        onNavigate={handleNavigate}
        onOpenBookingModal={() => openBookingModal('elite')}
      />

      <main>
        {/* Pinned Scroll Walk-in Hero (zero React renders during scrub) */}
        <HeroWalkIn
          scrollYRef={scrollYRef}
          viewportHeight={viewportHeight}
          isMobile={isMobile}
          onBookNow={scrollToPrices}
          onSeePrices={scrollToPrices}
          onOurStory={scrollToStory}
        />

        {/* Bone Sheet sliding up over the pinned chair shot (margin-top: -100vh) */}
        <div
          ref={sheetRef}
          className="relative z-30 w-full bg-[#F1EEE8] text-[#141821]"
          style={{ marginTop: '-100vh' }}
        >
          <StorySection viewportMode={viewportMode} onBookNow={scrollToPrices} />

          <HeritageStrip isMobile={isMobile} />

          <ServicesSection
            viewportMode={viewportMode}
            subscribeScroll={subscribeScroll}
            onSelectService={handleSelectService}
          />

          <RitualSection
            viewportMode={viewportMode}
            subscribeScroll={subscribeScroll}
            onBookRitual={() => openBookingModal('royal')}
          />

          <MasterBarbersSection
            viewportMode={viewportMode}
            onBookBarber={handleBookBarber}
          />

          <PriceListSection
            viewportMode={viewportMode}
            pricesTrackRef={pricesTrackRef}
            onOpenBooking={(packageId, styleNote) =>
              openBookingModal(packageId, styleNote)
            }
          />

          <GiftCardSection viewportMode={viewportMode} />

          <TestimonialsAndFaqSection
            viewportMode={viewportMode}
            onOpenBooking={() => openBookingModal('elite')}
          />

          <Footer
            isMobile={isMobile}
            onNavigate={handleNavigate}
            onOpenBooking={() => openBookingModal('elite')}
          />
        </div>
      </main>

      {/* Interactive Appointment Booking Modal */}
      <BookingModal
        open={bookingOpen}
        initialPackageId={bookingPackageId}
        initialBarberName={bookingBarberName}
        initialStyleNote={bookingStyleNote}
        savedBooking={savedBooking}
        onSaveBooking={handleSaveBooking}
        onClearBooking={handleClearBooking}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}
