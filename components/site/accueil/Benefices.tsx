'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

type Graphe = { titre: string; jours: string[]; barres: number[] };
type Liste = { titre: string; lignes: string[]; etat: string };
export type Benefice = {
  id: string; tab: string; icone: string; titre: string;
  items: { t: string; d: string }[];
  agent: string; message: string;
  dash: { a: Graphe; b: Liste };
};

const DUREE = 8000;
const REQ = '(prefers-reduced-motion: reduce)';
const abonner = (f: () => void) => { const m = window.matchMedia?.(REQ); m?.addEventListener('change', f); return () => m?.removeEventListener('change', f); };
/** Le visiteur demande moins d'animations : pas de défilement automatique. */
const useMoinsDAnimations = () => useSyncExternalStore(abonner, () => Boolean(window.matchMedia?.(REQ).matches), () => false);

function Icone({ nom }: { nom: string }) {
  const p = { width: 40, height: 40, viewBox: '0 0 40 40', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (nom === 'revenus') return <svg {...p}><path d="M6 30l9-9 6 6 13-14" /><path d="M26 13h8v8" /></svg>;
  if (nom === 'equipes') return <svg {...p}><circle cx="14" cy="14" r="5" /><circle cx="28" cy="16" r="4" /><path d="M5 32c1-6 5-9 9-9s8 3 9 9M23 31c1-4 3-7 6-7s5 3 6 7" /></svg>;
  if (nom === 'clients') return <svg {...p}><path d="M20 33s-12-7-12-16a7 7 0 0 1 12-5 7 7 0 0 1 12 5c0 9-12 16-12 16z" /></svg>;
  return <svg {...p}><rect x="6" y="9" width="28" height="24" rx="3" /><path d="M6 16h28M13 5v7M27 5v7M15 24l4 4 7-8" /></svg>;
}

/**
 * Bloc « ce que Sojori change » (inspiré de dextr.ai) : quatre onglets avec barre de progression, une grande carte douce,
 * trois sous-points numérotés (un ouvert), le message d'un agent et deux cartes de tableau de bord marquées « Exemple ».
 * Défile seul ; s'arrête au premier clic ou si le visiteur demande moins d'animations.
 */
export function Benefices({ liste, exemple, legende }: { liste: Benefice[]; exemple: string; legende: string }) {
  const [i, setI] = useState(0);
  const [ouvert, setOuvert] = useState(0);
  const [choisi, setChoisi] = useState(false);
  const reduit = useMoinsDAnimations();
  const auto = !choisi && !reduit;
  const setAuto = (v: boolean) => setChoisi(!v);

  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => { setI((k) => (k + 1) % liste.length); setOuvert(0); }, DUREE);
    return () => window.clearTimeout(id);
  }, [auto, i, liste.length]);

  const b = liste[i];
  const max = Math.max(...b.dash.a.barres);

  return (
    <div className="benef">
      <div className="benef__onglets" role="tablist">
        {liste.map((x, k) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            aria-controls={`benef-${x.id}`}
            className="benef__onglet"
            onClick={() => { setAuto(false); setI(k); setOuvert(0); }}
          >
            <span className="benef__num">{String(k + 1).padStart(2, '0')}</span>
            <span className="benef__nom">{x.tab}</span>
            <span className="benef__piste" aria-hidden="true">
              <i key={`${i}-${auto}`} className={k === i ? (auto && !reduit ? 'en-cours' : 'plein') : k < i ? 'plein' : undefined} style={{ animationDuration: `${DUREE}ms` }} />
            </span>
          </button>
        ))}
      </div>

      <div id={`benef-${b.id}`} role="tabpanel" className={`benef__carte benef__carte--${b.id}`} key={b.id}>
        <div className="benef__texte">
          <span className="benef__icone"><Icone nom={b.icone} /></span>
          <h3>{b.titre}</h3>
          <ol className="benef__items">
            {b.items.map((it, k) => (
              <li key={it.t} className={k === ouvert ? 'ouvert' : undefined}>
                <button type="button" aria-expanded={k === ouvert} onClick={() => { setAuto(false); setOuvert(k); }}>
                  <span className="n">{String(k + 1).padStart(2, '0')}</span>
                  <span className="t">{it.t}</span>
                </button>
                {k === ouvert ? <p>{it.d}</p> : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="benef__visuel" aria-label={legende}>
          <div className="benef__bulle">
            <span className="benef__agent">{b.agent}</span>
            <p>{b.message}</p>
            <span className="benef__marque" aria-hidden="true" />
          </div>
          <div className="benef__dash benef__dash--a">
            <div className="benef__dash-tete"><b>{b.dash.a.titre}</b><span className="benef__ex">{exemple}</span></div>
            <div className="benef__barres" aria-hidden="true">
              {b.dash.a.barres.map((h, k) => (
                <div key={k}><i style={{ height: `${(h / max) * 100}%` }} className={h === max ? 'fort' : undefined} /><small>{b.dash.a.jours[k]}</small></div>
              ))}
            </div>
          </div>
          <div className="benef__dash benef__dash--b">
            <div className="benef__dash-tete"><b>{b.dash.b.titre}</b><span className="benef__ex">{exemple}</span></div>
            <ul>{b.dash.b.lignes.map((l) => <li key={l}><span>{l}</span><em>{b.dash.b.etat}</em></li>)}</ul>
          </div>
        </div>
      </div>
      <p className="benef__legende">{legende}</p>
    </div>
  );
}
