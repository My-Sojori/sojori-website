import { useTranslations } from 'next-intl';
import { EnTeteMenus, type TextesEnTete } from './EnTeteMenus';
import './site.css';

/**
 * En-tête clair de tout le site. `useTranslations` (synchrone) : utilisable dans une page serveur comme dans un composant
 * client (anciennes pages) — `site.nav` est gardé dans les messages envoyés au navigateur (lib/messagesClient.ts).
 */
export function EnTete() {
  const t = useTranslations('site.nav');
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
