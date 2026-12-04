import { BoutonCookies } from '@/components/Consentement';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { SojoriMark } from '@/components/Logo';
import { Langues } from './Langues';

const LINKEDIN = 'https://www.linkedin.com/company/108488739';
const INSTAGRAM = 'https://instagram.com/sojoriapp';
const EMAIL = 'commercial@sojori.com';

/** Pied de page clair de tout le site (synchrone : pages serveur et composants client) : mêmes liens que celui de la version nuit (référencement), textes de `refonte.footer`. */
export function PiedDePage() {
  const s = useTranslations('site');
  const t = useTranslations('refonte.footer');
  const p = useTranslations('refonte.pages.common.links');
  return (
    <footer className="site-f">
      <div className="wrap">
        <div className="f-grid">
          <div className="f-brand">
            <span className="logo" style={{ fontSize: '1.4rem' }}>
              <SojoriMark size={28} />
              <span>sojori</span>
            </span>
            <p>{s('footer.tagline')}</p>
          </div>
          <nav className="f-col" aria-labelledby="f-solutions">
            <h2 id="f-solutions">{s('nav.solutions')}</h2>
            <ul>
              <li><Link href="/plateforme" prefetch={false}>{s('nav.solTout.titre')}</Link></li>
              <li><Link href="/etablissements" prefetch={false}>{s('nav.who')}</Link></li>
              <li><Link href="/check-in-whatsapp" prefetch={false}>{p('checkin')}</Link></li>
              <li><Link href="/offre" prefetch={false}>{t('offer')}</Link></li>
            </ul>
          </nav>
          <nav className="f-col" aria-labelledby="f-guides">
            <h2 id="f-guides">{t('guides')}</h2>
            <ul>
              <li><Link href="/pms-maroc" prefetch={false}>{p('pmsMaroc')}</Link></li>
              <li><Link href="/comparatif-pms-maroc" prefetch={false}>{t('compare')}</Link></li>
              <li><Link href="/fiche-de-police-maroc" prefetch={false}>{p('fichePolice')}</Link></li>
              <li><Link href="/facture-electronique-maroc" prefetch={false}>{p('factureElectronique')}</Link></li>
            </ul>
          </nav>
          <nav className="f-col" aria-labelledby="f-sojori">
            <h2 id="f-sojori">{t('company')}</h2>
            <ul>
              <li><Link href="/about" prefetch={false}>{t('about')}</Link></li>
              <li><Link href="/clients/nommos-beach-resort" prefetch={false}>{s('nav.clients')}</Link></li>
              <li><Link href="/mcp" prefetch={false}>{t('mcpDev')}</Link></li>
            </ul>
          </nav>
          <div className="f-col">
            <h2>{t('contact')}</h2>
            <ul>
              <li><a href={`mailto:${EMAIL}`}><bdi dir="ltr">{EMAIL}</bdi></a></li>
              <li><Link href="/demo" prefetch={false}>{s('nav.demo')}</Link></li>
              <li><a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn<span className="sr"> {t('newTab')}</span></a></li>
              <li><a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram<span className="sr"> {t('newTab')}</span></a></li>
            </ul>
          </div>
        </div>
        <div className="f-bas">
          <span>{t('copyright')}</span>
          <Langues />
          <span>
            <Link href="/terms" prefetch={false}>{t('terms')}</Link>
            {' · '}
            <Link href="/privacy" prefetch={false}>{t('privacy')}</Link>
            {' · '}
            <BoutonCookies />
          </span>
        </div>
      </div>
    </footer>
  );
}
