import type { Metadata } from 'next';
import { generateSEO } from '@/lib/seo';
import { SITE_URL } from '@/lib/siteUrl';

/** Langues dont les pages claires sont traduites (`messages/site/<langue>.json`). Les autres gardent l'ancienne version. */
// Français et anglais seulement (décision de Tawfiq, 03/12/2026) : es, pt et ar gardent l'ancienne version.
export const LANGUES_CLAIRES: readonly string[] = ['fr', 'en'];
export const estClaire = (locale: string) => LANGUES_CLAIRES.includes(locale);

/** Les pages qui n'existent qu'en version claire (pas d'ancienne page à montrer dans les autres langues). */
export const PAGES_CLAIRES = ['/plateforme', '/etablissements'] as const;

/** Métadonnées d'une page claire : hreflang limités aux langues traduites (pas de lien vers une page absente). */
export function seoClaire({ title, description, chemin, locale }: { title: string; description: string; chemin: string; locale: string }): Metadata {
  const meta = generateSEO({ title, description, path: `/${locale}${chemin}`, locale });
  return {
    ...meta,
    alternates: {
      canonical: `${SITE_URL}/${locale}${chemin}`,
      languages: {
        ...Object.fromEntries(LANGUES_CLAIRES.map((l) => [l, `${SITE_URL}/${l}${chemin}`])),
        'x-default': `${SITE_URL}/fr${chemin}`,
      },
    },
  };
}
