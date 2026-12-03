'use client';

import { useEffect, useState, type ReactNode } from 'react';

/**
 * Les quatre onglets d'établissement. Tous les segments sont dans le HTML (référencement) ; un seul est affiché.
 * L'onglet suit l'ancre de l'adresse (#palaces, #resorts…) : à l'ouverture, au retour arrière et quand un lien
 * de la page (en-tête compris) pointe vers une ancre d'ici — le routeur de Next change l'adresse par
 * `pushState`, qui ne déclenche pas `hashchange`.
 */
export function Onglets({ ids, libelles, aria, entete, segments }: { ids: string[]; libelles: string[]; aria: string; entete: ReactNode; segments: ReactNode[] }) {
  const [actif, setActif] = useState(ids[0]);

  useEffect(() => {
    const lire = (hash: string) => { const k = hash.replace(/^#/, ''); if (ids.includes(k)) setActif(k); };
    lire(window.location.hash);
    const surHash = () => lire(window.location.hash);
    const surClic = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const url = new URL(a.href, window.location.href);
      if (url.pathname === window.location.pathname) lire(url.hash);
    };
    window.addEventListener('hashchange', surHash);
    window.addEventListener('popstate', surHash);
    document.addEventListener('click', surClic);
    return () => {
      window.removeEventListener('hashchange', surHash);
      window.removeEventListener('popstate', surHash);
      document.removeEventListener('click', surClic);
    };
  }, [ids]);

  return (
    <>
      <section className="sec sec--haut sec--onglets">
        <div className="wrap">
          {entete}
          <nav className="segtabs" aria-label={aria}>
            {ids.map((id, k) => (
              <a key={id} href={`#${id}`} className={id === actif ? 'on' : undefined} aria-current={id === actif ? 'true' : undefined}>{libelles[k]}</a>
            ))}
          </nav>
        </div>
      </section>
      <section className="sec sec--alt sec--segs">
        <div className="wrap">
          {segments.map((s, k) => (
            <div key={ids[k]} className={ids[k] === actif ? 'seg-boite on' : 'seg-boite'}>{s}</div>
          ))}
        </div>
      </section>
    </>
  );
}
