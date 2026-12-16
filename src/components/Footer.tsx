interface FooterProps {
  onOpenTrial: (intent: 'trial' | 'tour' | 'coach') => void;
  onJumpToBeat: (t: number) => void;
}

export default function Footer({ onOpenTrial, onJumpToBeat }: FooterProps) {
  return (
    <footer className="bg-[#100803] border-t border-[#E8B48A]/15 text-white">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <div className="flex items-baseline gap-2.5 mb-4">
              <span className="font-brand font-extrabold text-[26px] tracking-[0.06em] text-white">
                FORMA
              </span>
              <span className="font-ruqaa font-bold text-[22px] text-[#E8B48A]">فورما</span>
            </div>
            <p className="text-[14.5px] leading-[1.75] text-white/65 max-w-sm mb-5">
              نادي الأداء الرياضي والتدريب الاحترافي. بيئة معمارية دافئة صُمّمت لبناء القوة
              والانضباط والاستشفاء المتكامل.
            </p>
            <button
              type="button"
              onClick={() => onOpenTrial('tour')}
              className="btn-outline-light h-[40px] px-5 text-[13.5px]"
            >
              احجز جولة في النادي
            </button>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-ruqaa font-bold text-[20px] text-[#E8B48A] mb-4">الأقسام</h3>
            <ul className="space-y-2.5 p-0 list-none text-[14px] text-white/70">
              <li>
                <button
                  type="button"
                  onClick={() => onJumpToBeat(0)}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  الجولة ثلاثية الأبعاد
                </button>
              </li>
              <li>
                <a href="#services" className="hover:text-white transition-colors">
                  مناطق التدريب والخدمات
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-white transition-colors">
                  باقات التدريب والاشتراكات
                </a>
              </li>
              <li>
                <a href="#coaches" className="hover:text-white transition-colors">
                  فريق المدربين المعتمدين
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-ruqaa font-bold text-[20px] text-[#E8B48A] mb-4">
              الموقع وساعات العمل
            </h3>
            <div className="space-y-2.5 text-[14px] text-white/70 leading-[1.7]">
              <p className="m-0">الرياض — حي الملقا، طريق أنس بن مالك، مبنى FORMA الرياضي</p>
              <p className="m-0 tabular-nums">يومياً من 05:30 صباحاً حتى 11:30 مساءً</p>
              <p className="m-0 tabular-nums" dir="ltr" style={{ textAlign: 'right' }}>
                +966 11 550 8400 · hello@forma-club.sa
              </p>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-white/45">
          <p className="m-0">© {new Date().getFullYear()} FORMA للخدمات الرياضية. جميع الحقوق محفوظة.</p>
          <p className="m-0">أسعار جميع الباقات شاملة ضريبة القيمة المضافة.</p>
        </div>
      </div>
    </footer>
  );
}
