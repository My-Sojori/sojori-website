'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';

export type Etage = { n: number; nom: string; dedans: string; titre: string; moment: string; ia: string; equipe: string; res: string };

/**
 * L'hôtel à sept étages : chaque étage s'ouvre comme des volets et montre IA / Votre équipe / Résultat.
 * Les étages défilent seuls (du 7 au 1) jusqu'au premier clic, sauf si le visiteur demande moins d'animations.
 */
export function Etages({ etages, libelles }: {
  etages: Etage[];
  libelles: { etage: string; ia: string; equipe: string; resultat: string; demander: string };
}) {
  // La réception (étage 4) ouverte d'abord : c'est l'étage que reconnaît tout directeur d'hôtel.
  const [ouvert, setOuvert] = useState(etages.find((e) => e.n === 4)?.n ?? etages[0]?.n ?? 7);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const max = Math.max(...etages.map((e) => e.n));
    const id = window.setInterval(() => setOuvert((n) => (n > 1 ? n - 1 : max)), 4200);
    return () => window.clearInterval(id);
  }, [auto, etages]);

  const e = etages.find((x) => x.n === ouvert) ?? etages[0];

  return (
    <div className="floors">
      <div className="building">
        <div className="sea" aria-hidden="true" />
        <div className="sun" aria-hidden="true" />
        <div className="tower">
          <div className="roof" aria-hidden="true" />
          <div className="tower-etages">
            {etages.map((x) => (
              <button
                key={x.n}
                type="button"
                className="floor"
                aria-pressed={x.n === ouvert}
                onClick={() => { setAuto(false); setOuvert(x.n); }}
              >
                <span className="inside"><span className="pulse" aria-hidden="true">{libelles.ia}</span><span>{x.dedans}</span></span>
                <span className="shut shut-l" aria-hidden="true"><span className="num">{x.n}</span><span className="nm">{x.nom}</span></span>
                <span className="shut shut-r" aria-hidden="true"><span className="win lit" /><span className="win" /><span className="win lit" /></span>
                <span className="sr">{libelles.etage} {x.n} · {x.nom}</span>
              </button>
            ))}
          </div>
          <div className="ground" aria-hidden="true" />
        </div>
      </div>
      <div className="floor-panel" aria-live={auto ? 'off' : 'polite'}>
        <p className="eyebrow">{libelles.etage} {e.n} · {e.nom}</p>
        <h3>{e.titre}</h3>
        <p className="mo">{e.moment}</p>
        <div className="rows">
          <div><span className="tag tag--ia">{libelles.ia}</span><span>{e.ia}</span></div>
          <div><span className="tag tag--equipe">{libelles.equipe}</span><span>{e.equipe}</span></div>
          <div><span className="tag tag--sojori">{libelles.resultat}</span><span>{e.res}</span></div>
        </div>
        <Link className="btn" href="/demo" prefetch={false}>{libelles.demander}</Link>
      </div>
    </div>
  );
}
