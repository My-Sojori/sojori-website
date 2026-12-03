import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  // Langues supportées
  locales: ['fr', 'en', 'es', 'pt', 'ar'],

  // Langue par défaut (Maroc = français)
  defaultLocale: 'fr',

  // Toujours afficher le préfixe de langue dans l'URL
  localePrefix: 'always',

  // Pathnames (tous identiques pour l'instant, pas de traduction d'URL)
  pathnames: {
    '/': '/',
    '/pricing': '/pricing',
    '/offre': '/offre',
    '/pms-maroc': '/pms-maroc',
    '/conciergerie-maroc': '/conciergerie-maroc',
    '/agents': '/agents',
    '/check-in-whatsapp': '/check-in-whatsapp',
    '/fiche-de-police-maroc': '/fiche-de-police-maroc',
    '/taxe-de-sejour-maroc': '/taxe-de-sejour-maroc',
    '/facture-electronique-maroc': '/facture-electronique-maroc',
    '/analyse-concurrents': '/analyse-concurrents',
    '/demo': '/demo',
    '/whatsapp': '/whatsapp',
    '/pms': '/pms',
    '/channel-manager': '/channel-manager',
    '/dynamic-pricing': '/dynamic-pricing',
    '/analytics': '/analytics',
    '/inbox': '/inbox',
    '/guest-experience': '/guest-experience',
    '/teamflow': '/teamflow',
    '/owner-portal': '/owner-portal',
    '/integrations': '/integrations',
    '/about': '/about',
    '/clients/nommos-beach-resort': '/clients/nommos-beach-resort',
    '/brand': '/brand',
    '/dashboard-app': '/dashboard-app',
    '/conciergerie-marrakech': '/conciergerie-marrakech',
    '/gestion-locative-marrakech': '/gestion-locative-marrakech',
    '/conciergerie-casablanca': '/conciergerie-casablanca',
    '/gestion-locative-casablanca': '/gestion-locative-casablanca',
    '/conciergerie-agadir': '/conciergerie-agadir',
    '/gestion-locative-agadir': '/gestion-locative-agadir',
    '/conciergerie-tanger': '/conciergerie-tanger',
    '/gestion-locative-tanger': '/gestion-locative-tanger',
    '/conciergerie-rabat': '/conciergerie-rabat',
    '/gestion-locative-rabat': '/gestion-locative-rabat',
    '/pms-marrakech': '/pms-marrakech',
    '/pms-casablanca': '/pms-casablanca',
    '/pms-rabat': '/pms-rabat',
    '/pms-tanger': '/pms-tanger',
    '/pms-agadir': '/pms-agadir',
    '/go-siyaha': '/go-siyaha',
    '/alternative-cloudbeds': '/alternative-cloudbeds',
    '/alternative-pluriel': '/alternative-pluriel',
    '/alternative-nozoul': '/alternative-nozoul',
    '/alternative-welcomax': '/alternative-welcomax',
    '/comparatif-pms-maroc': '/comparatif-pms-maroc',
    '/orchestration': '/orchestration',
    '/plateforme': '/plateforme',
    '/etablissements': '/etablissements',
    '/mcp': '/mcp',
    '/preparer': '/preparer',
    '/terms': '/terms',
    '/privacy': '/privacy'
  }
});

// Export navigation helpers
export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);
