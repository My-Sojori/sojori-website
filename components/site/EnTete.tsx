import { getTranslations } from 'next-intl/server';
import { EnTeteMenus, type TextesEnTete } from './EnTeteMenus';

/** En-tête : textes lus côté serveur, menus déroulants dans le navigateur. */
export async function EnTete() {
  const t = await getTranslations('site.nav');
  const textes: TextesEnTete = {
    main: t('main'),
    homeAria: t('homeAria'),
    who: t('who'),
    solutions: t('solutions'),
    clients: t('clients'),
    demo: t('demo'),
    whoItems: t.raw('whoItems') as TextesEnTete['whoItems'],
    solGroupes: t.raw('solGroupes') as TextesEnTete['solGroupes'],
    solTout: t.raw('solTout') as TextesEnTete['solTout'],
  };
  return <EnTeteMenus textes={textes} />;
}
