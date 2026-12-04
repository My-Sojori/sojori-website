'use client';

import { useEffect, useRef, useState } from 'react';
import { enTetesDemande } from '@/lib/demoTest';
import { trackSalon } from '@/lib/analytics';
import { normalizeDemoBackendResponse } from '@/lib/demoApiResponse';

type Choix = { k: string; t: string };
export type TextesSuite = {
  surtitre: string; passer: string; continuer: string; terminer: string; envoi: string; erreur: string; precisez: string;
  type: { q: string; aide: string; choix: Choix[] };
  problemes: { q: string; aide: string; champs: string[]; ph: string };
  raison: { q: string; choix: Choix[] };
  fin: { surtitre: string; q: string; texte: string };
};

/** Ce que lit le commercial dans le CRM : toujours en français, quelle que soit la langue du visiteur. */
const TYPES: Record<string, { crm: string; segment?: string }> = {
  hotel: { crm: 'Hôtel', segment: 'hotel' },
  resort: { crm: 'Resort', segment: 'hotel' },
  riad: { crm: 'Riad', segment: 'riad_maison_hotes' },
  independant: { crm: 'Hôtel indépendant', segment: 'hotel' },
  conciergerie: { crm: 'Conciergerie', segment: 'conciergerie' },
  autre: { crm: 'Autre' },
};
const RAISONS: Record<string, string> = {
  ouverture: 'Ouverture',
  remplacement: 'Remplacement de l’outil actuel',
  agrandissement: 'Nouvel établissement ou agrandissement',
  experience: 'Améliorer l’expérience client',
  autre: 'Autre',
};

/** Ce que la carte d'invitation affiche, dans la langue du visiteur. */
export type Apercu = { type: string; problemes: string[]; raison: string; termine: boolean };

type Reponses = { type: string; typeAutre: string; problemes: string[]; raison: string; raisonAutre: string };

/** Les réponses, mises en forme pour `PATCH …/qualify` ; `null` si le visiteur a tout passé. */
export function corpsSuite(r: Reponses) {
  const precis = (libelle: string, autre: string) => (libelle === 'Autre' && autre.trim() ? `Autre : ${autre.trim()}` : libelle);
  const type = r.type ? precis(TYPES[r.type].crm, r.typeAutre) : '';
  const raison = r.raison ? precis(RAISONS[r.raison], r.raisonAutre) : '';
  const problemes = r.problemes.map((p) => p.trim()).filter(Boolean).map((p, k) => `${k + 1}. ${p}`).join('\n');
  if (!type && !raison && !problemes) return null;
  const besoins = [type && `Type d’établissement : ${type}`, raison && `Pourquoi maintenant : ${raison}`].filter(Boolean).join('\n');
  return {
    ...(TYPES[r.type]?.segment ? { segment: TYPES[r.type].segment } : {}),
    ...(besoins ? { expectations: besoins } : {}),
    ...(problemes ? { biggestChallenges: problemes } : {}),
    ...(raison ? { timeline: raison } : {}),
  };
}

/**
 * Après l'envoi : trois questions simples (type d'établissement, trois problèmes en saisie libre, pourquoi maintenant).
 * La demande existe déjà : chaque question peut être passée, et rien n'est perdu si le visiteur s'arrête.
 */
type Props = { textes: TextesSuite; id: string; jeton: string; merci: string; onApercu: (a: Apercu) => void };

