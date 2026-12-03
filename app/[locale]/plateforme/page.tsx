import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Coque } from '@/components/site/Coque';
import { Plateforme } from '@/components/site/plateforme/Plateforme';
import { estClaire, seoClaire } from '@/lib/site/langues';
import { JsonLd } from '@/components/refonte/JsonLd';
import { SITE_URL } from '@/lib/siteUrl';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!estClaire(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'site.plateforme.meta' });
  return seoClaire({ title: t('title'), description: t('description'), chemin: '/plateforme', locale });
}

/** Page claire seulement : les langues pas encore traduites n'ont pas cette page. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!estClaire(locale)) notFound();
  const t = await getTranslations({ locale, namespace: 'site.plateforme' });
  const solutions = t.raw('solutions.liste') as { titre: string; texte: string }[];
  return (
    <Coque>
      <Plateforme />
      {/* Ce que la page montre, lisible par les moteurs : aucun prix (pas d'`offers`). */}
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Sojori',
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Hotel PMS · AI agents',
        operatingSystem: 'Web',
        url: `${SITE_URL}/${locale}/plateforme`,
        inLanguage: locale,
        description: t('meta.description'),
        featureList: solutions.map((x) => x.titre),
        provider: { '@type': 'Organization', name: 'Sojori', url: SITE_URL },
      }} />
    </Coque>
  );
}
