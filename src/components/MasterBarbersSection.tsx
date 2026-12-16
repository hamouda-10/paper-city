import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { MASTER_BARBERS, type MasterBarber } from '../data/barbershopData';
import { RevealBlock } from './RevealBlock';

interface MasterBarbersSectionProps {
  viewportMode: 'desktop' | 'tablet' | 'mobile';
  onBookBarber: (barber: MasterBarber) => void;
}

export const MasterBarbersSection: React.FC<MasterBarbersSectionProps> = ({
  viewportMode,
  onBookBarber,
}) => {
  const isMobile = viewportMode === 'mobile';
  const isTablet = viewportMode === 'tablet';

  return (
    <section
      id="barbers"
      aria-label="نخبة الحلّاقين"
      className="w-full text-[#141821]"
      style={{
        paddingTop: isMobile ? 'calc(76 * var(--u))' : 'calc(116 * var(--u))',
        paddingInline: isMobile ? 'calc(20 * var(--u))' : 'calc(44 * var(--u))',
      }}
    >
      <div className="max-w-[1360px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <RevealBlock delay={0}>
            <p
              className="font-ruqaa font-normal text-[#8c6320] m-0"
              style={{ fontSize: isMobile ? 'calc(22 * var(--u))' : 'calc(26 * var(--u))' }}
            >
              أساتذة الحِرفة
            </p>
            <h2
              className="font-ruqaa font-bold text-[#141821] m-0 mt-1.5"
              style={{
                fontSize: isMobile
                  ? 'calc(38 * var(--u))'
                  : isTablet
                    ? 'calc(48 * var(--u))'
                    : 'calc(58 * var(--u))',
                lineHeight: 1.15,
              }}
            >
              نخبة حلّاقي دار السادة.
            </h2>
          </RevealBlock>

          <RevealBlock delay={0.08}>
            <p className="font-body text-sm sm:text-base text-[#433A2D] max-w-md m-0 leading-relaxed">
              كل كرسي في دار السادة يقوده خبير متمرّس يحمل سنوات من الدقّة والإتقان — اختر
              حلّاقك المفضّل عند الحجز.
            </p>
          </RevealBlock>
        </div>

        {/* 3 Master Barber Editorial Cards */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 items-stretch"
          style={{
            marginTop: isMobile ? 'calc(32 * var(--u))' : 'calc(44 * var(--u))',
            gap: isMobile ? 'calc(24 * var(--u))' : 'calc(28 * var(--u))',
          }}
        >
          {MASTER_BARBERS.map((barber, idx) => (
            <RevealBlock key={barber.id} delay={idx * 0.1} className="h-full">
              <article className="group h-full flex flex-col bg-[#F7F4ED] border border-[#141821]/12 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#B8893A]/50">
                {/* Portrait with smooth editorial zoom & brass sweep line */}
                <div
                  className="relative w-full overflow-hidden bg-[#141821]"
                  style={{ aspectRatio: '3 / 4' }}
                >
                  <img
                    src={barber.image}
                    alt={`${barber.name} — ${barber.role}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0F141E]/80 via-[#0F141E]/25 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-[#F1EEE8]">
                    <div className="font-body text-xs text-[#D2A65A]">
                      {barber.experience} · {barber.specialty}
                    </div>
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-[#D2A65A] origin-right scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                </div>

                {/* Details */}
                <div className="flex-1 flex flex-col justify-between p-6">
                  <div>
                    <h3 className="font-ruqaa font-bold text-2xl sm:text-3xl text-[#141821] m-0">
                      {barber.name}
                    </h3>
                    <div className="font-body text-xs sm:text-sm font-medium text-[#8c6320] mt-1">
                      {barber.role}
                    </div>
                    <p className="font-body text-sm text-[#2B2F38] leading-relaxed mt-3 mb-0">
                      {barber.bio}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#141821]/10">
                    <button
                      type="button"
                      onClick={() => onBookBarber(barber)}
                      className="w-full flex items-center justify-between py-2.5 px-4 bg-transparent text-[#141821] border border-[#141821]/20 hover:bg-[#141821] hover:text-[#F1EEE8] hover:border-[#141821] transition-colors duration-200 cursor-pointer font-ruqaa font-bold text-base"
                    >
                      <span>احجز مع {barber.name.split(' ')[0]}</span>
                      <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                    </button>
                  </div>
                </div>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
};
