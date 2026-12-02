import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { generateSEO } from '@/lib/seo';
import { ClientNommosPage } from '@/components/refonte/pages/ClientNommosPage';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'refonte.clientNommos.meta' });
  return generateSEO({
    title: t('title'),
    description: t('description'),
    path: `/${locale}/clients/nommos-beach-resort`,
    locale,
  });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <ClientNommosPage locale={locale} />;
}
