import { getTranslations } from 'next-intl/server';
import { EnTete } from './EnTete';
import { PiedDePage } from './PiedDePage';
import './site.css';

/** Coque des pages claires : lien d'évitement, en-tête, contenu, pied de page. Tout ce qui est dedans est sous .sj3. */
export async function Coque({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('site.nav');
  return (
    <div className="sj3">
      <a className="skip" href="#contenu">{t('skip')}</a>
      <EnTete />
      <main id="contenu">{children}</main>
      <PiedDePage />
    </div>
  );
}
