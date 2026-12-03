import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Coque } from '@/components/site/Coque';
import { Etablissements } from '@/components/site/etablissements/Etablissements';
import { estClaire, seoClaire } from '@/lib/site/langues';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!estClaire(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'site.etablissements.meta' });
  return seoClaire({ title: t('title'), description: t('description'), chemin: '/etablissements', locale });
}

/** Page claire seulement : les langues pas encore traduites n'ont pas cette page. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!estClaire(locale)) notFound();
  return (
    <Coque>
      <Etablissements />
    </Coque>
  );
}
