import { BUSINESS_INFO, SOCIAL_LINKS } from '../data/menu';
import { SocialIcon } from './SocialIcon';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#08080A] py-12">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-6 md:flex-row md:items-center md:px-8">
        <div>
          <a
            href="#top"
            className="font-display text-xl font-semibold tracking-tight text-[#F5F2EE]"
          >
            {BUSINESS_INFO.brand}
          </a>
          <p className="mt-1.5 text-xs text-[#A19D96]">
            {BUSINESS_INFO.address} ({BUSINESS_INFO.district}), {BUSINESS_INFO.city} · {BUSINESS_INFO.hoursShort}
          </p>
        </div>

        <nav aria-label="Навігація у футері" className="flex flex-wrap items-center gap-6 text-xs text-[#A19D96]">
          <a href="#menu" className="transition-colors hover:text-[#F5F2EE]">
            Піца
          </a>
          <a href="#drinks" className="transition-colors hover:text-[#F5F2EE]">
            Напої
          </a>
          <a href="#sauces" className="transition-colors hover:text-[#F5F2EE]">
            Соуси
          </a>
          <a href="#delivery-payment" className="transition-colors hover:text-[#F5F2EE]">
            Доставка
          </a>
          <a href="#contacts" className="transition-colors hover:text-[#F5F2EE]">
            Контакти
          </a>
          <a href={BUSINESS_INFO.phonePrimaryHref} className="tabular-nums transition-colors hover:text-[#F5F2EE]">
            {BUSINESS_INFO.phonePrimary}
          </a>
          <a href={BUSINESS_INFO.phoneSecondaryHref} className="tabular-nums transition-colors hover:text-[#F5F2EE]">
            {BUSINESS_INFO.phoneSecondary}
          </a>
        </nav>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#C9C4BC] transition-colors hover:border-[#E85D2A] hover:text-[#F28B50] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85D2A]"
              >
                <SocialIcon id={social.id} className="h-4 w-4" />
              </a>
            ))}
          </div>
          <p className="text-xs text-[#7C7872]">
            © 2026 {BUSINESS_INFO.brand}. Усі права захищено.
          </p>
        </div>
      </div>
    </footer>
  );
}
