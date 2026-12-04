'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import { CLE_CONSENTEMENT, EVT_CONSENTEMENT, EVT_OUVRIR_COOKIES } from '@/lib/mesure';

const TEXTES: Record<string, { titre: string; texte: string; accepter: string; refuser: string; lien: string; gerer: string }> = {
  fr: { titre: 'Vos cookies', texte: 'Avec votre accord, Sojori mesure les visites (Google Analytics) et l’effet de ses publicités (Google, Meta). Sans accord, rien de cela n’est chargé et le site fonctionne de la même façon.', accepter: 'Accepter', refuser: 'Refuser', lien: 'Confidentialité', gerer: 'Gérer les cookies' },
  en: { titre: 'Your cookies', texte: 'With your consent, Sojori measures visits (Google Analytics) and how its ads perform (Google, Meta). Without it, none of this is loaded and the site works the same.', accepter: 'Accept', refuser: 'Decline', lien: 'Privacy', gerer: 'Manage cookies' },
  es: { titre: 'Sus cookies', texte: 'Con su permiso, Sojori mide las visitas (Google Analytics) y el efecto de sus anuncios (Google, Meta). Sin él, no se carga nada de esto y el sitio funciona igual.', accepter: 'Aceptar', refuser: 'Rechazar', lien: 'Privacidad', gerer: 'Gestionar cookies' },
  pt: { titre: 'Os seus cookies', texte: 'Com a sua autorização, a Sojori mede as visitas (Google Analytics) e o efeito dos seus anúncios (Google, Meta). Sem ela, nada disto é carregado e o site funciona da mesma forma.', accepter: 'Aceitar', refuser: 'Recusar', lien: 'Privacidade', gerer: 'Gerir cookies' },
  ar: { titre: 'ملفات تعريف الارتباط', texte: 'بموافقتكم، تقيس Sojori الزيارات (Google Analytics) وأثر إعلاناتها (Google وMeta). بدون موافقة لا يتم تحميل أي من ذلك، ويعمل الموقع بالطريقة نفسها.', accepter: 'موافق', refuser: 'رفض', lien: 'الخصوصية', gerer: 'إدارة ملفات الارتباط' },
};

const lire = () => { try { return window.localStorage.getItem(CLE_CONSENTEMENT); } catch { return null; } };
const abonner = (f: () => void) => { window.addEventListener(EVT_CONSENTEMENT, f); return () => window.removeEventListener(EVT_CONSENTEMENT, f); };

/** Retire les cookies de mesure déjà posés (retrait de l'accord). */
function effacerCookies() {
  const domaines = ['', `; domain=${window.location.hostname}`, `; domain=.${window.location.hostname.split('.').slice(-2).join('.')}`];
  for (const nom of document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((c) => /^(_ga|_gid|_gcl|_fbp|_fbc)/.test(c))) {
    for (const d of domaines) document.cookie = `${nom}=; max-age=0; path=/${d}`;
  }
}

/** La bannière : « Refuser » et « Accepter » ont le même poids. Elle revient par « Gérer les cookies » (pied de page, confidentialité). */
export function Consentement() {
  const t = TEXTES[useLocale()] ?? TEXTES.en;
  // `''` pendant le rendu serveur : la bannière n'apparaît qu'une fois le choix lu dans le navigateur.
  const choix = useSyncExternalStore(abonner, () => lire() ?? 'aucun', () => '');
  const [rouverte, setRouverte] = useState(false);
  const [ferme, setFerme] = useState(false);

  useEffect(() => {
    const ouvrir = () => { setRouverte(true); setFerme(false); };
    window.addEventListener(EVT_OUVRIR_COOKIES, ouvrir);
    return () => window.removeEventListener(EVT_OUVRIR_COOKIES, ouvrir);
  }, []);

  const choisir = (valeur: 'oui' | 'non') => {
    const avant = lire();
    try { window.localStorage.setItem(CLE_CONSENTEMENT, valeur); } catch { /* stockage refusé : le choix vaut pour cette page */ }
    window.dispatchEvent(new CustomEvent(EVT_CONSENTEMENT, { detail: valeur }));
    setRouverte(false);
    setFerme(true);
    // Retrait : les scripts déjà chargés ne s'enlèvent pas, on efface leurs cookies et on recharge.
    if (valeur === 'non' && avant === 'oui') { effacerCookies(); window.location.reload(); }
  };

  if (!rouverte && (ferme || choix !== 'aucun')) return null;
  return (
    <section className="cookies" aria-label={t.titre}>
      <p><b>{t.titre}.</b> {t.texte} <Link href="/privacy" prefetch={false}>{t.lien}</Link></p>
      <div>
        <button type="button" onClick={() => choisir('non')}>{t.refuser}</button>
        <button type="button" onClick={() => choisir('oui')}>{t.accepter}</button>
      </div>
    </section>
  );
}

export function BoutonCookies() {
  const t = TEXTES[useLocale()] ?? TEXTES.en;
  return <button type="button" className="cookies-gerer" onClick={() => window.dispatchEvent(new Event(EVT_OUVRIR_COOKIES))}>{t.gerer}</button>;
}
