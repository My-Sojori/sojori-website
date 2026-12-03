import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  // This typically corresponds to the `[locale]` segment
  let locale = await requestLocale;

  // Ensure that a valid locale is used
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  const messages = (await import(`../messages/${locale}.json`)).default;
  // Textes des pages claires (refonte des maquettes, décembre 2026) : un fichier par langue sous `messages/site/`,
  // rangés sous `site` (français et anglais).
  let site: Record<string, unknown> | undefined;
  try {
    site = (await import(`../messages/site/${locale}.json`)).default;
  } catch {
    // es, pt, ar : seules quelques pages de parcours (contrat, devis, rendez-vous…) y sont encore servies ; leur en-tête et
    // leur pied de page clairs prennent les textes anglais.
    site = (await import('../messages/site/en.json')).default;
  }

  return {
    locale,
    messages: site ? { ...messages, site } : messages
  };
});
