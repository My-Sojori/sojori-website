'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { LANGUES_CLAIRES } from '@/lib/site/langues';

/** Les langues du site (français, anglais) en vrais liens : un robot les suit, un lecteur d'écran les annonce. */
export function LangSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('refonte.nav');
  return (
    <div className="sj2-lang" role="group" aria-label={t('lang')}>
      {LANGUES_CLAIRES.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l as 'fr'}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? 'true' : undefined}
          prefetch={false}
        >
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
