import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, Plus, UtensilsCrossed, X } from 'lucide-react';
import {
  BUSINESS_INFO,
  DRINK_CATEGORIES,
  DRINK_ITEMS,
  PIZZA_CATEGORIES,
  PIZZA_ITEMS,
  SAUCE_ITEMS,
  type DrinkFilter,
  type MenuItem,
  type PizzaFilter,
  type PizzaSize,
} from '../data/menu';
import { SpotlightCard } from './SpotlightCard';

interface MenuSectionProps {
  onAddToCart: (item: MenuItem, size: PizzaSize) => void;
}

function ItemPhoto({
  item,
  failed,
  onError,
  aspectClass = 'aspect-[4/3]',
  fit = 'auto',
}: {
  item: MenuItem;
  failed: boolean;
  onError: () => void;
  aspectClass?: string;
  fit?: 'auto' | 'contain';
}) {
  // Exact centered CSS background crop for multi-bowl sauce board
  if (item.imageCropPos && !failed) {
    return (
      <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#14141A]`}>
        <div
          role="img"
          aria-label={item.name}
          className="h-full w-full bg-no-repeat transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/img:scale-[1.06]"
          style={{
            backgroundImage: `url(${item.image})`,
            backgroundPosition: item.imageCropPos,
            backgroundSize: item.imageCropSize ?? '420% auto',
          }}
        />
      </div>
    );
  }

  // Seamless dark-studio product shot for drinks & single sauce bowls
  if (item.kind === 'drink' || item.kind === 'sauce') {
    const isModalContain = fit === 'contain';
    return (
      <div
        className={`relative ${aspectClass} w-full overflow-hidden ${
          isModalContain ? 'bg-[#16171B] flex items-center justify-center' : 'bg-[#16171B]'
        }`}
      >
        {!failed ? (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={onError}
            className={`h-full w-full ${
              isModalContain ? 'object-contain' : 'object-cover'
            } transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/img:scale-[1.05]`}
            style={{
              filter: item.imageFilter,
              transform:
                !isModalContain && item.imageDisplayScale
                  ? `scale(${item.imageDisplayScale})`
                  : undefined,
            }}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <UtensilsCrossed className="h-9 w-9 text-[#E85D2A]/40" />
          </div>
        )}
      </div>
    );
  }

  // Rich full-bleed food photography for pizzas
  return (
    <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#17171D]`}>
      {!failed ? (
        <img
          src={item.image}
          alt={item.name}
          referrerPolicy="no-referrer"
          onError={onError}
          className="h-full w-full object-cover transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/img:scale-[1.05]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1B1715] to-[#0E0E11]">
          <UtensilsCrossed className="h-9 w-9 text-[#E85D2A]/40" />
        </div>
      )}
    </div>
  );
}

