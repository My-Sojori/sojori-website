"use client";

import { enTest } from './demoTest';

/**
 * Événements custom envoyés à GA4 (gtag) et Meta Pixel (fbq) en parallèle — les deux
 * scripts sont déjà chargés globalement dans app/[locale]/layout.tsx. Pas de no-op silencieux
 * en cas d'échec : window.gtag/window.fbq sont toujours définis après le premier paint car
 * les <script> sont dans <head>, mais on garde des checks défensifs pour SSR / ad-blockers.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

function gtagEvent(eventName: string, params?: AnalyticsParams) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params);
}

function fbqEvent(eventName: string, params?: AnalyticsParams) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  window.fbq('track', eventName, params);
}

/** Étape 1 du funnel démo soumise (email + tel + nb propriétés) — premier signal de lead. */
export function trackDemoLead(source: string) {
  gtagEvent('generate_lead', { event_category: 'demo_funnel', event_label: 'step1_submitted', source });
  fbqEvent('Lead', { source });
}

/** Créneau de RDV confirmé (étape 2 → 3). */
export function trackDemoScheduled(source: string) {
  gtagEvent('schedule', { event_category: 'demo_funnel', event_label: 'slot_confirmed', source });
  fbqEvent('Schedule', { source });
}

/** Questionnaire de qualification complet (étape 3 → 4) — conversion la plus qualifiée. */
export function trackDemoQualified(source: string) {
  gtagEvent('generate_lead', { event_category: 'demo_funnel', event_label: 'qualification_completed', source });
  fbqEvent('CompleteRegistration', { source });
}

/** Clic sur un CTA (hero, pricing, nav…) — avant même d'arriver sur /demo. */
export function trackCtaClick(ctaLabel: string, location: string) {
  gtagEvent('select_content', { event_category: 'cta_click', content_type: ctaLabel, event_label: location });
}

/**
 * Clic CTA d'une landing publicitaire : c'est une INTENTION, pas encore un lead.
 * Pixel → InitiateCheckout (le Lead ne part qu'à la soumission du formulaire /demo,
 * sinon un même prospect compte double et l'optimisation Meta apprendrait sur des
 * cliqueurs de bouton). GA4 → rien ici : la délégation globale capte déjà le clic
 * (select_content) car ces CTA pointent vers /demo.
 */
export function trackOfferCta(source: string) {
  fbqEvent('InitiateCheckout', { source });
}

/**
 * Délégation d'événements globale : capture le clic sur TOUT lien menant à /demo, qu'il
 * ait ou non un ?source=... — pas besoin d'instrumenter chaque CTA un par un dans chaque
 * composant (Hero, FinalCTA, SharedComponents nav/footer/mobile menu…), donc un futur CTA
 * ajouté n'importe où est tracké automatiquement sans y penser.
 */
export function installDemoCtaClickTracking() {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'click',
    (e) => {
      const link = (e.target as HTMLElement)?.closest?.('a[href*="/demo"]') as HTMLAnchorElement | null;
      if (!link) return;
      let source = 'unknown';
      try {
        source = new URL(link.href, window.location.origin).searchParams.get('source') || 'no-source-param';
      } catch {
        /* URL invalide, on garde 'unknown' */
      }
      trackCtaClick('demo_link', source);
    },
    { capture: true },
  );
}

/** Film d'accueil et salon privé : où les visiteurs vont et où ils s'arrêtent. Jamais de nom, d'adresse ni de texte saisi. */
export function trackFilm(action: 'lecture' | 'progression' | 'fin' | 'son', valeur?: string | number) {
  gtagEvent(`film_${action}`, valeur === undefined ? undefined : { valeur });
}

export function trackSalon(action: 'etape' | 'question' | 'fin', etape?: string, reponse?: string) {
  // Le mode test des aperçus ne compte pas.
  if (enTest()) return;
  gtagEvent(`salon_${action}`, { etape, reponse });
}
