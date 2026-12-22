import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, Flame, MapPin, Wheat } from 'lucide-react';
import {
  CRAFT_SPECS,
  DELIVERY_DISTRICTS,
  INGREDIENTS_IMAGE,
  OVEN_IMAGE,
  type DeliveryDistrict,
} from '../data/menu';
import { SpotlightCard } from './SpotlightCard';

interface BentoCraftProps {
  selectedDistrict: DeliveryDistrict;
  onSelectDistrict: (district: DeliveryDistrict) => void;
}

export function BentoCraft({ selectedDistrict, onSelectDistrict }: BentoCraftProps) {
  const [activeCraftId, setActiveCraftId] = useState(CRAFT_SPECS[0].id);
  const [ovenImgFailed, setOvenImgFailed] = useState(false);
  const [ingredientsImgFailed, setIngredientsImgFailed] = useState(false);

  const activeCraft = CRAFT_SPECS.find((s) => s.id === activeCraftId) ?? CRAFT_SPECS[0];

  return (
    <section id="craft" className="relative bg-[#0A0A0C] py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="max-w-xl">
            <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
              01. Ремесло та швидкість
            </p>
            <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE] md:text-4xl">
              Неаполітанський підхід без довгого очікування
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#A19D96]">
            Готуємо на вул. Галицькій, 98 та доставляємо гарячу піцу безкоштовно по всьому Івано-Франківську.
          </p>
        </motion.div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1: Wood-fired oven photo (7 cols) */}
          <SpotlightCard delay={0.05} className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[380px]">
              {!ovenImgFailed ? (
                <img
                  src={OVEN_IMAGE}
                  alt="Дров’яна піч із відкритим полум’ям у піцерії Express Pizza"
                  referrerPolicy="no-referrer"
                  onError={() => setOvenImgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#181412]">
                  <Flame className="h-12 w-12 text-[#E85D2A]/50" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/90 via-[#0A0A0C]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-7 md:p-8">
                <p className="mb-1.5 text-xs text-[#F28B50] tabular-nums">
                  1+1=3 · Самовиніс -20%
                </p>
                <h3 className="font-display text-2xl font-medium text-[#F5F2EE] md:text-[1.75rem]">
                  Вигідні умови на кожне замовлення
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#C9C4BC]">
                  Обирайте дві піци та отримуйте третю у подарунок або забирайте замовлення з вул. Галицької, 98 зі знижкою 20%.
                </p>
              </div>
            </div>
          </SpotlightCard>

          {/* Card 2: Interactive craft breakdown (5 cols) */}
          <SpotlightCard delay={0.12} className="lg:col-span-5">
            <div className="flex h-full min-h-[380px] flex-col justify-between p-7 md:p-8">
              <div>
                <div className="mb-6 flex items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#A19D96]">Склад основи</span>
                  {/* Functional segmented switcher */}
                  <div
                    role="tablist"
                    aria-label="Деталі приготування"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0A0A0C] p-1 border border-white/10"
                  >
                    {CRAFT_SPECS.map((spec) => {
                      const active = spec.id === activeCraftId;
                      return (
                        <button
                          key={spec.id}
                          role="tab"
                          type="button"
                          aria-selected={active}
                          onClick={() => setActiveCraftId(spec.id)}
                          className={`relative rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                            active ? 'text-[#F5F2EE]' : 'text-[#A19D96] hover:text-[#F5F2EE]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="craftActiveTab"
                              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                              className="absolute inset-0 rounded-md bg-white/10"
                            />
                          )}
                          <span className="relative z-10">{spec.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCraft.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="font-display text-2xl font-medium leading-snug text-[#F5F2EE]">
                      {activeCraft.title}
                    </h3>
                    <p className="mt-4 text-sm leading-relaxed text-[#A19D96]">
                      {activeCraft.detail}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-8 flex items-end justify-between border-t border-white/10 pt-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCraft.id + '-metric'}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                  >
                    <span className="font-display text-4xl font-medium text-[#F28B50] tabular-nums">
                      {activeCraft.metric}
                    </span>
                    <p className="mt-1 text-xs text-[#A19D96]">{activeCraft.metricLabel}</p>
                  </motion.div>
                </AnimatePresence>
                <span className="text-xs text-[#A19D96]">express-pizza.if.ua</span>
              </div>
            </div>
          </SpotlightCard>

          {/* Card 3: Interactive Express Delivery Estimator (5 cols) */}
          <SpotlightCard delay={0.18} className="lg:col-span-5">
            <div id="delivery" className="flex h-full min-h-[360px] flex-col justify-between p-7 md:p-8 scroll-mt-24">
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#F28B50]">
                    Експрес-доставка · Івано-Франківськ
                  </span>
                  <MapPin className="h-4 w-4 text-[#A19D96]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-medium text-[#F5F2EE]">
                  Оберіть ваш район
                </h3>
                <p className="mt-2 text-xs text-[#A19D96]">
                  Розрахуємо час прибуття кур’єра й автоматично підставимо район у кошик.
                </p>

                {/* Interactive district buttons */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {DELIVERY_DISTRICTS.map((district) => {
                    const isSelected = district.id === selectedDistrict.id;
                    return (
                      <button
                        key={district.id}
                        type="button"
                        onClick={() => onSelectDistrict(district)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                          isSelected
                            ? 'border-[#E85D2A] bg-[#E85D2A]/15 text-[#F5F2EE]'
                            : 'border-white/10 bg-white/[0.03] text-[#A19D96] hover:border-white/25 hover:text-[#F5F2EE]'
                        }`}
                      >
                        {district.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 border-t border-white/10 pt-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedDistrict.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-3"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-center gap-2 text-[#F5F2EE]">
                        <Clock className="h-4 w-4 text-[#E85D2A]" aria-hidden="true" />
                        <span className="font-display text-3xl font-medium tabular-nums">
                          ~{selectedDistrict.timeMinutes} хв
                        </span>
                      </div>
                      <span className="text-xs text-[#A19D96] tabular-nums">
                        {selectedDistrict.distanceKm} · від 1 піци
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-[#A19D96]">
                      {selectedDistrict.note}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <a
                  href="#menu"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#F28B50] transition-colors hover:text-[#F5F2EE]"
                >
                  Перейти до вибору піци
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </SpotlightCard>

          {/* Card 4: Ingredients flatlay photo (7 cols) */}
          <SpotlightCard delay={0.24} className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[360px]">
              {!ingredientsImgFailed ? (
                <img
                  src={INGREDIENTS_IMAGE}
                  alt="Італійські інгредієнти: томати Сан-Марцано, свіжа бурата, прошуто та базилік"
                  referrerPolicy="no-referrer"
                  onError={() => setIngredientsImgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#181412]">
                  <Wheat className="h-12 w-12 text-[#E85D2A]/50" />
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C]/90 via-[#0A0A0C]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-7 md:p-8">
                <p className="mb-1.5 text-xs text-[#F28B50]">
                  Томати пелаті · Бешамель · Моцарела
                </p>
                <h3 className="font-display text-2xl font-medium text-[#F5F2EE] md:text-[1.75rem]">
                  Соус у подарунок до кожної піци
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#C9C4BC]">
                  Обирайте безкоштовний часниковий або медовий соус до будь-якої піци на тонкому чи пухкому коржі.
                </p>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
