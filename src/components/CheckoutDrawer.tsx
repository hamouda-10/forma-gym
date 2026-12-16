import { CheckCircle2, CreditCard, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type { BillingCycle } from '../data/formaData';

export interface CartItem {
  key: string;
  id: string;
  type: 'membership' | 'addon';
  name: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  billingCycle?: BillingCycle;
}

export interface ConfirmedOrder {
  orderCode: string;
  customerName: string;
  customerPhone: string;
  startDate: string;
  paymentMethod: string;
  totalAmount: number;
  itemsCount: number;
  createdAt: string;
}

interface CheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  lastOrder: ConfirmedOrder | null;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteOrder: (order: ConfirmedOrder) => void;
  onResetOrderView: () => void;
}

const PAYMENT_METHODS = [
  { id: 'mada', label: 'بطاقة مدى (Mada)' },
  { id: 'applepay', label: 'Apple Pay' },
  { id: 'card', label: 'بطاقة ائتمانية (Visa / Mastercard)' },
  { id: 'club', label: 'الدفع عند الزيارة الأولى في النادي' },
] as const;

export default function CheckoutDrawer({
  isOpen,
  items,
  lastOrder,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCompleteOrder,
  onResetOrderView,
}: CheckoutDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [paymentMethod, setPaymentMethod] = useState<string>('mada');
  const [formError, setFormError] = useState('');
  const [justSubmittedOrder, setJustSubmittedOrder] = useState<ConfirmedOrder | null>(null);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.15) : 0;
  const total = Math.max(0, subtotal - discount);

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'FORMA15') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('كود الخصم غير صالح. جرّب FORMA15 للحصول على خصم 15%.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (items.length === 0) {
      setFormError('السلة فارغة. اختر باقة تدريبية أولاً.');
      return;
    }
    if (fullName.trim().length < 3) {
      setFormError('يرجى إدخال الاسم الكامل بشكل صحيح.');
      return;
    }
    const cleanPhone = phone.replace(/[\s-]/g, '');
    if (cleanPhone.length < 9) {
      setFormError('يرجى إدخال رقم جوال صحيح للتواصل وتفعيل العضوية.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setFormError('يرجى إدخال بريد إلكتروني صحيح لاستلام الإيصال.');
      return;
    }

    const chosenPayment =
      PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label ?? 'بطاقة مدى';
    const orderCode = `FRM-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const confirmed: ConfirmedOrder = {
      orderCode,
      customerName: fullName.trim(),
      customerPhone: phone.trim(),
      startDate,
      paymentMethod: chosenPayment,
      totalAmount: total,
      itemsCount: items.reduce((s, i) => s + i.quantity, 0),
      createdAt: new Date().toLocaleDateString('ar-SA'),
    };

    setJustSubmittedOrder(confirmed);
    onCompleteOrder(confirmed);
  };

  const handleClose = () => {
    setJustSubmittedOrder(null);
    onResetOrderView();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="سلة باقات التدريب وإتمام الطلب"
    >
      {/* Backdrop click to close */}
      <div className="flex-1" onClick={handleClose} />

      <div className="w-full max-w-[500px] h-full bg-[#190D06] border-r border-[#E8B48A]/22 flex flex-col text-white shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#E8B48A]/15 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-5 h-5 text-[#E8B48A]" />
            <h2 className="font-ruqaa font-bold text-[26px] text-white leading-none">
              سلة باقات FORMA
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full border border-white/15 hover:border-[#E8B48A]/50 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {justSubmittedOrder ? (
            <div className="py-8 text-center">
              <div className="w-16 h-16 rounded-full bg-[#E8B48A]/18 border border-[#E8B48A]/45 text-[#E8B48A] mx-auto mb-5 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-ruqaa font-bold text-[34px] text-white mb-2">
                تم تأكيد اشتراكك بنجاح
              </h3>
              <p className="text-[14.5px] text-white/75 leading-[1.7] mb-7">
                أهلاً بك في عائلة FORMA يا {justSubmittedOrder.customerName}. أرسلنا تفاصيل التفعيل
                ورمز الدخول الذكي إلى جوالك وبريدك الإلكتروني.
              </p>

              <div className="rounded-2xl bg-[#241208] border border-[#E8B48A]/25 p-5 text-right space-y-3 text-[14px] mb-8">
                <div className="flex justify-between gap-4 pb-3 border-b border-white/10">
                  <span className="text-white/60">رقم المرجع</span>
                  <span className="font-brand font-bold text-[#E8B48A] tabular-nums">
                    {justSubmittedOrder.orderCode}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-white/60">تاريخ بدء الاشتراك</span>
                  <span className="font-bold tabular-nums">{justSubmittedOrder.startDate}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-white/60">وسيلة الدفع</span>
                  <span className="font-medium">{justSubmittedOrder.paymentMethod}</span>
                </div>
                <div className="flex justify-between gap-4 pt-3 border-t border-white/10 text-[16px]">
                  <span className="font-bold">الإجمالي المدفوع</span>
                  <span className="font-extrabold text-[#E8B48A] tabular-nums">
                    {justSubmittedOrder.totalAmount.toLocaleString('ar-SA')} ر.س
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="btn-apricot w-full h-[46px] text-[15px]"
              >
                العودة إلى الموقع
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-ruqaa font-bold text-[28px] text-white mb-2">
                سلتك فارغة حالياً
              </p>
              <p className="text-[14.5px] text-white/65 mb-7">
                اختر إحدى باقات العضوية أو حزم التدريب الشخصي لتبدأ رحلتك في FORMA.
              </p>

              {lastOrder && (
                <div className="mb-7 rounded-xl bg-[#241208] border border-[#E8B48A]/22 p-4 text-right text-[13px]">
                  <div className="text-[#E8B48A] font-bold mb-1">آخر اشتراك مسجّل لديك</div>
                  <div className="text-white/85">
                    المرجع <span className="font-brand font-bold">{lastOrder.orderCode}</span> ·{' '}
                    {lastOrder.totalAmount.toLocaleString('ar-SA')} ر.س · يبدأ {lastOrder.startDate}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  handleClose();
                  document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="btn-apricot h-[44px] px-7 text-[14.5px]"
              >
                تصفّح الباقات المتاحة
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cart Items */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-xl bg-[#241208] border border-[#E8B48A]/18 p-4"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h3 className="font-ruqaa font-bold text-[21px] text-white leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-[12.5px] text-[#E8B48A]/90">{item.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`إزالة ${item.name}`}
                        className="text-white/45 hover:text-red-300 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-4 mt-3 pt-3 border-t border-white/10">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label="تقليل الكمية"
                          className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:border-[#E8B48A] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-[14px] font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label="زيادة الكمية"
                          className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center hover:border-[#E8B48A] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[16px] font-extrabold text-white tabular-nums">
                        {(item.unitPrice * item.quantity).toLocaleString('ar-SA')}{' '}
                        <span className="text-[12.5px] text-[#E8B48A]">ر.س</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <div className="rounded-xl bg-[#221107] border border-white/10 p-4">
                <label className="block text-[12.5px] font-bold text-white/80 mb-2">
                  كود الخصم (جرّب <span className="font-brand text-[#E8B48A]">FORMA15</span>)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="أدخل الكود هنا"
                    className="flex-1 h-[40px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white placeholder:text-white/35 focus:border-[#E8B48A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-[40px] px-4 rounded-lg bg-[#311508] border border-[#E8B48A]/35 text-[13.5px] font-bold text-[#E8B48A] hover:bg-[#3f1c0b] cursor-pointer"
                  >
                    تطبيق
                  </button>
                </div>
                {promoApplied && (
                  <p className="mt-2 text-[12.5px] text-[#E8B48A]">
                    تم تفعيل خصم 15% بقيمة {discount.toLocaleString('ar-SA')} ر.س بنجاح.
                  </p>
                )}
                {promoError && <p className="mt-2 text-[12.5px] text-red-300">{promoError}</p>}
              </div>

              {/* Price Summary */}
              <div className="space-y-2 text-[14px] px-1 tabular-nums">
                <div className="flex justify-between text-white/70">
                  <span>المجموع الفرعي</span>
                  <span>{subtotal.toLocaleString('ar-SA')} ر.س</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#E8B48A]">
                    <span>خصم الكود (15%)</span>
                    <span>- {discount.toLocaleString('ar-SA')} ر.س</span>
                  </div>
                )}
                <div className="flex justify-between text-[18px] font-extrabold text-white pt-3 border-t border-white/15">
                  <span>الإجمالي شامل الضريبة</span>
                  <span className="text-[#E8B48A]">{total.toLocaleString('ar-SA')} ر.س</span>
                </div>
              </div>

              {/* Validated Checkout Form */}
              <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-white/10">
                <h3 className="font-ruqaa font-bold text-[24px] text-white">
                  بيانات العضو وإتمام التسجيل
                </h3>

                <div>
                  <label className="block text-[13px] text-white/75 mb-1.5">الاسم الكامل</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="مثال: محمد العبدالله"
                    className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white placeholder:text-white/35 focus:border-[#E8B48A] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[13px] text-white/75 mb-1.5">رقم الجوال</label>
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
                  <div>
                    <label className="block text-[13px] text-white/75 mb-1.5">تاريخ البدء</label>
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white focus:border-[#E8B48A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] text-white/75 mb-1.5">البريد الإلكتروني</label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full h-[42px] px-3.5 rounded-lg bg-[#150B04] border border-white/15 text-[14px] text-white text-right placeholder:text-white/35 focus:border-[#E8B48A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[13px] text-white/75 mb-2 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#E8B48A]" />
                    <span>وسيلة الدفع المفضلة</span>
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {PAYMENT_METHODS.map((m) => (
                      <label
                        key={m.id}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg border text-[13.5px] cursor-pointer transition-colors ${
                          paymentMethod === m.id
                            ? 'bg-[#311508] border-[#E8B48A]/60 text-white'
                            : 'bg-[#150B04] border-white/12 text-white/75 hover:border-white/25'
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={m.id}
                          checked={paymentMethod === m.id}
                          onChange={() => setPaymentMethod(m.id)}
                          className="accent-[#E8B48A]"
                        />
                        <span>{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {formError && (
                  <p className="text-[13px] text-red-300 bg-red-950/40 border border-red-400/30 rounded-lg px-3.5 py-2.5">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-apricot w-full h-[48px] text-[15.5px] mt-2"
                >
                  تأكيد الاشتراك · {total.toLocaleString('ar-SA')} ر.س
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
