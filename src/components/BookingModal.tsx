import React, { useEffect, useMemo, useState } from 'react';
import { X, Check, Calendar, Clock, User } from 'lucide-react';
import {
  BOOKING_ADDONS,
  BRAND_NAME,
  MASTER_BARBERS,
  PRICE_PACKAGES,
  type SavedBooking,
} from '../data/barbershopData';

interface BookingModalProps {
  open: boolean;
  initialPackageId: string;
  initialBarberName?: string;
  initialStyleNote?: string;
  savedBooking: SavedBooking | null;
  onSaveBooking: (booking: SavedBooking) => void;
  onClearBooking: () => void;
  onClose: () => void;
}

const TIME_SLOTS = [
  '١٠:٣٠ ص',
  '١٢:٠٠ م',
  '٠٢:٠٠ م',
  '٠٤:٣٠ م',
  '٠٦:٣٠ م',
  '٠٨:٣٠ م',
];

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  initialPackageId,
  initialBarberName,
  initialStyleNote,
  savedBooking,
  onSaveBooking,
  onClearBooking,
  onClose,
}) => {
  const [packageId, setPackageId] = useState(initialPackageId || 'elite');
  const [barberName, setBarberName] = useState(initialBarberName || 'أي حلّاق متاح');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [date, setDate] = useState(getTodayISO);
  const [time, setTime] = useState(TIME_SLOTS[3]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState(initialStyleNote || '');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<SavedBooking | null>(null);

  useEffect(() => {
    if (open) {
      setPackageId(initialPackageId || 'elite');
      setBarberName(initialBarberName || 'أي حلّاق متاح');
      setSelectedAddons([]);
      setNotes(initialStyleNote || '');
      setError('');
      setConfirmed(null);
    }
  }, [open, initialPackageId, initialBarberName, initialStyleNote]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const activePackage = useMemo(
    () => PRICE_PACKAGES.find((p) => p.id === packageId) || PRICE_PACKAGES[1],
    [packageId]
  );

  const totalPrice = useMemo(() => {
    const addonsTotal = BOOKING_ADDONS.filter((a) =>
      selectedAddons.includes(a.key)
    ).reduce((sum, a) => sum + a.price, 0);
    return activePackage.total + addonsTotal;
  }, [activePackage, selectedAddons]);

  const toggleAddon = (key: string) => {
    setSelectedAddons((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setError('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    if (!/^[+\d\s()-]{7,18}$/.test(trimmedPhone)) {
      setError('يرجى إدخال رقم جوال صحيح للتواصل وتأكيد الموعد.');
      return;
    }
    if (!date) {
      setError('يرجى اختيار تاريخ الموعد.');
      return;
    }

    const chosenAddons = BOOKING_ADDONS.filter((a) =>
      selectedAddons.includes(a.key)
    ).map((a) => a.label);

    const newBooking: SavedBooking = {
      id: `DS-${Math.floor(1000 + Math.random() * 9000)}`,
      packageId: activePackage.id,
      packageName: activePackage.name,
      barberName,
      addons: chosenAddons,
      totalPrice,
      date,
      time,
      customerName: trimmedName,
      phone: trimmedPhone,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };

    onSaveBooking(newBooking);
    setConfirmed(newBooking);
    setError('');
  };

  if (!open) return null;

  const barberChoices = ['أي حلّاق متاح', ...MASTER_BARBERS.map((b) => b.name)];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0F141E]/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="animate-panel-in relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F1EEE8] text-[#141821] border border-[#141821]/15 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[#141821]/10 bg-[#F7F4ED]">
          <div>
            <h2
              id="booking-modal-title"
              className="font-ruqaa font-bold text-2xl sm:text-3xl text-[#141821] m-0"
            >
              احجز كرسيّك في {BRAND_NAME}
            </h2>
            <p className="font-body text-sm text-[#433A2D] mt-1 mb-0">
              اختر الباقة والحلّاق المفضّل وحدّد موعدك وسنجهّز كرسيّك فور وصولك.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة الحجز"
            className="w-10 h-10 flex items-center justify-center text-[#141821] hover:text-[#B8893A] bg-transparent border border-[#141821]/15 cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Existing saved booking reminder */}
          {!confirmed && savedBooking && (
            <div className="mb-6 p-4 bg-[#F7F4ED] border border-[#B8893A]/40 flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-body text-[#2B2F38]">
                <span className="font-semibold text-[#141821]">
                  لديك حجز مؤكد مسبقاً ({savedBooking.id}):{' '}
                </span>
                <span>
                  {savedBooking.packageName} · {savedBooking.date} · {savedBooking.time}
                </span>
              </div>
              <button
                type="button"
                onClick={onClearBooking}
                className="text-xs font-body font-medium text-[#433A2D] underline hover:text-[#141821] bg-transparent border-0 cursor-pointer"
              >
                إلغاء الحجز السابق
              </button>
            </div>
          )}

          {confirmed ? (
            /* Confirmation Receipt State */
            <div className="flex flex-col items-center text-center py-4">
              <div className="w-12 h-12 rounded-full bg-[#B8893A]/15 text-[#B8893A] flex items-center justify-center mb-4">
                <Check className="w-6 h-6" />
              </div>
              <h3 className="font-ruqaa font-bold text-3xl text-[#141821] m-0">
                تمّ تأكيد موعدك بنجاح
              </h3>
              <p className="font-body text-sm text-[#2B2F38] mt-2 mb-6">
                بانتظارك يا {confirmed.customerName} — كرسيّك سيكون جاهزاً في {BRAND_NAME}.
              </p>

              <div className="w-full max-w-md bg-[#F7F4ED] border border-dashed border-[#141821]/30 p-5 text-start">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-[#141821]/25">
                  <span className="font-ruqaa font-bold text-lg text-[#141821]">
                    {BRAND_NAME}
                  </span>
                  <span dir="ltr" className="font-mono-num text-xs text-[#433A2D]">
                    {confirmed.id}
                  </span>
                </div>

                <div className="space-y-2 text-sm font-body text-[#2B2F38]">
                  <div className="flex justify-between">
                    <span className="text-[#433A2D]">الباقة المختارة</span>
                    <span className="font-medium text-[#141821]">
                      {confirmed.packageName}
                    </span>
                  </div>
                  {confirmed.barberName && (
                    <div className="flex justify-between">
                      <span className="text-[#433A2D]">الحلّاق</span>
                      <span className="font-medium text-[#141821]">
                        {confirmed.barberName}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#433A2D]">التاريخ والوقت</span>
                    <span className="font-medium text-[#141821]">
                      {confirmed.date} · {confirmed.time}
                    </span>
                  </div>
                  {confirmed.addons.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#433A2D]">إضافات اختيارية</span>
                      <span className="font-medium text-[#141821] text-end max-w-[65%]">
                        {confirmed.addons.join('، ')}
                      </span>
                    </div>
                  )}
                  {confirmed.notes && (
                    <div className="flex justify-between">
                      <span className="text-[#433A2D]">ملاحظة الجلسة</span>
                      <span className="font-medium text-[#141821] text-end max-w-[65%]">
                        {confirmed.notes}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-baseline justify-between pt-3 mt-4 border-t border-dashed border-[#141821]/25">
                  <span className="font-ruqaa font-bold text-lg text-[#141821]">
                    الإجمالي
                  </span>
                  <span dir="ltr" className="font-mono-num font-medium text-lg text-[#141821]">
                    ${confirmed.totalPrice}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 font-ruqaa font-bold text-base bg-[#141821] text-[#F1EEE8] hover:bg-[#433A2D] transition-colors cursor-pointer border-0"
                >
                  العودة للموقع
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmed(null)}
                  className="px-5 py-3 font-body text-sm font-medium bg-transparent text-[#141821] border border-[#141821]/25 hover:border-[#141821] transition-colors cursor-pointer"
                >
                  حجز موعد آخر
                </button>
              </div>
            </div>
          ) : (
            /* Booking Form */
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Select Package */}
              <div>
                <label className="block font-ruqaa font-bold text-lg text-[#141821] mb-2">
                  ١. اختر الباقة المناسبة
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {PRICE_PACKAGES.map((pkg) => {
                    const active = pkg.id === packageId;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => setPackageId(pkg.id)}
                        className={`p-3.5 text-start border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#141821] text-[#F1EEE8] border-[#141821]'
                            : 'bg-[#F7F4ED] text-[#141821] border-[#141821]/15 hover:border-[#B8893A]'
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-ruqaa font-bold text-base">
                            {pkg.name}
                          </span>
                          <span
                            dir="ltr"
                            className={`font-mono-num text-sm font-medium ${
                              active ? 'text-[#D2A65A]' : 'text-[#141821]'
                            }`}
                          >
                            ${pkg.total}
                          </span>
                        </div>
                        <div
                          className={`font-body text-xs mt-1 ${
                            active ? 'text-[#F1EEE8]/75' : 'text-[#433A2D]'
                          }`}
                        >
                          {pkg.duration} · {pkg.lines.length} خدمات
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Select Preferred Master Barber */}
              <div>
                <span className="flex items-center gap-1.5 font-ruqaa font-bold text-lg text-[#141821] mb-2">
                  <User className="w-4 h-4 text-[#B8893A]" />
                  <span>٢. اختر الحلّاق المفضّل</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {barberChoices.map((name) => {
                    const active = barberName === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setBarberName(name)}
                        className={`py-2.5 px-3 text-xs font-body font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#141821] text-[#F1EEE8] border-[#141821]'
                            : 'bg-[#F7F4ED] text-[#2B2F38] border-[#141821]/15 hover:border-[#B8893A]'
                        }`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Optional Add-ons */}
              <div>
                <label className="block font-ruqaa font-bold text-lg text-[#141821] mb-2">
                  ٣. إضافات اختيارية للباقة
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {BOOKING_ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.key);
                    return (
                      <button
                        key={addon.key}
                        type="button"
                        onClick={() => toggleAddon(addon.key)}
                        className={`flex items-center justify-between gap-2 px-3 py-2.5 border text-xs font-body transition-colors cursor-pointer ${
                          checked
                            ? 'bg-[#F7F4ED] border-[#B8893A] text-[#141821]'
                            : 'bg-transparent border-[#141821]/15 text-[#2B2F38] hover:border-[#141821]/40'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 text-start">
                          <span
                            className={`w-3.5 h-3.5 flex items-center justify-center border shrink-0 ${
                              checked
                                ? 'bg-[#B8893A] border-[#B8893A] text-[#141821]'
                                : 'border-[#141821]/30'
                            }`}
                          >
                            {checked && <Check className="w-2.5 h-2.5" />}
                          </span>
                          <span>{addon.label}</span>
                        </span>
                        <span dir="ltr" className="font-mono-num font-medium text-[#141821] shrink-0">
                          +${addon.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 4: Date & Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-date"
                    className="flex items-center gap-1.5 font-ruqaa font-bold text-base text-[#141821] mb-2"
                  >
                    <Calendar className="w-4 h-4 text-[#B8893A]" />
                    <span>التاريخ</span>
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F7F4ED] border border-[#141821]/20 text-[#141821] font-mono-num text-sm focus:outline-none focus:border-[#B8893A]"
                  />
                </div>

                <div>
                  <span className="flex items-center gap-1.5 font-ruqaa font-bold text-base text-[#141821] mb-2">
                    <Clock className="w-4 h-4 text-[#B8893A]" />
                    <span>الوقت المناسب</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTime(slot)}
                        className={`py-2 text-xs font-body font-medium border transition-colors cursor-pointer ${
                          time === slot
                            ? 'bg-[#141821] text-[#F1EEE8] border-[#141821]'
                            : 'bg-[#F7F4ED] text-[#2B2F38] border-[#141821]/15 hover:border-[#B8893A]'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Step 5: Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block font-body text-sm font-medium text-[#141821] mb-1.5"
                  >
                    الاسم الكامل
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    placeholder="مثال: طارق المنصور"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F7F4ED] border border-[#141821]/20 text-[#141821] font-body text-sm focus:outline-none focus:border-[#B8893A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block font-body text-sm font-medium text-[#141821] mb-1.5"
                  >
                    رقم الجوال
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    dir="ltr"
                    placeholder="+966 50 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-[#F7F4ED] border border-[#141821]/20 text-[#141821] font-mono-num text-sm text-end focus:outline-none focus:border-[#B8893A]"
                  />
                </div>
              </div>

              {notes && (
                <div className="text-xs font-body text-[#433A2D] bg-[#F7F4ED] px-3 py-2 border border-[#141821]/10">
                  ملاحظة الجلسة:{' '}
                  <span className="font-semibold text-[#141821]">{notes}</span>
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="text-sm font-body text-red-800 bg-red-100/80 border border-red-300 px-3.5 py-2 m-0"
                >
                  {error}
                </p>
              )}

              {/* Footer total + submit */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#141821]/12">
                <div>
                  <div className="text-xs font-body text-[#433A2D]">
                    الإجمالي ({activePackage.name})
                  </div>
                  <div
                    dir="ltr"
                    className="font-mono-num font-medium text-2xl text-[#141821]"
                  >
                    ${totalPrice}.00
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-7 py-3.5 font-ruqaa font-bold text-lg bg-[#B8893A] text-[#141821] hover:bg-[#D2A65A] transition-colors cursor-pointer border-0"
                >
                  تأكيد الحجز الآن
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