export function Suite({ textes, id, jeton, merci, onApercu }: Props) {
  const [etape, setEtape] = useState(0);
  const [r, setR] = useState<Reponses>({ type: '', typeAutre: '', problemes: ['', '', ''], raison: '', raisonAutre: '' });
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const titre = useRef<HTMLHeadingElement>(null);

  useEffect(() => { titre.current?.focus(); }, [etape]);
  useEffect(() => { if (etape === 3) trackSalon('fin'); }, [etape]);

  /** La clé choisie (type, raison) ou « saisie » / « passee » : jamais le texte écrit. */
  const noter = (reponses: Reponses) => {
    const q = (['type', 'problemes', 'raison'] as const)[etape];
    const valeur = q === 'problemes' ? (reponses.problemes.some((x) => x.trim()) ? 'saisie' : '') : reponses[q];
    trackSalon('question', q, valeur || 'passee');
  };
  useEffect(() => {
    const libelle = (liste: Choix[], k: string, autre: string) => (k === 'autre' && autre.trim() ? autre.trim() : liste.find((c) => c.k === k)?.t ?? '');
    onApercu({
      type: libelle(textes.type.choix, r.type, r.typeAutre),
      problemes: r.problemes.map((x) => x.trim()),
      raison: libelle(textes.raison.choix, r.raison, r.raisonAutre),
      termine: etape === 3,
    });
  }, [r, etape, textes, onApercu]);

  const envoyer = async (reponses: Reponses) => {
    const corps = corpsSuite(reponses);
    if (!corps) { setEtape(3); return; }
    setEnvoi(true);
    setErreur('');
    try {
      const res = await fetch(`/api/v1/demo/request/${id}/qualify`, {
        method: 'PATCH',
        headers: enTetesDemande({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ qualificationToken: jeton, ...corps }),
      });
      const data = normalizeDemoBackendResponse(await res.json()) as { success?: boolean };
      if (data.success !== true) throw new Error('qualification');
      setEtape(3);
    } catch {
      setErreur(textes.erreur);
    } finally {
      setEnvoi(false);
    }
  };

  const suivant = (e: React.FormEvent) => {
    e.preventDefault();
    noter(r);
    if (etape < 2) setEtape(etape + 1);
    else void envoyer(r);
  };
  const passer = () => {
    const vide: Reponses = etape === 0 ? { ...r, type: '', typeAutre: '' } : etape === 1 ? { ...r, problemes: ['', '', ''] } : { ...r, raison: '', raisonAutre: '' };
    setR(vide);
    noter(vide);
    if (etape < 2) setEtape(etape + 1);
    else void envoyer(vide);
  };

  const choix = (nom: 'type' | 'raison', liste: Choix[], legende: string) => (
    <fieldset className="choix">
      <legend className="sr">{legende}</legend>
      {liste.map((c) => (
        <label key={c.k} className={r[nom] === c.k ? 'puce on' : 'puce'}>
          <input type="radio" name={`salon-${nom}`} value={c.k} checked={r[nom] === c.k} onChange={() => setR((x) => ({ ...x, [nom]: c.k }))} />
          <span>{c.t}</span>
        </label>
      ))}
      {r[nom] === 'autre' ? (
        <input className="libre" type="text" maxLength={200} aria-label={textes.precisez} placeholder={textes.precisez}
          value={nom === 'type' ? r.typeAutre : r.raisonAutre}
          onChange={(e) => { const v = e.target.value; setR((x) => ({ ...x, [nom === 'type' ? 'typeAutre' : 'raisonAutre']: v })); }} />
      ) : null}
    </fieldset>
  );

  const question = etape === 0 ? textes.type.q : etape === 1 ? textes.problemes.q : etape === 2 ? textes.raison.q : textes.fin.q;

  if (etape === 3) {
    return (
      <div className="fin">
        <div className="coche" aria-hidden="true">
          <svg viewBox="0 0 100 100" width="104" height="104">
            <circle className="coche__fond" cx="50" cy="50" r="40" />
            <circle className="coche__tour" cx="50" cy="50" r="46" />
            <path className="coche__trait" d="M31 52l13 13 26-28" />
          </svg>
          {Array.from({ length: 10 }, (_, k) => <i key={k} style={{ ['--a' as string]: `${k * 36}deg` }} />)}
        </div>
        <p className="eyebrow">{textes.fin.surtitre}</p>
        <h1 ref={titre} tabIndex={-1} className="pop">{question}</h1>
        <p className="lead" role="status">{textes.fin.texte}</p>
      </div>
    );
  }

  return (
    <>
      <p className="eyebrow">{textes.surtitre}</p>
      <h1 ref={titre} tabIndex={-1} key={question} className="pop">{question}</h1>
      {etape === 0 ? <p className="lead">{merci} {textes.type.aide}</p> : null}
      {etape === 1 ? <p className="lead">{textes.problemes.aide}</p> : null}

      <form onSubmit={suivant} noValidate>
        {etape === 0 ? choix('type', textes.type.choix, textes.type.q) : null}
        {etape === 1 ? (
          <div className="trois">
            {textes.problemes.champs.map((lab, k) => (
              <label key={lab}>
                <span>{lab}</span>
                <input className="libre" type="text" maxLength={300} placeholder={k === 0 ? textes.problemes.ph : ''} value={r.problemes[k]}
                  onChange={(e) => { const v = e.target.value; setR((x) => ({ ...x, problemes: x.problemes.map((p, j) => (j === k ? v : p)) })); }} />
              </label>
            ))}
          </div>
        ) : null}
        {etape === 2 ? choix('raison', textes.raison.choix, textes.raison.q) : null}
        <div className="row row--suite">
          <button className="btn" type="submit" disabled={envoi}>{envoi ? textes.envoi : etape < 2 ? textes.continuer : textes.terminer}</button>
          <button className="btn btn--ligne" type="button" onClick={passer} disabled={envoi}>{textes.passer}</button>
        </div>
        <p className="err" role="alert">{erreur}</p>
      </form>

      <div className="dots" aria-hidden="true">{[0, 1, 2].map((k) => <i key={k} className={k <= etape ? 'on' : undefined} />)}</div>
    </>
  );
}
