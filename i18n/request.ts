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
  // rangés sous `site`. Une langue pas encore traduite n'a pas de fichier : ses pages gardent l'ancienne version.
  let site: Record<string, unknown> | undefined;
  try {
    site = (await import(`../messages/site/${locale}.json`)).default;
  } catch {
    site = undefined;
  }

  return {
    locale,
    messages: site ? { ...messages, site } : messages
  };
});
