'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { SojoriMark } from '@/components/Logo';
import { LangSwitch } from '@/components/refonte/LangSwitch';

export type TextesEnTete = {
  main: string;
  homeAria: string;
  who: string;
  solutions: string;
  clients: string;
  demo: string;
  whoItems: { id: string; titre: string; texte: string }[];
  solGroupes: { titre: string; liens: { ancre: string; texte: string }[] }[];
  solTout: { titre: string; texte: string };
};

type Menu = 'who' | 'sol' | null;

function Chevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Deux menus déroulants (« À qui s'adresse Sojori », « Nos solutions »), « Clients », langues et « Démo privée ». */
export function EnTeteMenus({ textes }: { textes: TextesEnTete }) {
  const [ouvert, setOuvert] = useState<Menu>(null);
  const racine = useRef<HTMLElement>(null);

  // Un clic hors du menu ou Échap le ferme.
  useEffect(() => {
    if (!ouvert) return;
    const surClic = (e: MouseEvent) => { if (racine.current && !racine.current.contains(e.target as Node)) setOuvert(null); };
    const surTouche = (e: KeyboardEvent) => { if (e.key === 'Escape') setOuvert(null); };
    document.addEventListener('click', surClic);
    document.addEventListener('keydown', surTouche);
    return () => { document.removeEventListener('click', surClic); document.removeEventListener('keydown', surTouche); };
  }, [ouvert]);

  const basculer = (m: Exclude<Menu, null>) => setOuvert((o) => (o === m ? null : m));
  const fermer = () => setOuvert(null);

  return (
    <header className="site-h" ref={racine}>
      <div className="wrap hbar">
        <Link href="/" className="logo" aria-label={textes.homeAria} prefetch={false}>
          <SojoriMark size={34} />
          <span aria-hidden="true">sojori</span>
        </Link>
        <nav className="menu" aria-label={textes.main}>
          <button type="button" className="mbtn" aria-expanded={ouvert === 'who'} aria-controls="m-who" onClick={() => basculer('who')}>
            {textes.who} <Chevron />
          </button>
          <button type="button" className="mbtn" aria-expanded={ouvert === 'sol'} aria-controls="m-sol" onClick={() => basculer('sol')}>
            {textes.solutions} <Chevron />
          </button>
          <Link className="mlink" href={{ pathname: '/', hash: 'clients' }} prefetch={false} onClick={fermer}>{textes.clients}</Link>
        </nav>
        <LangSwitch />
        <Link className="btn" href="/demo" prefetch={false}>{textes.demo}</Link>
      </div>

      <div className="mega" id="m-who" hidden={ouvert !== 'who'}>
        <div className="wrap mg who-g">
          {textes.whoItems.map((w) => (
            <Link key={w.id} href={{ pathname: '/etablissements', hash: w.id }} prefetch={false} onClick={fermer}>
              <b>{w.titre}</b><span>{w.texte}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mega" id="m-sol" hidden={ouvert !== 'sol'}>
        <div className="wrap mg sol-g">
          {textes.solGroupes.map((g) => (
            <div key={g.titre}>
              <p className="mh">{g.titre}</p>
              {g.liens.map((l) => (
                <Link key={l.texte} href={{ pathname: '/plateforme', hash: l.ancre }} prefetch={false} onClick={fermer}>{l.texte}</Link>
              ))}
            </div>
          ))}
          <Link className="mall" href="/plateforme" prefetch={false} onClick={fermer}>
            <b>{textes.solTout.titre}</b><span>{textes.solTout.texte}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
