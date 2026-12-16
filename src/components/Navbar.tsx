import { ShoppingBag, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenTrial: (defaultIntent?: 'trial' | 'tour' | 'coach') => void;
  onJumpToBeat: (targetT: number) => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  onOpenTrial,
  onJumpToBeat,
}: NavbarProps) {
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const heroTrack = document.getElementById('hero-track');
      if (!heroTrack) return;
      const threshold = heroTrack.offsetHeight - window.innerHeight * 0.6;
      setScrolledPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBeatJump = (t: number) => {
    setMobileMenuOpen(false);
    onJumpToBeat(t);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolledPastHero
          ? 'bg-[#150B04]/90 backdrop-blur-md border-b border-[#E8B48A]/15'
          : 'bg-gradient-to-b from-[#150B04]/75 via-[#150B04]/25 to-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-[72px] md:h-[84px] flex items-center justify-between gap-8">
        {/* Zone 1: Single clean brand wordmark */}
        <a
          href="#hero-track"
          onClick={(e) => {
            e.preventDefault();
            handleBeatJump(0);
          }}
          className="flex items-baseline gap-2.5 whitespace-nowrap shrink-0 group"
          aria-label="FORMA الصفحة الرئيسية"
        >
          <span className="font-brand font-extrabold text-[22px] md:text-[26px] tracking-[0.06em] text-white leading-none">
            FORMA
          </span>
          <span className="font-ruqaa font-bold text-[18px] md:text-[21px] text-[#E8B48A] leading-none">
            فورما
          </span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden lg:flex items-center gap-8 text-[15px] font-medium text-white/85"
        >
          <button
            type="button"
            onClick={() => handleBeatJump(0)}
            className="hover:text-[#E8B48A] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            الرئيسية
          </button>
          <button
            type="button"
            onClick={() => handleBeatJump(5.0)}
            className="hover:text-[#E8B48A] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            منطقة القوة
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('services')}
            className="hover:text-[#E8B48A] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            الخدمات
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('packages')}
            className="hover:text-[#E8B48A] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            الباقات
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('coaches')}
            className="hover:text-[#E8B48A] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1"
          >
            المدربون
          </button>
        </nav>

        {/* Zone 3: Cart trigger + Primary Action CTA */}
        <div className="flex items-center gap-3 md:gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="سلة الباقات التدريبية"
            className="relative w-10 h-10 rounded-full border border-[#E8B48A]/30 bg-[#311508]/55 hover:bg-[#311508] hover:border-[#E8B48A]/60 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -left-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#E8B48A] text-[#150B04] text-[11px] font-extrabold tabular-nums flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onOpenTrial('trial')}
            className="btn-apricot h-[40px] md:h-[44px] px-4 md:px-6 text-[13.5px] md:text-[15px] whitespace-nowrap shrink-0"
          >
            ابدأ التجربة المجانية
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            className="lg:hidden w-10 h-10 rounded-full border border-white/20 bg-[#150B04]/60 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#150B04]/96 backdrop-blur-xl border-b border-[#E8B48A]/20 px-6 py-5">
          <nav className="flex flex-col gap-3 text-[16px] font-medium text-white/90">
            <button
              type="button"
              onClick={() => handleBeatJump(0)}
              className="text-right py-2.5 border-b border-white/10 hover:text-[#E8B48A] cursor-pointer"
            >
              الرئيسية
            </button>
            <button
              type="button"
              onClick={() => handleBeatJump(5.0)}
              className="text-right py-2.5 border-b border-white/10 hover:text-[#E8B48A] cursor-pointer"
            >
              جولة منطقة القوة
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="text-right py-2.5 border-b border-white/10 hover:text-[#E8B48A] cursor-pointer"
            >
              الخدمات التدريبية
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('packages')}
              className="text-right py-2.5 border-b border-white/10 hover:text-[#E8B48A] cursor-pointer"
            >
              باقات التدريب والاشتراكات
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('coaches')}
              className="text-right py-2.5 hover:text-[#E8B48A] cursor-pointer"
            >
              المدربون المعتمدون
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
