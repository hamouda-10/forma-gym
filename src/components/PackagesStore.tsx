import { Check, ChevronDown, Plus, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import {
  CLUB_FAQS,
  TRAINING_ADDONS,
  TRAINING_PACKAGES,
  getCycleLabelAr,
  getCycleTotalMonths,
  getPackagePrice,
  type BillingCycle,
  type TrainingAddonPack,
  type TrainingPackage,
} from '../data/formaData';

interface PackagesStoreProps {
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onAddPackage: (pkg: TrainingPackage, cycle: BillingCycle, openDrawer?: boolean) => void;
  onAddAddon: (addon: TrainingAddonPack, openDrawer?: boolean) => void;
  onOpenTrial: (intent: 'trial' | 'tour' | 'coach') => void;
}

export default function PackagesStore({
  billingCycle,
  onChangeBillingCycle,
  onAddPackage,
  onAddAddon,
  onOpenTrial,
}: PackagesStoreProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleQuickAddAddon = (addon: TrainingAddonPack) => {
    onAddAddon(addon, false);
    setJustAddedId(addon.id);
    window.setTimeout(() => {
      setJustAddedId((prev) => (prev === addon.id ? null : prev));
    }, 1800);
  };

  const monthsCount = getCycleTotalMonths(billingCycle);

  return (
    <section
      id="packages"
      className="relative bg-[#150B04] text-white border-t border-[#E8B48A]/15"
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-20 md:py-28">
        {/* Header + Billing Cycle Segmented Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <p className="text-[13px] font-bold text-[#E8B48A] mb-3">
              متجر العضويات وباقات التدريب
            </p>
            <h2
              className="font-ruqaa font-bold text-[38px] md:text-[56px] leading-[1.18] text-white"
              style={{ textWrap: 'balance' }}
            >
              اختر باقة التدريب المناسبة لمستواك وطموحك.
            </h2>
          </div>

          {/* Functional Segmented Control for Billing Cycle */}
          <div
            role="tablist"
            aria-label="فترة الاشتراك"
            className="inline-flex items-center p-1.5 rounded-full bg-[#241208] border border-[#E8B48A]/22 self-start lg:self-auto"
          >
            {(
              [
                { key: 'monthly', label: 'شهري' },
                { key: 'quarterly', label: 'ربع سنوي · وفر 12%' },
                { key: 'annual', label: 'سنوي · وفر 22%' },
              ] as { key: BillingCycle; label: string }[]
            ).map((opt) => {
              const active = billingCycle === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeBillingCycle(opt.key)}
                  className={`px-4 md:px-5 h-[40px] rounded-full text-[13.5px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#E8B48A] text-[#150B04]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Flagship Membership Tiers */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-20">
          {TRAINING_PACKAGES.map((pkg) => {
            const perMonth = getPackagePrice(pkg, billingCycle);
            const totalBilled = perMonth * monthsCount;
            const isElite = Boolean(pkg.highlighted);

            return (
              <div
                key={pkg.id}
                className={`rounded-2xl p-7 md:p-8 flex flex-col justify-between border transition-colors ${
                  isElite
                    ? 'bg-gradient-to-b from-[#311508] to-[#1D0E06] border-[#E8B48A]/55'
                    : 'bg-[#1D0F07] border-[#E8B48A]/18 hover:border-[#E8B48A]/38'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12.5px] mb-3">
                    <span className="text-[#E8B48A] font-bold">{pkg.subtitle}</span>
                    {isElite && (
                      <span className="text-white/90 font-bold">الأكثر اختياراً</span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <h3 className="font-ruqaa font-bold text-[34px] text-white leading-none">
                      {pkg.name}
                    </h3>
                    <span className="font-brand text-[12px] font-bold tracking-[0.14em] text-white/45 uppercase">
                      {pkg.englishName}
                    </span>
                  </div>

                  <p className="text-[14px] text-white/72 leading-[1.6] mb-6 min-h-[45px]">
                    {pkg.idealFor}
                  </p>

                  {/* Pricing Block */}
                  <div className="pb-6 mb-6 border-b border-white/10">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-[42px] font-extrabold text-white leading-none">
                        {perMonth.toLocaleString('ar-SA')}
                      </span>
                      <span className="text-[15px] text-[#E8B48A] font-bold">ر.س / شهرياً</span>
                    </div>
                    <div className="mt-2 text-[12.5px] text-white/55 tabular-nums">
                      {monthsCount === 1
                        ? 'فوترة شهرية مرنة بدون التزام طويل'
                        : `الإجمالي ${totalBilled.toLocaleString('ar-SA')} ر.س تُدفع ${getCycleLabelAr(
                            billingCycle
                          )}`}
                    </div>
                  </div>

                  {/* Features List */}
                  <ul className="space-y-3.5 mb-8 p-0 list-none">
                    {pkg.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-3 text-[14px] text-white/85 leading-[1.55]"
                      >
                        <Check className="w-4 h-4 text-[#E8B48A] shrink-0 mt-1" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => onAddPackage(pkg, billingCycle, true)}
                    className={`${
                      isElite ? 'btn-apricot' : 'btn-outline-light'
                    } w-full h-[46px] text-[15px] inline-flex items-center justify-center gap-2`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>اشترك الآن في {pkg.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenTrial('trial')}
                    className="w-full h-[38px] text-[13px] font-medium text-white/65 hover:text-[#E8B48A] transition-colors cursor-pointer"
                  >
                    أو جرّب النادي مجاناً أولاً
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Specialized Purchasable Training Packs (Add-ons & Standalone Programs) */}
        <div className="mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[13px] font-bold text-[#E8B48A] mb-2">
                حزم التدريب الخاص والبرامج الإضافية
              </p>
              <h3 className="font-ruqaa font-bold text-[32px] md:text-[40px] text-white leading-[1.2]">
                عزّز اشتراكك بحزم تدريب مخصصة.
              </h3>
            </div>
            <p className="text-[14px] text-white/65 max-w-md">
              يمكنك دمج أي حزمة مع باقة عضويتك في سلة واحدة واستخدام كود الخصم{' '}
              <span className="font-brand font-bold text-[#E8B48A]">FORMA15</span> للحصول على خصم
              15% على أول طلب.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TRAINING_ADDONS.map((addon) => {
              const added = justAddedId === addon.id;
              return (
                <div
                  key={addon.id}
                  className="rounded-2xl bg-[#1D0F07] border border-[#E8B48A]/16 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[12.5px] text-[#E8B48A] mb-3">
                      <span>{addon.category}</span>
                      <span className="text-white/55">{addon.duration}</span>
                    </div>
                    <h4 className="font-ruqaa font-bold text-[24px] leading-[1.3] text-white mb-2.5">
                      {addon.name}
                    </h4>
                    <p className="text-[14px] text-white/70 leading-[1.65] mb-5">
                      {addon.description}
                    </p>
                    <ul className="space-y-2.5 mb-6 p-0 list-none">
                      {addon.includes.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-[13.5px] text-white/80"
                        >
                          <Check className="w-3.5 h-3.5 text-[#C06B35] shrink-0 mt-1" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="tabular-nums">
                      <span className="text-[24px] font-extrabold text-white">
                        {addon.price.toLocaleString('ar-SA')}
                      </span>{' '}
                      <span className="text-[13px] text-[#E8B48A] font-bold">ر.س</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickAddAddon(addon)}
                        className={`h-[40px] px-4 rounded-full text-[13.5px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          added
                            ? 'bg-[#C06B35] text-white'
                            : 'bg-[#E8B48A]/14 border border-[#E8B48A]/40 text-[#E8B48A] hover:bg-[#E8B48A] hover:text-[#150B04]'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>أُضيفت</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>أضف للسلة</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Concise FAQ Accordion for Objection Handling */}
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[13px] font-bold text-[#E8B48A] mb-2">الأسئلة الشائعة</p>
            <h3 className="font-ruqaa font-bold text-[34px] text-white">
              إجابات واضحة قبل أن تبدأ.
            </h3>
          </div>

          <div className="divide-y divide-[#E8B48A]/15 border-y border-[#E8B48A]/15">
            {CLUB_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-right cursor-pointer group"
                  >
                    <span className="text-[16px] font-bold text-white group-hover:text-[#E8B48A] transition-colors">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#E8B48A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-[14.5px] leading-[1.75] text-white/72">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