export function MenuSection({ onAddToCart }: MenuSectionProps) {
  const [activePizzaFilter, setActivePizzaFilter] = useState<PizzaFilter>('all');
  const [activeDrinkFilter, setActiveDrinkFilter] = useState<DrinkFilter>('all');
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredPizzas =
    activePizzaFilter === 'all'
      ? PIZZA_ITEMS
      : PIZZA_ITEMS.filter((item) => item.pizzaTags?.includes(activePizzaFilter));

  const filteredDrinks =
    activeDrinkFilter === 'all'
      ? DRINK_ITEMS
      : DRINK_ITEMS.filter((item) => item.drinkCategory === activeDrinkFilter);

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="menu"
      className="relative bg-[#0A0A0C] py-20 md:py-28 border-t border-white/5 scroll-mt-16"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-8 space-y-24">
        {/* PIZZA SECTION — with clear Склад list on every card */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div>
              <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
                02. Піца
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE] md:text-4xl">
                Печемо під кожне замовлення
              </h2>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div
                role="tablist"
                aria-label="Категорії піци"
                className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#111115] p-1"
              >
                {PIZZA_CATEGORIES.map((category) => {
                  const isActive = category.id === activePizzaFilter;
                  return (
                    <button
                      key={category.id}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setActivePizzaFilter(category.id)}
                      className={`relative rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                        isActive ? 'text-[#F5F2EE]' : 'text-[#A19D96] hover:text-[#F5F2EE]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="pizzaCategoryTab"
                          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute inset-0 rounded-lg bg-[#E85D2A]"
                        />
                      )}
                      <span className="relative z-10">{category.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-[#A19D96] whitespace-nowrap shrink-0 tabular-nums">
                Ціна за 30 см · 40 см за запитом
              </span>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activePizzaFilter}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredPizzas.map((item, idx) => (
                <SpotlightCard
                  key={item.id}
                  delay={Math.min(idx * 0.04, 0.28)}
                  className="flex flex-col"
                >
                  <div className="flex h-full flex-col">
                    <button
                      type="button"
                      onClick={() => setDetailItem(item)}
                      className="group/img w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                    >
                      <ItemPhoto
                        item={item}
                        failed={Boolean(failedImages[item.id])}
                        onError={() => handleImageError(item.id)}
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A19D96]">
                          <span>{item.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{item.weight30}</span>
                          {item.spiceLevel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-[#F28B50]">
                                <Flame className="h-3 w-3" aria-hidden="true" />
                                {item.spiceLevel}
                              </span>
                            </>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setDetailItem(item)}
                          className="text-left cursor-pointer focus-visible:outline-none focus-visible:underline"
                        >
                          <h3 className="font-display text-xl font-medium text-[#F5F2EE] transition-colors group-hover:text-white">
                            {item.name}
                          </h3>
                        </button>

                        {/* Explicit Pizza Ingredients Breakdown */}
                        {item.ingredients && item.ingredients.length > 0 && (
                          <div className="mt-3">
                            <span className="text-[11px] font-medium tracking-wide text-[#F28B50]">
                              Склад:{' '}
                            </span>
                            <span className="text-xs leading-relaxed text-[#C9C4BC]">
                              {item.ingredients.join(' · ')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
                        <span className="font-display text-2xl font-medium text-[#F5F2EE] tabular-nums">
                          {item.price30} ₴
                        </span>

                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onAddToCart(item, '30')}
                          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-4 text-xs font-semibold text-[#F5F2EE] transition-colors duration-200 hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          У кошик
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* DRINKS SECTION — clean centered studio bottles matching user screenshots */}
        <div id="drinks" className="scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div>
              <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
                До піци
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE]">
                Напої
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Категорії напоїв"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#111115] p-1"
            >
              {DRINK_CATEGORIES.map((category) => {
                const isActive = category.id === activeDrinkFilter;
                return (
                  <button
                    key={category.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveDrinkFilter(category.id)}
                    className={`relative rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] ${
                      isActive ? 'text-[#F5F2EE]' : 'text-[#A19D96] hover:text-[#F5F2EE]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="drinkCategoryTab"
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 rounded-lg bg-[#E85D2A]"
                      />
                    )}
                    <span className="relative z-10">{category.label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeDrinkFilter}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {filteredDrinks.map((drink, idx) => (
                <SpotlightCard
                  key={drink.id}
                  delay={Math.min(idx * 0.03, 0.2)}
                  className="flex flex-col"
                >
                  <div className="flex h-full flex-col">
                    <button
                      type="button"
                      onClick={() => setDetailItem(drink)}
                      className="group/img w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                    >
                      <ItemPhoto
                        item={drink}
                        failed={Boolean(failedImages[drink.id])}
                        onError={() => handleImageError(drink.id)}
                        aspectClass="aspect-square"
                      />
                    </button>

                    <div className="flex flex-1 flex-col justify-between p-5 border-t border-white/5">
                      <div>
                        <div className="mb-1.5 flex items-center gap-2 text-xs text-[#A19D96]">
                          <span>{drink.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{drink.weight30}</span>
                        </div>
                        <h3 className="font-display text-lg font-medium text-[#F5F2EE] transition-colors group-hover:text-white">
                          {drink.name}
                        </h3>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                        <span className="font-display text-xl font-medium text-[#F5F2EE] tabular-nums">
                          {drink.price30} ₴
                        </span>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.94 }}
                          onClick={() => onAddToCart(drink, '30')}
                          aria-label={`Додати ${drink.name} до кошика`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 text-xs font-medium text-[#F5F2EE] transition-colors duration-200 hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          У кошик
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* SAUCES SECTION — clean centered studio sauce bowls matching user screenshot */}
        <div id="sauces" className="scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end"
          >
            <div>
              <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
                Фірмові додатки
              </p>
              <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE]">
                Соуси
              </h2>
            </div>
            <p className="text-xs text-[#A19D96]">{BUSINESS_INFO.freeSauceNote}</p>
          </motion.div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SAUCE_ITEMS.map((sauce, idx) => (
              <SpotlightCard key={sauce.id} delay={idx * 0.04} className="flex flex-col">
                <div className="flex h-full flex-col">
                  <button
                    type="button"
                    onClick={() => setDetailItem(sauce)}
                    className="group/img w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                  >
                    <ItemPhoto
                      item={sauce}
                      failed={Boolean(failedImages[sauce.id])}
                      onError={() => handleImageError(sauce.id)}
                      aspectClass="aspect-[4/3]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between border-t border-white/5 p-5">
                    <div>
                      <h3 className="font-display text-lg font-medium text-[#F5F2EE]">
                        {sauce.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A19D96]">
                        {sauce.subtitle}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-3.5">
                      <span className="font-display text-xl font-medium text-[#F5F2EE] tabular-nums">
                        {sauce.price30} ₴
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => onAddToCart(sauce, '30')}
                        aria-label={`Додати ${sauce.name} до кошика`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.03] px-3.5 text-xs font-medium text-[#F5F2EE] transition-colors hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        У кошик
                      </motion.button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </div>

      {/* Dish detail modal with structured Склад list */}
      <AnimatePresence>
        {detailItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDetailItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="detail-modal-title"
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-[#111115] shadow-2xl"
            >
              <button
                type="button"
                aria-label="Закрити опис"
                onClick={() => setDetailItem(null)}
                className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0A0A0C]/80 text-[#F5F2EE] transition-colors hover:border-white/30 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
              >
                <X className="h-4 w-4" />
              </button>

              <ItemPhoto
                item={detailItem}
                failed={Boolean(failedImages[detailItem.id])}
                onError={() => handleImageError(detailItem.id)}
                aspectClass="aspect-[16/10]"
                fit={detailItem.kind === 'drink' ? 'contain' : 'auto'}
              />

              <div className="p-7">
                <div className="mb-2 flex items-center gap-2 text-xs text-[#A19D96]">
                  <span>{detailItem.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{detailItem.weight30}</span>
                  {detailItem.spiceLevel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#F28B50]">{detailItem.spiceLevel}</span>
                    </>
                  )}
                </div>

                <h3 id="detail-modal-title" className="font-display text-2xl font-medium text-[#F5F2EE]">
                  {detailItem.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#C9C4BC]">
                  {detailItem.description}
                </p>

                {detailItem.ingredients && detailItem.ingredients.length > 0 && (
                  <div className="mt-5 border-t border-white/10 pt-4">
                    <p className="mb-2 text-xs font-medium text-[#F28B50]">Склад піци</p>
                    <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#D6D2CC]">
                      {detailItem.ingredients.map((ing) => (
                        <li key={ing} className="flex items-center gap-2">
                          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#E85D2A]" />
                          {ing}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-7 flex items-center justify-between gap-4 border-t border-white/10 pt-5">
                  <span className="font-display text-3xl font-medium text-[#F5F2EE] tabular-nums">
                    {detailItem.price30} ₴
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      onAddToCart(detailItem, '30');
                      setDetailItem(null);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#E85D2A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Додати в кошик
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
