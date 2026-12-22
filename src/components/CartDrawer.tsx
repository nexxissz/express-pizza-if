import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  DELIVERY_DISTRICTS,
  type DeliveryDistrict,
  type MenuItem,
  type PizzaSize,
} from '../data/menu';
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from './DeliveryPaymentSection';

export type OnlineProvider = 'monobank' | 'liqpay' | 'oschadbank';

const PROVIDER_META: Record<
  OnlineProvider,
  { label: string; shortLabel: string; subtitle: string; envHint: string; steps: string[] }
> = {
  monobank: {
    label: 'Monobank Acquiring',
    shortLabel: 'Monobank',
    subtitle: 'Visa · Mastercard · Apple Pay · Google Pay',
    envHint: 'MONOBANK_TOKEN',
    steps: [
      'Отримайте токен мерчанта в кабінеті Monobank Acquiring.',
      'Додайте змінну MONOBANK_TOKEN у налаштування сервера (Secrets).',
      'Після цього клієнти одразу потраплятимуть на захищену сторінку оплати Monobank.',
    ],
  },
  liqpay: {
    label: 'ПриватБанк (LiqPay)',
    shortLabel: 'ПриватБанк',
    subtitle: 'Visa · Mastercard · Приват24 · Apple/Google Pay',
    envHint: 'LIQPAY_PUBLIC_KEY та LIQPAY_PRIVATE_KEY',
    steps: [
      'Отримайте public_key та private_key у кабінеті ПриватБанк LiqPay.',
      'Додайте змінні LIQPAY_PUBLIC_KEY та LIQPAY_PRIVATE_KEY у Secrets сервера.',
      'Після цього відкриватиметься офіційна сторінка оплати LiqPay з реальним списанням.',
    ],
  },
  oschadbank: {
    label: 'Ощадбанк Еквайринг',
    shortLabel: 'Ощадбанк',
    subtitle: 'Visa · Mastercard · 3-D Secure',
    envHint: 'OSCHAD_TERMINAL, OSCHAD_MAC_KEY та OSCHAD_GATEWAY_URL',
    steps: [
      'Отримайте дані терміналу, MAC-ключ і URL шлюзу за договором еквайрингу Ощадбанку.',
      'Додайте OSCHAD_TERMINAL, OSCHAD_MAC_KEY і OSCHAD_GATEWAY_URL у Secrets сервера.',
      'Після цього клієнти переходитимуть на офіційну платіжну сторінку Ощадбанку.',
    ],
  },
};

export interface CartEntry {
  key: string;
  item: MenuItem;
  size: PizzaSize;
  quantity: number;
  unitPrice: number;
}

export interface ReturnedPaymentOrder {
  orderId: string;
  provider?: OnlineProvider;
  amountUah: number;
  paymentMethod: PaymentMethod;
  status: string;
  districtName: string;
  etaMinutes: number;
}

