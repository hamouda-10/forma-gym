import { useEffect, useState } from 'react';
import CheckoutDrawer, {
  type CartItem,
  type ConfirmedOrder,
} from './components/CheckoutDrawer';
import CinematicHero from './components/CinematicHero';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import PackagesStore from './components/PackagesStore';
import ServicesAndZones from './components/ServicesAndZones';
import TrialBookingModal, { type BookingIntent } from './components/TrialBookingModal';
import {
  getCycleLabelAr,
  getCycleTotalMonths,
  getPackagePrice,
  type BillingCycle,
  type TrainingAddonPack,
  type TrainingPackage,
} from './data/formaData';

const CART_STORAGE_KEY = 'forma_cart_v1';
const ORDER_STORAGE_KEY = 'forma_last_order_v1';

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadStoredOrder(): ConfirmedOrder | null {
  try {
    const raw = window.localStorage.getItem(ORDER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConfirmedOrder;
  } catch {
    return null;
  }
}

export default function App() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('quarterly');
  const [cartItems, setCartItems] = useState<CartItem[]>(loadStoredCart);
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(loadStoredOrder);

  const [cartOpen, setCartOpen] = useState(false);
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const [trialIntent, setTrialIntent] = useState<BookingIntent>('trial');
  const [selectedCoachName, setSelectedCoachName] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleJumpToBeat = (targetT: number) => {
    const track = document.getElementById('hero-track');
    if (!track) return;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, targetT / 9.8));
    window.scrollTo({
      top: track.offsetTop + ratio * maxScroll,
      behavior: 'smooth',
    });
  };

  const handleOpenTrial = (intent: BookingIntent = 'trial', coachName?: string) => {
    setTrialIntent(intent);
    setSelectedCoachName(coachName);
    setTrialModalOpen(true);
  };

  const handleAddPackage = (
    pkg: TrainingPackage,
    cycle: BillingCycle = billingCycle,
    openDrawer = true
  ) => {
    const months = getCycleTotalMonths(cycle);
    const unitPrice = getPackagePrice(pkg, cycle) * months;
    const key = `${pkg.id}:${cycle}`;
    const subtitle = `${pkg.subtitle} · ${getCycleLabelAr(cycle)}`;

    setCartItems((prev) => {
      // Replace any previous membership tier so user doesn't accidentally double-subscribe
      const withoutOtherMemberships = prev.filter((item) => item.type !== 'membership');
      return [
        {
          key,
          id: pkg.id,
          type: 'membership',
          name: pkg.name,
          subtitle,
          unitPrice,
          quantity: 1,
          billingCycle: cycle,
        },
        ...withoutOtherMemberships,
      ];
    });

    if (openDrawer) {
      setCartOpen(true);
    }
  };

  const handleAddAddon = (addon: TrainingAddonPack, openDrawer = false) => {
    const key = `addon:${addon.id}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: Math.min(5, i.quantity + 1) } : i
        );
      }
      return [
        ...prev,
        {
          key,
          id: addon.id,
          type: 'addon',
          name: addon.name,
          subtitle: `${addon.category} · ${addon.duration}`,
          unitPrice: addon.price,
          quantity: 1,
        },
      ];
    });
    if (openDrawer) {
      setCartOpen(true);
    }
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleCompleteOrder = (order: ConfirmedOrder) => {
    setLastOrder(order);
    setCartItems([]);
    try {
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // Ignore storage quota errors
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#150B04] text-white">
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenTrial={(intent) => handleOpenTrial(intent ?? 'trial')}
        onJumpToBeat={handleJumpToBeat}
      />

      <main>
        <CinematicHero
          onSelectPackage={(pkg) => handleAddPackage(pkg, billingCycle, true)}
          onOpenTrial={(intent) => handleOpenTrial(intent)}
          onExploreServices={() => scrollToSection('services')}
        />

        <ServicesAndZones
          onBookCoach={(coachName) => handleOpenTrial('coach', coachName)}
          onJumpToPackages={() => scrollToSection('packages')}
        />

        <PackagesStore
          billingCycle={billingCycle}
          onChangeBillingCycle={setBillingCycle}
          onAddPackage={handleAddPackage}
          onAddAddon={handleAddAddon}
          onOpenTrial={(intent) => handleOpenTrial(intent)}
        />
      </main>

      <Footer
        onOpenTrial={(intent) => handleOpenTrial(intent)}
        onJumpToBeat={handleJumpToBeat}
      />

      <CheckoutDrawer
        isOpen={cartOpen}
        items={cartItems}
        lastOrder={lastOrder}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onCompleteOrder={handleCompleteOrder}
        onResetOrderView={() => {}}
      />

      <TrialBookingModal
        isOpen={trialModalOpen}
        initialIntent={trialIntent}
        initialCoach={selectedCoachName}
        onClose={() => setTrialModalOpen(false)}
      />
    </div>
  );
}
