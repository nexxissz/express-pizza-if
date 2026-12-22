import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, Flame } from 'lucide-react';
import { HERO_IMAGE } from '../data/menu';

const HERO_METRICS = [
  { value: '29 хв', label: 'Швидка доставка по Пасічній' },
  { value: 'до 59 хв', label: 'Безкоштовна доставка по місту' },
  { value: '1+1=3', label: 'Третя піца в подарунок' },
  { value: '11:00–21:30', label: 'Щодня без вихідних' },
];

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0A0A0C] pt-24 pb-10 md:pt-28"
    >
      {/* Background image with measured contrast scrim */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {!imgFailed ? (
          <motion.img
            src={HERO_IMAGE}
            alt="Гаряча піца Express Pizza в Івано-Франківську"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            initial={{ scale: 1.06, opacity: 0.75 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: EASE }}
            className="h-full w-full object-cover object-[center_45%]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#171210] via-[#0A0A0C] to-[#111115]">
            <Flame className="h-16 w-16 text-[#E85D2A]/40" />
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C]/92 via-[#0A0A0C]/68 to-[#0A0A0C]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-transparent to-[#0A0A0C]/65"
        />
        <div aria-hidden="true" className="hero-ambient absolute inset-0" />
      </div>

      {/* Main focal content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-12 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium tracking-wide text-[#D6D2CC]"
        >
          <span>Івано-Франківськ</span>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span>вул. Галицька, 98 (Пасічна)</span>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span>Самовиніс -20%</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
          className="font-display max-w-3xl text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[1.06] font-medium tracking-tight text-[#F5F2EE]"
        >
          Реміснича піца з характером{' '}
          <span className="italic text-[#F28B50]">живого вогню</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.16, ease: EASE }}
          className="mt-6 max-w-xl text-base leading-relaxed text-[#C9C4BC] md:text-lg"
        >
          Тонкий або пухкий корж 30 та 40 см на томатах пелаті чи соусі Бешамель. Безкоштовна доставка по Івано-Франківську та фірмовий соус у подарунок до кожної піци.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.24, ease: EASE }}
          className="mt-9 flex flex-wrap items-center gap-5"
        >
          <motion.a
            href="#menu"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#E85D2A] px-7 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#D64F1F] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            Дивитися меню
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </motion.a>

          <a
            href="#craft"
            className="group relative py-2 text-sm font-medium text-[#E5E0D8] transition-colors hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A] rounded-sm"
          >
            Як ми печемо
            <span
              aria-hidden="true"
              className="block h-px w-full origin-left bg-white/30 transition-all duration-300 group-hover:bg-[#E85D2A]"
            />
          </a>
        </motion.div>
      </div>

      {/* Clean full-width 4-column metric strip separated by fine hairlines */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.34, ease: EASE }}
        className="relative z-10 mx-auto w-full max-w-6xl px-6 md:px-8"
      >
        <div className="grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-6 md:grid-cols-4">
          {HERO_METRICS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1">
              <span className="font-display text-2xl font-medium text-[#F5F2EE] tabular-nums md:text-[1.75rem]">
                {item.value}
              </span>
              <span className="text-xs text-[#A19D96]">{item.label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