interface CheckoutFormPayload {
  actionUrl: string;
  fields: Record<string, string>;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  selectedDistrict: DeliveryDistrict;
  onSelectDistrict: (district: DeliveryDistrict) => void;
  selectedPayment: PaymentMethod;
  onSelectPayment: (method: PaymentMethod) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onClearCart: () => void;
  returnedOrder?: ReturnedPaymentOrder | null;
  onClearReturnedOrder?: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'awaiting_payment' | 'awaiting_setup' | 'done';

function isSafeBankUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'pay.monobank.ua' ||
      host.endsWith('.monobank.ua') ||
      host === 'pay.mbnk.biz' ||
      host.endsWith('.mbnk.biz') ||
      host === 'www.liqpay.ua' ||
      host === 'liqpay.ua' ||
      host === 'oschadbank.ua' ||
      host.endsWith('.oschadbank.ua')
    );
  } catch {
    return false;
  }
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  selectedDistrict,
  onSelectDistrict,
  selectedPayment,
  onSelectPayment,
  onUpdateQty,
  onRemove,
  onClearCart,
  returnedOrder,
  onClearReturnedOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<OnlineProvider>('monobank');
  const [providerStatus, setProviderStatus] = useState<Record<OnlineProvider, boolean> | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [verifiedAmount, setVerifiedAmount] = useState(0);
  const [paymentPageUrl, setPaymentPageUrl] = useState<string | null>(null);
  const [checkoutForm, setCheckoutForm] = useState<CheckoutFormPayload | null>(null);
  const [paymentStatusText, setPaymentStatusText] = useState('');
  const [orderDistrictName, setOrderDistrictName] = useState('');
  const [orderEtaMinutes, setOrderEtaMinutes] = useState(0);

  const subtotal = items.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0);
  const deliveryFee = 0;
  const total = subtotal;

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    fetch('/api/payments/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { providers?: Record<OnlineProvider, boolean> } | null) => {
        if (active && data?.providers) {
          setProviderStatus(data.providers);
        }
      })
      .catch(() => {
        if (active) {
          setProviderStatus({ monobank: false, liqpay: false, oschadbank: false });
        }
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!returnedOrder) return;
    setOrderNumber(returnedOrder.orderId);
    setVerifiedAmount(returnedOrder.amountUah);
    setOrderDistrictName(returnedOrder.districtName);
    setOrderEtaMinutes(returnedOrder.etaMinutes);
    if (returnedOrder.provider) {
      setSelectedProvider(returnedOrder.provider);
    }

    if (returnedOrder.status === 'success') {
      setPaymentStatusText('Оплату успішно підтверджено банком.');
      setStep('done');
    } else if (returnedOrder.status === 'failure' || returnedOrder.status === 'expired') {
      setPaymentStatusText('Платіж не завершено або термін дії посилання минув.');
      setStep('awaiting_payment');
    } else {
      setPaymentStatusText('Очікуємо підтвердження платежу від банку...');
      setStep('awaiting_payment');
    }
  }, [returnedOrder]);

  const handleClose = () => {
    onClose();
    if (step === 'done' || step === 'awaiting_setup') {
      setTimeout(() => {
        setStep('cart');
        setPaymentPageUrl(null);
        setCheckoutForm(null);
        setPaymentStatusText('');
        onClearReturnedOrder?.();
      }, 250);
    }
  };

  const handleCheckPaymentStatus = async () => {
    if (!orderNumber) return;
    setIsCheckingStatus(true);
    setError('');
    try {
      const res = await fetch(`/api/payments/status/${encodeURIComponent(orderNumber)}`);
      if (!res.ok) {
        setPaymentStatusText('Не вдалося перевірити статус платежу.');
        return;
      }
      const data = (await res.json()) as { status?: string };
      if (data.status === 'success') {
        setPaymentStatusText('Оплату успішно підтверджено банком.');
        onClearCart();
        setStep('done');
      } else if (data.status === 'processing') {
        setPaymentStatusText('Банк обробляє ваш платіж. Перевірте ще раз за кілька секунд.');
      } else if (data.status === 'failure' || data.status === 'expired' || data.status === 'reversed') {
        setPaymentStatusText('Оплату скасовано або відхилено банком. Спробуйте ще раз.');
      } else {
        setPaymentStatusText('Рахунок ще не оплачено. Завершіть оплату на сторінці банку.');
      }
    } catch {
      setPaymentStatusText('Помилка з’єднання під час перевірки статусу.');
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = customerPhone.replace(/[^\d+]/g, '');
    if (customerName.trim().length < 2) {
      setError('Вкажіть ім’я отримувача.');
      return;
    }
    if (cleanedPhone.length < 9) {
      setError('Введіть коректний номер телефону.');
      return;
    }
    if (address.trim().length < 4) {
      setError('Вкажіть вулицю та номер будинку в Івано-Франківську.');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((entry) => ({ id: entry.item.id, quantity: entry.quantity })),
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          address: address.trim(),
          districtId: selectedDistrict.id,
          paymentMethod: selectedPayment,
          provider: selectedPayment === 'online' ? selectedProvider : undefined,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        orderId?: string;
        amountUah?: number;
        status?: string;
        pageUrl?: string;
        checkoutForm?: CheckoutFormPayload;
        districtName?: string;
        etaMinutes?: number;
        providerConfigured?: boolean;
      };

      if (!res.ok) {
        setError(data.error || 'Не вдалося створити замовлення.');
        return;
      }

      setOrderNumber(data.orderId || '');
      setVerifiedAmount(data.amountUah ?? total);
      setOrderDistrictName(data.districtName || selectedDistrict.name);
      setOrderEtaMinutes(data.etaMinutes ?? selectedDistrict.timeMinutes);

      if (selectedPayment === 'online') {
        if (data.status === 'awaiting_merchant_setup' || data.providerConfigured === false) {
          setPaymentPageUrl(null);
          setCheckoutForm(null);
          setStep('awaiting_setup');
          return;
        }
        if (data.pageUrl && isSafeBankUrl(data.pageUrl)) {
          setPaymentPageUrl(data.pageUrl);
          setCheckoutForm(null);
          setPaymentStatusText(
            `Перейдіть на захищену сторінку ${PROVIDER_META[selectedProvider].shortLabel} для завершення оплати.`
          );
          onClearCart();
          setStep('awaiting_payment');
          return;
        }
        if (data.checkoutForm && isSafeBankUrl(data.checkoutForm.actionUrl)) {
          setPaymentPageUrl(null);
          setCheckoutForm(data.checkoutForm);
          setPaymentStatusText(
            `Перейдіть на захищену сторінку ${PROVIDER_META[selectedProvider].shortLabel} для завершення оплати.`
          );
          onClearCart();
          setStep('awaiting_payment');
          return;
        }
        setError('Не вдалося отримати захищене посилання на оплату.');
        return;
      }

      setPaymentPageUrl(null);
      setCheckoutForm(null);
      setPaymentStatusText('');
      onClearCart();
      setStep('done');
    } catch {
      setError('Немає зв’язку з сервером оплати. Спробуйте ще раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeProviderMeta = PROVIDER_META[selectedProvider];
  const isSelectedProviderReady = providerStatus ? providerStatus[selectedProvider] : null;
  const isTerminalStep = step === 'done' || step === 'awaiting_payment' || step === 'awaiting_setup';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />

          {/* Slide-over panel */}
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Кошик замовлення"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-[#0E0E12] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="font-display text-xl font-medium text-[#F5F2EE]">
                  {step === 'cart' && 'Ваше замовлення'}
                  {step === 'checkout' && 'Оформлення доставки'}
                  {step === 'awaiting_payment' && 'Оплата в банку'}
                  {step === 'awaiting_setup' && 'Потрібне підключення банку'}
                  {step === 'done' && 'Замовлення підтверджено'}
                </h2>
                {!isTerminalStep && (
                  <p className="mt-0.5 text-xs text-[#A19D96] tabular-nums">
                    {selectedDistrict.name} · ~{selectedDistrict.timeMinutes} хв
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Закрити кошик"
                onClick={handleClose}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#C9C4BC] transition-colors hover:border-white/25 hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'done' ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex h-full flex-col items-center justify-center py-10 text-center"
                >
                  <CheckCircle2 className="mb-4 h-12 w-12 text-[#E85D2A]" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-medium text-[#F5F2EE]">
                    Замовлення {orderNumber} прийнято
                  </h3>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#A19D96]">
                    Піцайоло вже розкатує тісто. Доставимо в район «{orderDistrictName || selectedDistrict.name}» приблизно за {orderEtaMinutes || selectedDistrict.timeMinutes} хвилин.
                  </p>
                  <p className="mt-3 text-xs font-medium text-[#F28B50] tabular-nums">
                    {selectedPayment === 'online'
                      ? `${activeProviderMeta.label}`
                      : PAYMENT_METHOD_LABELS[selectedPayment]}{' '}
                    · {verifiedAmount} ₴
                  </p>
                  {paymentStatusText && (
                    <p className="mt-1.5 text-xs text-[#C9C4BC]">{paymentStatusText}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-8 h-11 rounded-lg bg-[#E85D2A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F] cursor-pointer"
                  >
                    Повернутися на сайт
                  </button>
                </motion.div>
              ) : step === 'awaiting_payment' ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex h-full flex-col items-center justify-center py-8 text-center"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E85D2A]/40 bg-[#E85D2A]/15 text-[#F28B50]">
                    <CreditCard className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#F5F2EE]">
                    Рахунок {orderNumber} створено
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#A19D96]">
                    {activeProviderMeta.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-medium text-[#F28B50] tabular-nums">
                    {verifiedAmount} ₴
                  </p>
                  <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#A19D96]">
                    {paymentStatusText}
                  </p>

                  <div className="mt-7 flex w-full max-w-xs flex-col gap-3">
                    {paymentPageUrl && (
                      <a
                        href={paymentPageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E85D2A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F]"
                      >
                        Оплатити {verifiedAmount} ₴
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                    {checkoutForm && (
                      <form
                        action={checkoutForm.actionUrl}
                        method="POST"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full"
                      >
                        {Object.entries(checkoutForm.fields).map(([key, value]) => (
                          <input key={key} type="hidden" name={key} value={value} />
                        ))}
                        <button
                          type="submit"
                          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#E85D2A] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F] cursor-pointer"
                        >
                          Оплатити {verifiedAmount} ₴
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </form>
                    )}
                    <button
                      type="button"
                      disabled={isCheckingStatus}
                      onClick={handleCheckPaymentStatus}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-5 text-xs font-medium text-[#F5F2EE] transition-colors hover:border-[#E85D2A] hover:text-[#F28B50] disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      Перевірити статус оплати
                    </button>
                  </div>

                  <p className="mt-5 flex items-center gap-1.5 text-[11px] text-[#A19D96]">
                    <Lock className="h-3 w-3 shrink-0 text-[#F28B50]" aria-hidden="true" />
                    Списання відбувається безпосередньо на стороні банку
                  </p>
                </motion.div>
              ) : step === 'awaiting_setup' ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex h-full flex-col justify-center py-6"
                >
                  <div className="rounded-2xl border border-[#E85D2A]/35 bg-[#181210] p-6">
                    <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E85D2A]/40 bg-[#E85D2A]/15 text-[#F28B50]">
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-medium text-[#F5F2EE]">
                      {activeProviderMeta.label} — замовлення {orderNumber} ({verifiedAmount} ₴)
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#C9C4BC]">
                      Інтеграція з {activeProviderMeta.shortLabel} уже готова на сервері, лишилося додати ключі мерчанта для реального списання коштів.
                    </p>
                    <div className="mt-4 rounded-xl border border-white/10 bg-[#0A0A0C] p-3.5 text-xs leading-relaxed text-[#A19D96]">
                      <p className="font-medium text-[#F5F2EE]">Щоб увімкнути реальну оплату:</p>
                      <ol className="mt-2 list-decimal space-y-1 pl-4">
                        {activeProviderMeta.steps.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="h-11 flex-1 rounded-lg border border-white/15 px-4 text-xs font-medium text-[#F5F2EE] transition-colors hover:border-white/30 cursor-pointer"
                    >
                      Змінити банк або оплату
                    </button>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="h-11 rounded-lg bg-[#E85D2A] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#D64F1F] cursor-pointer"
                    >
                      Закрити
                    </button>
                  </div>
                </motion.div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ShoppingBag className="mb-4 h-10 w-10 text-white/20" aria-hidden="true" />
                  <p className="font-display text-xl text-[#F5F2EE]">Кошик поки порожній</p>
                  <p className="mt-2 max-w-xs text-sm text-[#A19D96]">
                    Оберіть улюблену піцу з дров’яної печі або освіжаючий напій із меню.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 h-10 rounded-lg border border-white/15 px-5 text-xs font-medium text-[#F5F2EE] transition-colors hover:border-[#E85D2A] hover:text-[#F28B50] cursor-pointer"
                  >
                    Відкрити меню
                  </button>
                </div>
              ) : step === 'cart' ? (
                <div className="space-y-6">
                  {/* Free delivery & sauce bonus banner */}
                  <div className="rounded-xl border border-white/10 bg-[#14141A] p-4">
                    <p className="text-xs font-medium text-[#F5F2EE]">
                      Безкоштовна доставка по Івано-Франківську
                    </p>
                    <p className="mt-1 text-xs text-[#A19D96]">
                      {BUSINESS_INFO.freeSauceNote}. Акція {BUSINESS_INFO.promo} та {BUSINESS_INFO.pickupDiscount} на самовиніс.
                    </p>
                  </div>

                  {/* Items list */}
                  <ul className="divide-y divide-white/10">
                    {items.map((entry) => (
                      <li key={entry.key} className="flex items-start justify-between gap-4 py-4">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-base font-medium text-[#F5F2EE]">
                            {entry.item.name}
                          </h3>
                          <p className="mt-0.5 text-xs text-[#A19D96] tabular-nums">
                            {entry.item.price40 ? `${entry.size} см` : entry.item.weight30} · {entry.unitPrice} ₴
                          </p>

                          <div className="mt-3 flex items-center gap-3">
                            <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0A0A0C]">
                              <button
                                type="button"
                                aria-label={`Зменшити кількість ${entry.item.name}`}
                                onClick={() => onUpdateQty(entry.key, -1)}
                                className="flex h-8 w-8 items-center justify-center text-[#C9C4BC] hover:text-white cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs font-medium text-[#F5F2EE] tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label={`Збільшити кількість ${entry.item.name}`}
                                onClick={() => onUpdateQty(entry.key, 1)}
                                className="flex h-8 w-8 items-center justify-center text-[#C9C4BC] hover:text-white cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              aria-label={`Видалити ${entry.item.name}`}
                              onClick={() => onRemove(entry.key)}
                              className="p-1.5 text-[#A19D96] transition-colors hover:text-[#F28B50] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <span className="font-display text-lg font-medium text-[#F5F2EE] tabular-nums shrink-0">
                          {entry.unitPrice * entry.quantity} ₴
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <form id="checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-4">
                  <div>
                    <label htmlFor="co-district" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                      Район Івано-Франківська
                    </label>
                    <select
                      id="co-district"
                      value={selectedDistrict.id}
                      onChange={(e) => {
                        const found = DELIVERY_DISTRICTS.find((d) => d.id === e.target.value);
                        if (found) onSelectDistrict(found);
                      }}
                      className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] focus:border-[#E85D2A] focus:outline-none"
                    >
                      {DELIVERY_DISTRICTS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} (~{d.timeMinutes} хв)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="co-address" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                      Вулиця, будинок, квартира
                    </label>
                    <input
                      id="co-address"
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="вул. Січових Стрільців, 18, кв. 12"
                      className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] placeholder:text-white/25 focus:border-[#E85D2A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-name" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                      Ім’я отримувача
                    </label>
                    <input
                      id="co-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Оксана"
                      className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] placeholder:text-white/25 focus:border-[#E85D2A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="co-phone" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                      Телефон
                    </label>
                    <input
                      id="co-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+38 (099) 000-00-00"
                      className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] tabular-nums placeholder:text-white/25 focus:border-[#E85D2A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                      Спосіб оплати
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Спосіб оплати"
                      className="grid grid-cols-3 gap-2"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selectedPayment === 'cash'}
                        onClick={() => {
                          onSelectPayment('cash');
                          setError('');
                        }}
                        className={`h-10 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                          selectedPayment === 'cash'
                            ? 'border-[#E85D2A] bg-[#E85D2A]/15 text-[#F5F2EE]'
                            : 'border-white/10 text-[#A19D96] hover:border-white/25 hover:text-[#F5F2EE]'
                        }`}
                      >
                        Готівка
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selectedPayment === 'card'}
                        onClick={() => {
                          onSelectPayment('card');
                          setError('');
                        }}
                        className={`h-10 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                          selectedPayment === 'card'
                            ? 'border-[#E85D2A] bg-[#E85D2A]/15 text-[#F5F2EE]'
                            : 'border-white/10 text-[#A19D96] hover:border-white/25 hover:text-[#F5F2EE]'
                        }`}
                      >
                        Карта
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selectedPayment === 'online'}
                        onClick={() => {
                          onSelectPayment('online');
                          setError('');
                        }}
                        className={`h-10 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                          selectedPayment === 'online'
                            ? 'border-[#E85D2A] bg-[#E85D2A]/15 text-[#F5F2EE]'
                            : 'border-white/10 text-[#A19D96] hover:border-white/25 hover:text-[#F5F2EE]'
                        }`}
                      >
                        Онлайн
                      </button>
                    </div>

                    {selectedPayment === 'cash' && (
                      <p className="mt-2 text-xs text-[#A19D96]">
                        Оплата готівкою кур’єру або при самовиносі з вул. Галицької, 98.
                      </p>
                    )}
                    {selectedPayment === 'card' && (
                      <p className="mt-2 text-xs text-[#A19D96]">
                        Попередимо кур’єра, щоб мав при собі термінал PayPass.
                      </p>
                    )}

                    <AnimatePresence initial={false}>
                      {selectedPayment === 'online' && (
                        <motion.div
                          key="online-acquiring-info"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 space-y-3 rounded-xl border border-white/10 bg-[#14141A] p-4">
                            <span className="block text-[11px] font-medium text-[#A19D96]">
                              Оберіть банк для оплати
                            </span>

                            <div
                              role="radiogroup"
                              aria-label="Банк для онлайн-оплати"
                              className="grid grid-cols-3 gap-1.5"
                            >
                              {(['monobank', 'liqpay', 'oschadbank'] as OnlineProvider[]).map((id) => {
                                const isActive = selectedProvider === id;
                                return (
                                  <button
                                    key={id}
                                    type="button"
                                    role="radio"
                                    aria-checked={isActive}
                                    onClick={() => {
                                      setSelectedProvider(id);
                                      setError('');
                                    }}
                                    className={`h-9 rounded-lg border px-2 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                                      isActive
                                        ? 'border-[#E85D2A] bg-[#E85D2A] text-white'
                                        : 'border-white/10 bg-[#0A0A0C] text-[#C9C4BC] hover:border-white/25 hover:text-[#F5F2EE]'
                                    }`}
                                  >
                                    {PROVIDER_META[id].shortLabel}
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F2EE]">
                                <CreditCard className="h-3.5 w-3.5 text-[#F28B50]" aria-hidden="true" />
                                {activeProviderMeta.label}
                              </span>
                            </div>

                            <p className="text-[11px] leading-relaxed text-[#A19D96]">
                              {activeProviderMeta.subtitle}. Перехід на захищену сторінку банку — дані картки не зберігаються на сайті.
                            </p>

                            {isSelectedProviderReady === false && (
                              <p className="flex items-start gap-1.5 text-[11px] leading-snug text-[#F28B50]">
                                <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                                Для живих списань додайте {activeProviderMeta.envHint} на сервері.
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#F28B50]">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Footer totals & CTA */}
            {!isTerminalStep && items.length > 0 && (
              <div className="border-t border-white/10 bg-[#0B0B0E] px-6 py-5">
                <div className="mb-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#A19D96]">
                    <span>Підсумок</span>
                    <span className="tabular-nums">{subtotal} ₴</span>
                  </div>
                  <div className="flex justify-between text-[#A19D96]">
                    <span>Доставка</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'Безкоштовно' : `${deliveryFee} ₴`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5 text-base font-medium text-[#F5F2EE]">
                    <span>До сплати</span>
                    <span className="font-display text-xl tabular-nums">{total} ₴</span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setStep('checkout')}
                    className="h-12 w-full rounded-lg bg-[#E85D2A] text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    Перейти до оформлення
                  </motion.button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep('cart')}
                      className="h-12 rounded-lg border border-white/15 px-4 text-xs font-medium text-[#C9C4BC] transition-colors hover:border-white/30 hover:text-white disabled:opacity-50 cursor-pointer"
                    >
                      Назад
                    </button>
                    <motion.button
                      type="submit"
                      form="checkout-form"
                      disabled={isSubmitting}
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#E85D2A] text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F] disabled:opacity-60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                    >
                      {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      {selectedPayment === 'online'
                        ? `Оплатити ${total} ₴ (${activeProviderMeta.shortLabel})`
                        : `Оформити на ${total} ₴`}
                    </motion.button>
                  </div>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
