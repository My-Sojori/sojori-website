'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { LANGUES_CLAIRES } from '@/lib/site/langues';

/** Choix de langue des pages claires : seulement les langues traduites (FR, EN), en vrais liens. */
export function Langues() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('refonte.nav');
  return (
    <div className="sj2-lang" role="group" aria-label={t('lang')}>
      {LANGUES_CLAIRES.map((l) => (
        <Link key={l} href={pathname} locale={l as 'fr'} hrefLang={l} lang={l} aria-current={l === locale ? 'true' : undefined} prefetch={false}>
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
