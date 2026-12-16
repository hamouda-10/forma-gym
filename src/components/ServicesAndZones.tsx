import { ArrowUpLeft } from 'lucide-react';
import { useState } from 'react';
import {
  FORMA_COACHES,
  FORMA_SERVICES,
  HIGGS_ASSETS,
  MEMBER_RESULTS,
  type CoachItem,
} from '../data/formaData';

interface ServicesAndZonesProps {
  onBookCoach: (coachName?: string) => void;
  onJumpToPackages: () => void;
}

export default function ServicesAndZones({
  onBookCoach,
  onJumpToPackages,
}: ServicesAndZonesProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(FORMA_SERVICES[0].id);

  return (
    <div className="relative bg-[#150B04] text-white">
      {/* Subtle architectural copper hairline transition from 3D hero */}
      <div
        className="h-px w-full bg-gradient-to-l from-transparent via-[#E8B48A]/35 to-transparent"
        aria-hidden="true"
      />

      {/* Section 1: Core Services & Training Zones (Asymmetric Editorial Bento) */}
      <section id="services" className="max-w-[1280px] mx-auto px-5 md:px-10 py-20 md:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <p className="text-[13px] font-bold text-[#E8B48A] tracking-wide mb-3">
              مناطق التدريب والخدمات الاحترافية
            </p>
            <h2
              className="font-ruqaa font-bold text-[38px] md:text-[56px] leading-[1.18] text-white"
              style={{ textWrap: 'balance' }}
            >
              مساحات هندسية صُمّمت لرفع أدائك إلى أقصاه.
            </h2>
          </div>
          <p className="text-[15.5px] leading-[1.7] text-white/70 max-w-md">
            كل منطقة في FORMA مزوّدة بمعدات أولمبية معايرة وإضاءة دافئة تساعدك على الانعزال عن
            الضوضاء والتركيز التام على كل تكرار.
          </p>
        </div>

        {/* Asymmetric Bento Grid: Featured 16:9 span-2 + 3 disciplined cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {FORMA_SERVICES.map((service, idx) => {
            const isFeatured = idx === 0;
            const isSelected = selectedServiceId === service.id;
            return (
              <article
                key={service.id}
                onClick={() => setSelectedServiceId(service.id)}
                className={`group relative overflow-hidden rounded-2xl border transition-colors duration-200 cursor-pointer bg-[#1F1007] ${
                  isSelected
                    ? 'border-[#E8B48A]/55'
                    : 'border-[#E8B48A]/16 hover:border-[#E8B48A]/38'
                } ${isFeatured ? 'lg:col-span-7' : idx === 1 ? 'lg:col-span-5' : 'lg:col-span-6'}`}
              >
                <div
                  className={`relative w-full overflow-hidden bg-[#261308] ${
                    isFeatured ? 'aspect-[16/10]' : 'aspect-[16/11]'
                  }`}
                >
                  <img
                    src={service.image}
                    alt={service.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#150B04] via-[#150B04]/45 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-4 inset-x-6 flex items-center justify-between gap-4">
                    <span className="font-brand text-[13px] font-bold text-[#E8B48A] tabular-nums">
                      {service.index}
                    </span>
                    <span className="text-[12.5px] text-white/75">{service.schedule}</span>
                  </div>
                </div>

                <div className="p-6 md:p-7">
                  <div className="text-[12.5px] text-[#E8B48A]/90 font-medium mb-2">
                    {service.subtitle}
                  </div>
                  <h3 className="font-ruqaa font-bold text-[26px] md:text-[30px] leading-[1.2] text-white mb-3">
                    {service.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.7] text-white/75 mb-5">
                    {service.description}
                  </p>

                  {/* Clean unboxed metadata specs with typographic separators */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-white/85 pt-4 border-t border-white/10">
                    {service.metrics.map((metric, mIdx) => (
                      <span key={metric} className="inline-flex items-center gap-3 tabular-nums">
                        {mIdx > 0 && (
                          <span aria-hidden="true" className="text-[#C06B35]">
                            ·
                          </span>
                        )}
                        <span>{metric}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Direct bridge action to Packages */}
        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-7 rounded-2xl bg-[#221208] border border-[#E8B48A]/18">
          <div>
            <h3 className="font-ruqaa font-bold text-[24px] text-white mb-1">
              لست متأكداً من البرنامج الأنسب لهدفك؟
            </h3>
            <p className="text-[14.5px] text-white/70">
              قارن باقات العضوية أو احجز جلسة تقييم حركي مجانية مع أحد مدربي FORMA المعتمدين.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onJumpToPackages}
              className="btn-apricot h-[44px] px-6 text-[14.5px] inline-flex items-center gap-2"
            >
              <span>استعرض باقات التدريب</span>
              <ArrowUpLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 2: Certified Coaches & Verified Member Results (Claim-to-Proof Adjacency) */}
      <section
        id="coaches"
        className="border-t border-[#E8B48A]/12 bg-[#1A0E06]"
      >
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-20 md:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[13px] font-bold text-[#E8B48A] mb-3">
                الإشراف الرياضي والنتائج الموثّقة
              </p>
              <h2
                className="font-ruqaa font-bold text-[36px] md:text-[52px] leading-[1.18] text-white"
                style={{ textWrap: 'balance' }}
              >
                مدربون يقيسون التقدّم بالأرقام لا بالتخمين.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onBookCoach()}
              className="btn-outline-light h-[44px] px-6 text-[14.5px] self-start md:self-auto"
            >
              احجز جلسة تقييم مع مدرب
            </button>
          </div>

          {/* Coaches Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
            {FORMA_COACHES.map((coach: CoachItem) => (
              <div
                key={coach.id}
                className="rounded-2xl bg-[#221208] border border-[#E8B48A]/16 p-5 flex flex-col justify-between"
              >
                <div>
                  <div
                    className="w-full h-[220px] rounded-xl mb-5 bg-no-repeat border border-white/10"
                    style={{
                      backgroundImage: `url(${HIGGS_ASSETS.athletes})`,
                      backgroundSize: '200% 200%',
                      backgroundPosition: coach.spritePos,
                    }}
                    role="img"
                    aria-label={coach.name}
                  />
                  <div className="text-[12.5px] text-[#E8B48A] font-medium mb-1">
                    {coach.role} · {coach.experience}
                  </div>
                  <h3 className="font-ruqaa font-bold text-[26px] text-white mb-2">
                    {coach.name}
                  </h3>
                  <p className="text-[14px] text-white/75 leading-[1.6] mb-3">
                    {coach.specialty}
                  </p>
                  <p className="text-[12.5px] text-white/55 mb-5">{coach.credentials}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onBookCoach(coach.name)}
                  className="w-full h-[42px] rounded-full border border-[#E8B48A]/35 hover:border-[#E8B48A] hover:bg-[#E8B48A]/10 text-[14px] font-bold text-[#E8B48A] transition-colors cursor-pointer"
                >
                  احجز جلسة مع {coach.name.split(' ')[1]}
                </button>
              </div>
            ))}
          </div>

          {/* Quantified Member Proof adjacent to Coaching claims */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {MEMBER_RESULTS.map((result) => (
              <blockquote
                key={result.id}
                className="rounded-2xl bg-[#150B04] border border-[#E8B48A]/18 p-7 md:p-8 flex flex-col justify-between m-0"
              >
                <div>
                  <div className="text-[12.5px] text-[#E8B48A] font-semibold mb-3 tabular-nums">
                    {result.timeframe}
                  </div>
                  <p className="font-ruqaa font-bold text-[24px] md:text-[27px] leading-[1.35] text-white mb-4 tabular-nums">
                    {result.metricHeadline}
                  </p>
                  <p className="text-[15px] leading-[1.75] text-white/75 mb-6">
                    «{result.quote}»
                  </p>
                </div>
                <footer className="pt-4 border-t border-white/10 flex items-center justify-between gap-4 text-[13px]">
                  <div>
                    <div className="font-bold text-white">{result.memberName}</div>
                    <div className="text-white/55">{result.memberRole}</div>
                  </div>
                  <span className="text-[#E8B48A] font-medium shrink-0">
                    {result.packageUsed}
                  </span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
