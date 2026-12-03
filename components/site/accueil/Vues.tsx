'use client';

import { useEffect, useState, type ReactNode } from 'react';

export type Vue = { id: string; tab: string; titre: string; texte: string; ou: string; cap?: string };

/**
 * Carrousel des vues du produit : six onglets, un écran chacun (rendus côté serveur et passés en `ecrans`).
 * Défile seul toutes les 5,5 s jusqu'au premier clic, sauf si le visiteur demande moins d'animations.
 */
export function Vues({ vues, ecrans, libelles }: {
  vues: Vue[];
  ecrans: ReactNode[];
  libelles: { groupe: string; precedente: string; suivante: string; dansLeParcours: string; illustrative: string };
}) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const n = vues.length;

  useEffect(() => {
    if (!auto || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setI((k) => (k + 1) % n), 5500);
    return () => window.clearInterval(id);
  }, [auto, n]);

  const choisir = (k: number) => { setAuto(false); setI(((k % n) + n) % n); };
  const v = vues[i];
  const deux = (x: number) => String(x).padStart(2, '0');

  return (
    <>
      <div className="tabs" role="group" aria-label={libelles.groupe}>
        {vues.map((x, k) => (
          <button key={x.id} type="button" aria-pressed={k === i} onClick={() => choisir(k)}>{x.tab}</button>
        ))}
      </div>
      <div className="pv">
        <figure className="screen">
          <div className="mon">
            {ecrans.map((e, k) => (
              <div key={vues[k]?.id ?? k} className="view" hidden={k !== i}>{e}</div>
            ))}
          </div>
          <div className="stand" aria-hidden="true" />
          <div className="foot" aria-hidden="true" />
          <figcaption>{v.cap ?? libelles.illustrative}</figcaption>
        </figure>
        <div className="pv-copy" aria-live={auto ? 'off' : 'polite'}>
          <div className="pager">
            <span className="count">{deux(i + 1)}/{deux(n)}</span>
            <span>
              <button type="button" aria-label={libelles.precedente} onClick={() => choisir(i - 1)}>←</button>
              <button type="button" className="next" aria-label={libelles.suivante} onClick={() => choisir(i + 1)}>→</button>
            </span>
          </div>
          <h3 style={{ fontSize: '1.75rem' }}>{v.titre}</h3>
          <p>{v.texte}</p>
          <p className="where"><b>{libelles.dansLeParcours}</b> {v.ou}</p>
        </div>
      </div>
    </>
  );
}
