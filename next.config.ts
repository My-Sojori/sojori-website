import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // Next 16 bloque HMR si on ouvre 127.0.0.1 alors que le serveur annonce localhost
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  /**
   * Redirections 301 — bascule de domaines du 2026-09-11.
   *
   * sojori.com servait le site de LOCATION, il sert désormais le SaaS.
   * La location déménage sur book.sojori.com.
   *
   * Sans ces règles, les URLs indexées depuis des mois (fiches logement,
   * recherche, checkout) renverraient du contenu SaaS ou un 404 : le
   * référencement acquis serait perdu, et les campagnes Meta Ads en cours
   * atterriraient sur la mauvaise page.
   *
   * `permanent: true` = 301 : Google transfère le positionnement vers la
   * nouvelle adresse au lieu de le dissoudre.
   */
  async redirects() {
    const BOOK = 'https://book.sojori.com'
    // Chemins du site de location, relevés sur sojori-vente le 2026-09-11.
    // Aucun n'entre en collision avec une route du SaaS (vérifié).
    // 2026-09-16 : réduit de 18 à 3 chemins. book.sojori.com est servi depuis
    // le 14/09 par le projet sojori-app, une refonte du site de réservation qui
    // n'a pas repris toutes les routes de l'ancien (sojori-vente). Testés un à
    // un : 15 des 18 chemins renvoyaient 404 — on envoyait donc visiteurs et
    // robots dans le vide, ce qui est pire que ne pas rediriger du tout.
    // Les trois qui restent ont été vérifiés en production.
    // À ré-ajouter au fur et à mesure que les pages réapparaissent.
    const rentalPaths = [
      'checkout/:path*',
      'listings/:path*',
      'search',
    ]

    // business.sojori.com servait le SaaS avant la bascule. Le laisser
    // répondre en parallèle de sojori.com créerait du contenu dupliqué :
    // Google verrait deux adresses pour les mêmes 35 pages et diluerait le
    // positionnement. On le redirige vers le domaine canonique.
    const businessRedirect = {
      source: '/:path*',
      has: [{ type: 'host' as const, value: 'business.sojori.com' }],
      destination: 'https://sojori.com/:path*',
      permanent: true,
    }

    // La page des tarifs est remplacée par « Votre offre » (31/10/2026) : aucun prix public. 301, l'URL ne disparaît pas.
    const pricingRedirect = {
      source: '/:locale(fr|en|es|pt|ar)/pricing',
      destination: '/:locale/offre',
      permanent: true,
    }

    // 03/12/2026 (décision de Tawfiq) : le site est en français et en anglais. Les pages en espagnol, portugais et arabe
    // renvoient vers leur version anglaise (301). Restent servies dans leur langue les pages de parcours, liées à une
    // demande ou à un document déjà envoyé (contrat, devis, commande, rendez-vous, préparation) et les pages de campagne
    // (global-launch, offre-conciergeries) et de capture : une redirection y casserait un lien déjà envoyé ou une publicité en cours.
    const GARDEES = 'contrat|devis|commande|rdv|demo/rdv|preparer|global-launch|offre-conciergeries|banner-capture|linkedin-capture|reel-capture'
    const languesRetirees = [
      { source: '/:locale(es|pt|ar)', destination: '/en', permanent: true },
      { source: `/:locale(es|pt|ar)/:path((?!(?:${GARDEES})(?:/|-|$)).+)`, destination: '/en/:path', permanent: true },
    ]

    // 04/12/2026 : adresses sans langue que Google signale introuvables (Search Console, « Not found ») — l'ancien site
    // les servait sans préfixe. 301 vers la version française ; /demo compris.
    const SANS_LANGUE = 'about|agents|analyse-concurrents|channel-manager|check-in-whatsapp|clients|comparatif-pms-maroc|conciergerie-agadir|conciergerie-casablanca|conciergerie-maroc|conciergerie-marrakech|conciergerie-rabat|conciergerie-tanger|demo|dynamic-pricing|etablissements|facture-electronique-maroc|fiche-de-police-maroc|gestion-locative-agadir|gestion-locative-casablanca|gestion-locative-marrakech|gestion-locative-rabat|gestion-locative-tanger|guest-experience|inbox|integrations|mcp|offre|orchestration|owner-portal|plateforme|pms|pms-agadir|pms-casablanca|pms-maroc|pms-marrakech|pms-rabat|pms-tanger|privacy|taxe-de-sejour-maroc|teamflow|terms|whatsapp'
    const adressesAnciennes = [
      { source: `/:page(${SANS_LANGUE})`, destination: '/fr/:page', permanent: true },
      { source: '/privacyPolicy', destination: '/fr/privacy', permanent: true },
      { source: '/:locale(fr|en)/privacyPolicy', destination: '/:locale/privacy', permanent: true },
      { source: '/:locale(fr|en)/company', destination: '/:locale/about', permanent: true },
    ]

    return [
      businessRedirect,
      pricingRedirect,
      ...adressesAnciennes,
      ...languesRetirees,
      ...rentalPaths.map((p) => ({
        source: `/${p}`,
        destination: `${BOOK}/${p}`,
        permanent: true,
      })),
    ]
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
