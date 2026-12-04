import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Coque } from '@/components/site/Coque';
import { Salon, type TextesSalon } from '@/components/site/salon/Salon';
import { BandeauTest } from '@/components/refonte/BandeauTest';
import { estClaire, seoClaire } from '@/lib/site/langues';
import AncienneDemo from './AncienneDemo';

/** En français (langues claires) : le salon privé remplace l'ancien formulaire. Les autres langues gardent l'ancien /demo et ses métadonnées (layout). */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!estClaire(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'site.salon.meta' });
  return seoClaire({ title: t('title'), description: t('description'), chemin: '/demo', locale });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!estClaire(locale)) return <AncienneDemo />;
  const t = await getTranslations({ locale, namespace: 'site.salon' });
  const textes: TextesSalon = {
    surtitre: t('surtitre'), aide: t('aide'), continuer: t('continuer'),
    etapes: t.raw('etapes') as TextesSalon['etapes'],
    indicatif: t('indicatif'),
    paysTextes: t.raw('paysTextes') as TextesSalon['paysTextes'],
    pret: t.raw('pret') as string, accord: t('accord'), accordErr: t('accordErr'), envoyer: t('envoyer'), envoi: t('envoi'),
    modifier: t('modifier'), mention: t('mention'), erreur: t('erreur'),
    merci: t.raw('merci') as string, suite: t('suite'), suivi: t.raw('suivi') as TextesSalon['suivi'],
    carte: t.raw('carte') as TextesSalon['carte'],
  };
  return (
    <Coque>
      <BandeauTest />
      <Salon textes={textes} locale={locale} />
    </Coque>
  );
}
