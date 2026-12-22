import { motion } from 'framer-motion';
import { Banknote, Check, Clock, CreditCard, MonitorSmartphone, Truck, Zap } from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

export type PaymentMethod = 'cash' | 'card' | 'online';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Готівка',
  card: 'Карта (термінал PayPass)',
  online: 'Онлайн',
};

const DELIVERY_TERMS = [
  {
    id: 'free',
    icon: Truck,
    metric: 'Безкоштовно',
    title: 'Доставка по Івано-Франківську — безкоштовна.',
    note: 'Доставка по околицях — 40–140 грн.',
  },
  {
    id: 'city',
    icon: Clock,
    metric: '< 59 хв',
    title: 'Доставку по місту здійснюємо впродовж 59 хв.',
    note: 'Навіть при замовленні однієї піци.',
  },
  {
    id: 'pasichna',
    icon: Zap,
    metric: '< 29 хв',
    title: 'м-р Пасічна: доставка замовлення упродовж 29 хв.',
    note: 'Поруч із нашою піцерією на вул. Галицькій, 98.',
  },
];

const PAYMENT_METHODS: {
  id: PaymentMethod;
  icon: typeof Banknote;
  title: string;
  description: string;
}[] = [
  {
    id: 'cash',
    icon: Banknote,
    title: 'Готівка',
    description: 'Без проблем оплачуй готівкою при самовиносі чи доставці.',
  },
  {
    id: 'card',
    icon: CreditCard,
    title: 'Карта',
    description:
      'Здійснюй платіж карткою чи через PayPass, однак не забудь попередити менеджера, щоб кур’єр мав при собі термінал.',
  },
  {
    id: 'online',
    icon: MonitorSmartphone,
    title: 'Онлайн',
    description:
      'Оплачуй замовлення одразу на сайті через Monobank, ПриватБанк (LiqPay) або Ощадбанк.',
  },
];

interface DeliveryPaymentSectionProps {
  selectedPayment: PaymentMethod;
  onSelectPayment: (method: PaymentMethod) => void;
}

export function DeliveryPaymentSection({
  selectedPayment,
  onSelectPayment,
}: DeliveryPaymentSectionProps) {
  return (
    <section
      id="delivery-payment"
      className="relative bg-[#0A0A0C] py-20 md:py-28 border-t border-white/5 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8 space-y-16">
        {/* Доставка */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 max-w-xl"
          >
            <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
              03. Доставка
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE] md:text-4xl">
              Швидко та безкоштовно по місту
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {DELIVERY_TERMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <SpotlightCard key={item.id} delay={idx * 0.06} className="h-full">
                  <div className="flex h-full flex-col justify-between p-7">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-display text-3xl font-medium text-[#F28B50] tabular-nums">
                        {item.metric}
                      </span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#F5F2EE]">
                        <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="mt-8">
                      <p className="text-base font-medium leading-snug text-[#F5F2EE]">
                        {item.title}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#A19D96]">
                        {item.note}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>

        {/* Способи оплати */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
          >
            <div>
              <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
                04. Оплата
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE] md:text-4xl">
                Способи оплати
              </h2>
            </div>
            <p className="text-xs text-[#A19D96]">
              Оберіть зручний варіант — він одразу підставиться у кошик
            </p>
          </motion.div>

          <div
            role="radiogroup"
            aria-label="Способи оплати"
            className="grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            {PAYMENT_METHODS.map((method, idx) => {
              const Icon = method.icon;
              const isSelected = selectedPayment === method.id;
              return (
                <SpotlightCard
                  key={method.id}
                  delay={idx * 0.06}
                  className={`h-full ${
                    isSelected
                      ? '!border-[#E85D2A] !bg-[#181210]'
                      : 'hover:!border-white/25'
                  }`}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectPayment(method.id)}
                    className="flex h-full w-full flex-col justify-between p-7 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E85D2A]"
                  >
                    <div className="flex w-full items-center justify-between gap-3">
                      <span
                        className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors ${
                          isSelected
                            ? 'border-[#E85D2A]/50 bg-[#E85D2A]/15 text-[#F28B50]'
                            : 'border-white/10 bg-white/[0.03] text-[#F28B50]'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                          isSelected ? 'text-[#F28B50]' : 'text-[#A19D96]/70'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Обрано
                          </>
                        ) : (
                          'Обрати'
                        )}
                      </span>
                    </div>

                    <div className="mt-7">
                      <h3 className="font-display text-2xl font-medium text-[#F5F2EE]">
                        {method.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#A19D96]">
                        {method.description}
                      </p>
                    </div>
                  </button>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
