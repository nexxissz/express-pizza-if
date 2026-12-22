import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, Clock, MapPin, Phone } from 'lucide-react';
import { BUSINESS_INFO, SOCIAL_LINKS } from '../data/menu';
import { SocialIcon } from './SocialIcon';
import { SpotlightCard } from './SpotlightCard';

export function ContactSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [guests, setGuests] = useState('2');
  const [time, setTime] = useState('19:30');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[^\d+]/g, '');
    if (name.trim().length < 2) {
      setError('Будь ласка, вкажіть ваше ім’я.');
      return;
    }
    if (cleanedPhone.length < 9) {
      setError('Введіть коректний номер телефону.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  return (
    <section id="contacts" className="bg-[#0A0A0C] py-20 md:py-28 border-t border-white/5 scroll-mt-16">
      <div className="mx-auto max-w-6xl px-6 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mb-12 max-w-xl"
        >
          <p className="mb-2 text-xs font-medium tracking-wide text-[#F28B50]">
            05. Зал і бронювання
          </p>
          <h2 className="font-display text-3xl font-medium tracking-tight text-[#F5F2EE] md:text-4xl">
            Завітайте на піцу просто з печі
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Location details */}
          <SpotlightCard delay={0.05} className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between p-7 md:p-8">
              <div className="space-y-6">
                <div>
                  <div className="mb-1.5 flex items-center gap-2 text-xs text-[#A19D96]">
                    <MapPin className="h-3.5 w-3.5 text-[#E85D2A]" aria-hidden="true" />
                    Адреса піцерії
                  </div>
                  <p className="font-display text-xl font-medium text-[#F5F2EE]">
                    {BUSINESS_INFO.address}
                  </p>
                  <p className="mt-1 text-sm text-[#A19D96]">
                    {BUSINESS_INFO.city} · {BUSINESS_INFO.district}
                  </p>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <div className="mb-1.5 flex items-center gap-2 text-xs text-[#A19D96]">
                    <Clock className="h-3.5 w-3.5 text-[#E85D2A]" aria-hidden="true" />
                    Режим роботи
                  </div>
                  <p className="text-base font-medium text-[#F5F2EE] tabular-nums">
                    {BUSINESS_INFO.hours}
                  </p>
                  <p className="mt-1 text-sm text-[#A19D96]">
                    Можливе замовлення на конкретний час або на наступний день
                  </p>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <div className="mb-1.5 flex items-center gap-2 text-xs text-[#A19D96]">
                    <Phone className="h-3.5 w-3.5 text-[#E85D2A]" aria-hidden="true" />
                    Телефони для замовлення
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <a
                      href={BUSINESS_INFO.phonePrimaryHref}
                      className="font-display text-xl font-medium text-[#F5F2EE] tabular-nums transition-colors hover:text-[#F28B50]"
                    >
                      {BUSINESS_INFO.phonePrimary}
                    </a>
                    <a
                      href={BUSINESS_INFO.phoneSecondaryHref}
                      className="font-display text-xl font-medium text-[#F5F2EE] tabular-nums transition-colors hover:text-[#F28B50]"
                    >
                      {BUSINESS_INFO.phoneSecondary}
                    </a>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <p className="mb-3 text-xs text-[#A19D96]">Ми у соцмережах</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {SOCIAL_LINKS.map((social) => (
                      <a
                        key={social.id}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 text-xs font-medium text-[#F5F2EE] transition-colors hover:border-[#E85D2A] hover:text-[#F28B50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
                      >
                        <SocialIcon id={social.id} className="h-4 w-4" />
                        <span>{social.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-8 border-t border-white/10 pt-5 text-xs leading-relaxed text-[#A19D96]">
                Самовивіз із {BUSINESS_INFO.address} — знижка {BUSINESS_INFO.pickupDiscount}. Постійна акція {BUSINESS_INFO.promo} (третя піца в подарунок).
              </p>
            </div>
          </SpotlightCard>

          {/* Table Reservation Form */}
          <SpotlightCard delay={0.12} className="lg:col-span-7">
            <div className="flex h-full flex-col justify-center p-7 md:p-8">
              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-6 text-center sm:text-left"
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E85D2A]/15 text-[#F28B50]">
                    <Check className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-medium text-[#F5F2EE]">
                    Столик заброньовано
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-[#A19D96]">
                    {name}, чекаємо на вас о {time} (гостей: {guests}). Ми надішлемо підтвердження на номер {phone}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setPhone('');
                    }}
                    className="mt-6 text-xs font-medium text-[#F28B50] hover:text-[#F5F2EE] transition-colors cursor-pointer"
                  >
                    Створити інше бронювання
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="font-display text-2xl font-medium text-[#F5F2EE]">
                      Забронювати столик
                    </h3>
                    <p className="mt-1.5 text-sm text-[#A19D96]">
                      Підготуємо місце біля відкритої печі або в тихому залі для компанії.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="res-name" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                        Ваше ім’я
                      </label>
                      <input
                        id="res-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Наприклад, Тарас"
                        className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] placeholder:text-white/25 transition-colors focus:border-[#E85D2A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="res-phone" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                        Телефон
                      </label>
                      <input
                        id="res-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+38 (099) 000-00-00"
                        className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] tabular-nums placeholder:text-white/25 transition-colors focus:border-[#E85D2A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="res-guests" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                        Кількість гостей
                      </label>
                      <select
                        id="res-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] tabular-nums transition-colors focus:border-[#E85D2A] focus:outline-none"
                      >
                        <option value="1">1 гість</option>
                        <option value="2">2 гості</option>
                        <option value="4">3–4 гості</option>
                        <option value="6">5–6 гостей</option>
                        <option value="8">Компанія від 7 гостей</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="res-time" className="mb-1.5 block text-xs font-medium text-[#C9C4BC]">
                        Бажаний час
                      </label>
                      <select
                        id="res-time"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                        className="h-11 w-full rounded-lg border border-white/10 bg-[#0A0A0C] px-3.5 text-sm text-[#F5F2EE] tabular-nums transition-colors focus:border-[#E85D2A] focus:outline-none"
                      >
                        <option value="13:00">13:00</option>
                        <option value="15:30">15:30</option>
                        <option value="18:00">18:00</option>
                        <option value="19:30">19:30</option>
                        <option value="20:30">20:30</option>
                      </select>
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-[#F28B50]">
                      {error}
                    </p>
                  )}

                  <div className="pt-1">
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.97 }}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-[#E85D2A] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#D64F1F] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                    >
                      Підтвердити бронювання
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
