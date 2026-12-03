import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Coque } from '@/components/site/Coque';
import { Plateforme } from '@/components/site/plateforme/Plateforme';
import { estClaire, seoClaire } from '@/lib/site/langues';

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
  return (
    <Coque>
      <Plateforme />
    </Coque>
  );
}
