import { Calendar, CheckCircle2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { FORMA_COACHES } from '../data/formaData';

export type BookingIntent = 'trial' | 'tour' | 'coach';

interface TrialBookingModalProps {
  isOpen: boolean;
  initialIntent: BookingIntent;
  initialCoach?: string;
  onClose: () => void;
}

const INTENT_TITLES: Record<BookingIntent, { heading: string; desc: string }> = {
  trial: {
    heading: 'ابدأ تجربتك المجانية في FORMA',
    desc: 'احصل على تصريح دخول مجاني لمدة 3 أيام يشمل منطقة القوة، الكارديو، وحصة جماعية واحدة.',
  },
  tour: {
    heading: 'احجز جولة تعريفية خاصة',
    desc: 'استكشف جميع مناطق النادي وجناح الاستشفاء برفقة فريقنا قبل اتخاذ قرار الاشتراك.',
  },
  coach: {
    heading: 'احجز جلسة تقييم مع مدرب معتمد',
    desc: 'جلسة فحص حركة وقياس مكونات الجسم InBody مع توصية ببرنامج تدريبي مناسب لمستواك.',
  },
};

export default function TrialBookingModal({
  isOpen,
  initialIntent,
  initialCoach,
  onClose,
}: TrialBookingModalProps) {
  const [intent, setIntent] = useState<BookingIntent>(initialIntent);
  const [selectedCoach, setSelectedCoach] = useState(initialCoach || FORMA_COACHES[0].name);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredTime, setPreferredTime] = useState('المساء (5:00 م – 9:00 م)');
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEffect(() => {
    setIntent(initialIntent);
    if (initialCoach) setSelectedCoach(initialCoach);
    setConfirmedRef(null);
    setError('');
  }, [initialIntent, initialCoach, isOpen]);

  if (!isOpen) return null;

  const currentMeta = INTENT_TITLES[intent];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('يرجى إدخال اسمك الكامل.');
      return;
    }
    if (phone.replace(/[\s-]/g, '').length < 9) {
      setError('يرجى إدخال رقم جوال صحيح.');
      return;
    }
    const ref = `VST-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedRef(ref);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={currentMeta.heading}
    >
      <div className="relative w-full max-w-[480px] rounded-2xl bg-[#1C0F07] border border-[#E8B48A]/28 p-6 md:p-8 text-white shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-5 left-5 w-9 h-9 rounded-full border border-white/15 hover:border-[#E8B48A]/50 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {confirmedRef ? (
          <div className="py-5 text-center">
            <div className="w-14 h-14 rounded-full bg-[#E8B48A]/18 border border-[#E8B48A]/45 text-[#E8B48A] mx-auto mb-4 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-ruqaa font-bold text-[32px] text-white mb-2">
              تم تأكيد موعدك في FORMA
            </h3>
            <p className="text-[14.5px] text-white/75 leading-[1.7] mb-5">
              ننتظرك يا {name.trim()} في فرع الرياض — حي الملقا. سيتواصل معك فريق الاستقبال عبر
              الجوال لتأكيد الموعد النهائي.
            </p>
            <div className="rounded-xl bg-[#271409] border border-[#E8B48A]/20 p-4 text-[13.5px] space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-white/60">رمز الحجز</span>
                <span className="font-brand font-bold text-[#E8B48A]">{confirmedRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60">الفترة المفضلة</span>
                <span>{preferredTime}</span>
              </div>
              {intent === 'coach' && (
                <div className="flex justify-between">
                  <span className="text-white/60">المدرب المختار</span>
                  <span>{selectedCoach}</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="btn-apricot w-full h-[44px] text-[15px]"
            >
              حسناً
            </button>
          </div>
        ) : (
          <div>
            {/* Segmented intent switch */}
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#150B04] border border-white/12 mb-5">
              {(
                [
                  { k: 'trial', l: 'تجربة مجانية' },
                  { k: 'tour', l: 'جولة بالنادي' },
                  { k: 'coach', l: 'جلسة مدرب' },
                ] as { k: BookingIntent; l: string }[]
              ).map((tab) => (
                <button
                  key={tab.k}
                  type="button"
                  onClick={() => setIntent(tab.k)}
                  className={`px-3.5 h-[32px] rounded-full text-[12.5px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    intent === tab.k
                      ? 'bg-[#E8B48A] text-[#150B04]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {tab.l}
                </button>
              ))}
            </div>

            <h3 className="font-ruqaa font-bold text-[30px] leading-[1.2] text-white mb-2">
              {currentMeta.heading}
            </h3>
            <p className="text-[14px] text-white/70 leading-[1.65] mb-6">{currentMeta.desc}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] text-white/80 mb-1.5">الاسم الكامل</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="أدخل اسمك هنا"
                  className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white placeholder:text-white/35 focus:border-[#E8B48A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[13px] text-white/80 mb-1.5">رقم الجوال</label>
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05X XXX XXXX"
                  className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white text-right placeholder:text-white/35 focus:border-[#E8B48A] focus:outline-none"
                />
              </div>

              {intent === 'coach' && (
                <div>
                  <label className="block text-[13px] text-white/80 mb-1.5">اختر المدرب</label>
                  <select
                    value={selectedCoach}
                    onChange={(e) => setSelectedCoach(e.target.value)}
                    className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white focus:border-[#E8B48A] focus:outline-none"
                  >
                    {FORMA_COACHES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} — {c.role}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[13px] text-white/80 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#E8B48A]" />
                  <span>الوقت الأنسب للزيارة</span>
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white focus:border-[#E8B48A] focus:outline-none"
                >
                  <option value="الصباح الباكر (6:00 ص – 10:00 ص)">
                    الصباح الباكر (6:00 ص – 10:00 ص)
                  </option>
                  <option value="الظهيرة (12:00 م – 4:00 م)">الظهيرة (12:00 م – 4:00 م)</option>
                  <option value="المساء (5:00 م – 9:00 م)">المساء (5:00 م – 9:00 م)</option>
                </select>
              </div>

              {error && (
                <p className="text-[13px] text-red-300 bg-red-950/40 border border-red-400/30 rounded-lg px-3.5 py-2">
                  {error}
                </p>
              )}

              <button type="submit" className="btn-apricot w-full h-[46px] text-[15px] mt-1">
                تأكيد الحجز المجاني
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
