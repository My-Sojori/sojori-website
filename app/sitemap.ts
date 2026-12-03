import { SITE_URL } from '@/lib/siteUrl';
import type { MetadataRoute } from 'next';
import { LANGUES_CLAIRES, PAGES_CLAIRES } from '@/lib/site/langues';

const PATHS = [
  '/',
  // 2026-09-11 : ces 4 landings existaient mais n'étaient pas déclarées —
  // Google ne les découvrait que par les liens internes, ce qui retarde
  // l'indexation. reel-capture reste exclue : elle porte un noindex.
  '/analyse-concurrents',
  '/global-launch',
  '/pms',
  '/channel-manager',
  '/whatsapp',
  '/dynamic-pricing',
  '/analytics',
  '/inbox',
  '/teamflow',
  '/owner-portal',
  '/dashboard-app',
  '/guest-experience',
  '/offre',
  '/pms-maroc',
  '/conciergerie-maroc',
  '/agents',
  '/check-in-whatsapp',
  '/fiche-de-police-maroc',
  '/facture-electronique-maroc',
  // '/taxe-de-sejour-maroc' : hors sitemap tant que ses champs « à confirmer » sont ouverts.
  '/integrations',
  '/about',
  // 2026-12-02 : page client — rend évidente, pour Meta, la relation entre Sojori et le nom WhatsApp affiché.
  '/clients/nommos-beach-resort',
  '/demo',
  '/offre-conciergeries',
  '/gestion-locative-marrakech',
  '/conciergerie-marrakech',
  '/gestion-locative-casablanca',
  '/conciergerie-casablanca',
  '/gestion-locative-agadir',
  '/conciergerie-agadir',
  '/gestion-locative-tanger',
  '/conciergerie-tanger',
  '/gestion-locative-rabat',
  '/conciergerie-rabat',
  // 2026-09-11 : pages « PMS + ville ». Elles ciblent la requête que le
  // concurrent direct (welcomax.com) occupe déjà sur les 5 villes.
  '/pms-marrakech',
  '/pms-casablanca',
  '/pms-rabat',
  '/pms-tanger',
  '/pms-agadir',
  '/go-siyaha',
  // 2026-09-11 : pages comparatives — requêtes « alternative à X » et
  // « meilleur PMS hôtel Maroc », fin de parcours, fort taux de conversion.
  '/alternative-cloudbeds',
  '/alternative-pluriel',
  '/alternative-nozoul',
  '/alternative-welcomax',
  '/comparatif-pms-maroc',
  // 2026-09-12 : page pilier de l'orchestration — la notion que Sojori vend
  // n'avait aucune page. Cible aussi « orchestration hôtelière », requête
  // qu'aucun concurrent n'occupe.
  '/orchestration',
  // 2026-09-20 : « PMS MCP », « connecter ChatGPT à son PMS » sont des
  // requêtes naissantes qu'aucun acteur hôtelier n'occupe — les concurrents
  // exposent des API, pas de serveur MCP documenté.
  '/mcp',
  '/terms',
  '/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;
  const entries: MetadataRoute.Sitemap = [];

  // Français et anglais seulement : es, pt et ar renvoient vers l'anglais (301, next.config.ts).
  for (const locale of LANGUES_CLAIRES) {
    for (const path of PATHS) {
      const suffix = path === '/' ? '' : path;
      entries.push({
        url: `${baseUrl}/${locale}${suffix}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: path === '/' ? 1 : path === '/offre' || path === '/demo' ? 0.95 : 0.85,
      });
    }
  }

  // Pages claires (refonte de décembre 2026) : seulement dans les langues traduites.
  for (const locale of LANGUES_CLAIRES) {
    for (const path of PAGES_CLAIRES) {
      entries.push({ url: `${baseUrl}/${locale}${path}`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 });
    }
  }

  return entries;
}
