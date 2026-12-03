import { useTranslations } from 'next-intl';
import { EnTete } from '@/components/site/EnTete';
import { PiedDePage } from '@/components/site/PiedDePage';
import './refonte.css';

/**
 * Coque des pages de la refonte d'octobre (guides, à propos, client, offre) : en-tête et pied de page clairs du site,
 * contenu sous .sj2 (ses variables sont passées en clair, décembre 2026).
 */
export function Shell({ children }: { children: React.ReactNode }) {
  const t = useTranslations('site.nav');
  return (
    <div className="sj3">
      <a className="skip" href="#contenu">{t('skip')}</a>
      <EnTete />
      <main id="contenu" className="sj2 sj2--contenu">{children}</main>
      <PiedDePage />
    </div>
  );
}
