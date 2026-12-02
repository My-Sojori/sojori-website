import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { Shell } from '../Shell';
import { JsonLd } from '../JsonLd';
import { SITE_URL } from '@/lib/siteUrl';

const EMAIL = 'commercial@sojori.com';
const CHEMIN = '/clients/nommos-beach-resort';
const NOM_CLIENT = 'Nommos Beach Resort';

type Carte = { tag: string; title: string; text: string };
type Repere = { label: string; value: string };

/**
 * Page « client » : Nommos Beach Resort (Marrakech) est client de Sojori, qui opère pour lui la gestion de l'hôtel et
 * la conciergerie WhatsApp de ses voyageurs, y compris sur son numéro WhatsApp officiel. Elle rend la relation
 * évidente pour l'examen du nom d'affichage WhatsApp chez Meta (compte Sojori, nom affiché « Nommos Beach Resort »).
 * Texte seul : aucun logo du client, aucun chiffre, aucun prix.
 */
export async function ClientNommosPage({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'refonte.clientNommos' });
  const f = await getTranslations({ locale, namespace: 'refonte.footer' });
  const cartes = t.raw('services.cards') as Carte[];
  const reperes = t.raw('facts.items') as Repere[];
  const url = `${SITE_URL}/${locale}${CHEMIN}`;

  return (
    <Shell>
      <article>
        <section className="sj2-hero sj2-hero--seo" aria-labelledby="sj2-client-h1">
          <div className="sj2-wrap sj2-seo__tete">
            <span className="sj2-eyebrow">{t('hero.kicker')}</span>
            <h1 id="sj2-client-h1" className="sj2-h1 sj2-h1--seo">{t('hero.title')}</h1>
            <p className="sj2-lead sj2-about__chapeau">{t('hero.lead')}</p>
          </div>
        </section>

        <section className="sj2-section sj2-wrap" aria-labelledby="sj2-client-services">
          <div className="sj2-head">
            <span className="sj2-eyebrow">{t('services.eyebrow')}</span>
            <h2 id="sj2-client-services" className="sj2-h2">{t('services.title')}</h2>
            <p className="sj2-lead">{t('services.text')}</p>
          </div>
          <div className="sj2-trois">
            {cartes.map((c) => (
              <div key={c.tag} className="sj2-card">
                <span className="sj2-eyebrow sj2-eyebrow--sm">{c.tag}</span>
                <h3 className="sj2-h3 sj2-about__carte-titre">{c.title}</h3>
                <p className="sj2-agent__resume">{c.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="sj2-section sj2-wrap" aria-labelledby="sj2-client-reperes">
          <div className="sj2-head">
            <span className="sj2-eyebrow">{t('facts.eyebrow')}</span>
            <h2 id="sj2-client-reperes" className="sj2-h2">{t('facts.title')}</h2>
          </div>
          <dl className="sj2-reperes">
            {reperes.map((r) => (
              <div key={r.label} className="sj2-card sj2-repere">
                <dt className="sj2-eyebrow sj2-eyebrow--sm sj2-eyebrow--dim">{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="sj2-section sj2-wrap" aria-labelledby="sj2-client-contact">
          <div className="sj2-head">
            <span className="sj2-eyebrow">{f('contact')}</span>
            <h2 id="sj2-client-contact" className="sj2-h2">{t('contact.title')}</h2>
            <p className="sj2-lead">{t('contact.text')}</p>
          </div>
          <div className="sj2-about__contact">
            <div>
              <h3 className="sj2-eyebrow sj2-eyebrow--sm sj2-eyebrow--dim">{f('contact')}</h3>
              <p className="sj2-footer__note">{f('emailLabel')}</p>
              <ul>
                <li><a href={`mailto:${EMAIL}`}><bdi dir="ltr">{EMAIL}</bdi></a></li>
              </ul>
            </div>
            <div>
              <h3 className="sj2-eyebrow sj2-eyebrow--sm sj2-eyebrow--dim">{f('company')}</h3>
              <ul>
                <li><Link href="/about" prefetch={false}>{f('about')}</Link></li>
              </ul>
            </div>
          </div>
        </section>
      </article>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: t('meta.title'),
        description: t('meta.description'),
        url,
        inLanguage: locale,
        isPartOf: { '@type': 'WebSite', name: 'Sojori', url: SITE_URL },
        about: [
          {
            '@type': 'Hotel',
            name: NOM_CLIENT,
            address: { '@type': 'PostalAddress', addressLocality: 'Marrakech', addressCountry: 'MA' },
          },
          {
            '@type': 'Organization',
            name: 'Sojori',
            url: SITE_URL,
            contactPoint: { '@type': 'ContactPoint', contactType: 'Sales', email: EMAIL },
          },
        ],
      }} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Sojori', item: `${SITE_URL}/${locale}` },
          { '@type': 'ListItem', position: 2, name: NOM_CLIENT, item: url },
        ],
      }} />
    </Shell>
  );
}
