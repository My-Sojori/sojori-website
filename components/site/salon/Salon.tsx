'use client';

import { useEffect, useRef, useState } from 'react';
import { Suite, type Apercu, type TextesSuite } from './Suite';
import { SojoriMark } from '@/components/Logo';
import { ChampPays } from '@/components/refonte/ChampPays';
import { EMAIL, champsIdentite, paysInitial } from '@/lib/refonte/identiteDemande';
import { dialDeIso, formaterNumero } from '@/lib/refonte/pays';
import { normalizeDemoBackendResponse, demoResponseErrorMessage } from '@/lib/demoApiResponse';
import { enTetesDemande } from '@/lib/demoTest';
import { trackDemoLead, trackSalon } from '@/lib/analytics';
import { garderDemande } from '@/lib/refonte/demandeEnCours';
import { useHydrate } from '@/lib/useHydrate';

const DEMO_API = '/api/v1/demo';

type Cle = 'nom' | 'maison' | 'pays' | 'email' | 'tel';
type Etape = { k: Cle; q: string; lab: string; ph: string; err: string };
export type TextesSalon = {
  surtitre: string; aide: string; continuer: string; etapes: Etape[]; indicatif: string;
  paysTextes: { search: string; none: string; close: string };
  pret: string; accord: string; accordErr: string; envoyer: string; envoi: string; modifier: string; mention: string; erreur: string;
  merci: string; suivi: TextesSuite;
  carte: { k: string; pour: string; nom: string; maison: string; programme: string; priorites: string; maintenant: string; recue: string; points: { t: string; d: string }[]; email: string; tel: string; signe: string };
};

type Reponses = { nom: string; maison: string; paysIso: string; dialIso: string; email: string; tel: string };

const valide: Record<Cle, (r: Reponses) => boolean> = {
  nom: (r) => r.nom.trim().length >= 3,
  maison: (r) => r.maison.trim().length >= 2,
  pays: (r) => Boolean(r.paysIso),
  email: (r) => EMAIL.test(r.email.trim()),
  tel: (r) => r.tel.replace(/\D/g, '').length >= 8,
};

/** La carte suit doucement la souris (écran avec souris seulement, jamais si le visiteur demande moins d'animations). */
const pencher = (e: React.PointerEvent<HTMLDivElement>) => {
  if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const z = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--ry', `${(((e.clientX - z.left) / z.width) - .5) * 14}deg`);
  e.currentTarget.style.setProperty('--rx', `${(.5 - ((e.clientY - z.top) / z.height)) * 10}deg`);
};
const redresser = (e: React.PointerEvent<HTMLDivElement>) => {
  e.currentTarget.style.removeProperty('--ry');
  e.currentTarget.style.removeProperty('--rx');
};

/**
 * Le salon privé : la demande de démo en conversation (nom, établissement, pays, e-mail, téléphone), avec le carton d'invitation
 * qui se compose à mesure. L'envoi crée la demande dans le CRM (même circuit que l'ancien /demo : POST /api/v1/demo/request),
 * puis y ajoute le nom de l'établissement (PATCH …/qualify). Après l'envoi, trois questions simples (`Suite`). `?test=1` : mode test, rien ne part au CRM.
 */
export function Salon({ textes, locale }: { textes: TextesSalon; locale: string }) {
  const hydrate = useHydrate();
  const [i, setI] = useState(0);
  const [r, setR] = useState<Reponses>(() => {
    const p = paysInitial(locale);
    return { nom: '', maison: '', paysIso: p, dialIso: p, email: '', tel: '' };
  });
  const [erreur, setErreur] = useState('');
  const [fini, setFini] = useState(false);
  const [accord, setAccord] = useState(false);
  const [tente, setTente] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState<{ id: string; jeton: string } | null>(null);
  const [apercu, setApercu] = useState<Apercu>({ type: '', problemes: [], raison: '', termine: false });
  const titre = useRef<HTMLHeadingElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const premier = useRef(true);
  const deja = useRef(false);

  // À chaque étape : le titre est annoncé, le champ reçoit le curseur (pas au premier affichage de la page).
  useEffect(() => {
    if (premier.current) { premier.current = false; return; }
    if (fini || envoye || !champ.current) titre.current?.focus();
    else champ.current.focus();
  }, [i, fini, envoye]);

  const prenom = r.nom.trim().split(/\s+/)[0] ?? '';
  const etape = textes.etapes[i];
  const avec = (s: string) => s.replace('{prenom}', prenom);

  const suivant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valide[etape.k](r)) { setErreur(etape.err); champ.current?.focus(); return; }
    setErreur('');
    trackSalon('etape', etape.k);
    if (i < textes.etapes.length - 1) setI(i + 1);
    else setFini(true);
  };

  const modifier = () => { setFini(false); setTente(false); setErreur(''); setI(0); };

  const envoyer = async () => {
    setTente(true);
    if (!accord || deja.current) return;
    setErreur('');
    setEnvoi(true);
    // La provenance (?source=… des campagnes), comme l'ancien /demo ; « website » par défaut.
    const source = new URLSearchParams(window.location.search).get('source')?.slice(0, 60) || 'website';
    try {
      const identite = { email: r.email, nom: r.nom, paysIso: r.paysIso, tel: r.tel, consent: accord };
      const res = await fetch(`${DEMO_API}/request`, {
        method: 'POST',
        headers: enTetesDemande({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          email: r.email.trim(),
          ...champsIdentite(identite, r.dialIso),
          consentementMessages: accord,
          source,
          intent: 'demo',
          langue: locale,
        }),
      });
      const data = normalizeDemoBackendResponse(await res.json()) as { success?: boolean; data?: { id?: string; qualificationToken?: string; test?: boolean } };
      if (data.success !== true || !data.data?.id) throw new Error(demoResponseErrorMessage(data) || textes.erreur);
      deja.current = true;
      const id = String(data.data.id);
      const jeton = String(data.data.qualificationToken ?? '');
      // Le nom de l'établissement complète la même demande. Un échec ici ne perd pas la demande : elle existe déjà.
      try {
        await fetch(`${DEMO_API}/request/${id}/qualify`, {
          method: 'PATCH',
          headers: enTetesDemande({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ qualificationToken: jeton, fullName: r.nom.trim().slice(0, 120), company: r.maison.trim().slice(0, 120) }),
        });
      } catch { /* la demande reste enregistrée sans le nom de l'établissement */ }
      garderDemande({ id, jeton, prenom, activiteId: '', typeLibelle: '', segment: '', currentPMS: '', typeAutre: '', dejaDemo: true });
      if (!data.data.test) trackDemoLead(source);
      setEnvoye({ id, jeton });
    } catch {
      setErreur(textes.erreur);
    } finally {
      setEnvoi(false);
    }
  };

  const fait = (k: Cle) => fini || textes.etapes.findIndex((x) => x.k === k) < i;
  const vu = (k: Cle) => fait(k) || etape.k === k;
  const carteNom = vu('nom') && r.nom.trim() ? r.nom.trim() : '';
  const carteMaison = vu('maison') && r.maison.trim() ? r.maison.trim() : '';
  const carteEmail = vu('email') && r.email.trim() ? r.email.trim() : '';
  const carteTel = vu('tel') && r.tel.trim() ? `${dialDeIso(r.dialIso)} ${r.tel}` : '';

  const question = fini ? avec(textes.pret) : avec(etape.q);
  const priorites = apercu.problemes.map((t, k) => ({ k, t })).filter((x) => x.t);

  return (
    <section className="salon">
      <div className="wrap sal">
        <div className="conv">
          {envoye ? <Suite textes={textes.suivi} id={envoye.id} jeton={envoye.jeton} merci={avec(textes.merci)} onApercu={setApercu} /> : (<>
          <p className="eyebrow">{textes.surtitre}</p>
          <h1 ref={titre} tabIndex={-1} key={question} className="pop">{question}</h1>
          {i === 0 && !fini ? <p className="lead">{textes.aide}</p> : null}

          {!fini ? (
            <form onSubmit={suivant} noValidate>
              <label htmlFor="salon-champ">{etape.lab}</label>
              <div className="row">
                {etape.k === 'pays' ? (
                  <div className="row-pays">
                    <ChampPays id="salon-champ" valeur={r.paysIso} locale={locale} affichage="pays" libelle={etape.lab} textes={textes.paysTextes}
                      onChoisir={(iso) => setR((x) => ({ ...x, paysIso: iso, dialIso: iso, tel: formaterNumero(x.tel, iso) }))} />
                  </div>
                ) : etape.k === 'tel' ? (
                  <div className="row-tel">
                    <ChampPays id="salon-indicatif" valeur={r.dialIso} locale={locale} affichage="indicatif" libelle={textes.indicatif} textes={textes.paysTextes}
                      onChoisir={(iso) => setR((x) => ({ ...x, dialIso: iso, tel: formaterNumero(x.tel, iso) }))} />
                    <input ref={champ} id="salon-champ" type="tel" inputMode="tel" autoComplete="tel-national" placeholder={etape.ph}
                      value={r.tel} aria-invalid={erreur ? true : undefined}
                      onChange={(e) => setR((x) => ({ ...x, tel: formaterNumero(e.target.value, x.dialIso) }))} />
                  </div>
                ) : (
                  <input
                    ref={champ}
                    id="salon-champ"
                    key={etape.k}
                    type={etape.k === 'email' ? 'email' : 'text'}
                    autoComplete={etape.k === 'nom' ? 'name' : etape.k === 'maison' ? 'organization' : 'email'}
                    placeholder={etape.ph}
                    value={r[etape.k]}
                    aria-invalid={erreur ? true : undefined}
                    onChange={(e) => { const v = e.target.value; setR((x) => ({ ...x, [etape.k]: v })); }}
                  />
                )}
                <button className="btn" type="submit" disabled={!hydrate}>{textes.continuer}</button>
              </div>
              <p className="err" role="alert">{erreur}</p>
            </form>
          ) : (
            <div className="done">
              <label className="accord">
                <input type="checkbox" checked={accord} onChange={(e) => setAccord(e.target.checked)} aria-invalid={tente && !accord ? true : undefined} />
                <span>{textes.accord}</span>
              </label>
              {tente && !accord ? <p className="err" role="alert">{textes.accordErr}</p> : null}
              <button type="button" className="btn btn--grand" onClick={envoyer} disabled={envoi || !hydrate}>{envoi ? textes.envoi : textes.envoyer}</button>
              <button type="button" className="btn btn--ligne" onClick={modifier} disabled={envoi}>{textes.modifier}</button>
              <p className="small">{textes.mention}</p>
              <p className="err" role="alert">{erreur}</p>
            </div>
          )}

          <div className="dots" aria-hidden="true">
            {textes.etapes.map((x, k) => <i key={x.k} className={fini || k <= i ? 'on' : undefined} />)}
          </div>
          </>)}
        </div>

        <div className="scene" onPointerMove={pencher} onPointerLeave={redresser}>
          <div className="flotte">
            <div className={fini ? 'invite sealed' : 'invite'}>
              <div className="seal" aria-hidden="true"><SojoriMark size={46} /></div>
              {apercu.termine ? <p className="recue">✓ {textes.carte.recue}</p> : null}
              <p className="k">{textes.carte.k}</p>
              <p className="for">{textes.carte.pour}</p>
              <p className={carteNom ? 'name' : 'name ghost'}>{carteNom || textes.carte.nom}</p>
              <p className={carteMaison ? 'house' : 'house ghost'}>{carteMaison || textes.carte.maison}</p>
              {apercu.type ? <p className="genre">{apercu.type}</p> : null}
              <div className="rule" />
              {priorites.length ? (
                <>
                  <p className="prog-t">{textes.carte.priorites}</p>
                  <ol className="prog prog--vos">{priorites.map((x) => <li key={x.k}><b>{x.t}</b></li>)}</ol>
                </>
              ) : (
                <>
                  <p className="prog-t">{textes.carte.programme}</p>
                  <ol className="prog">{textes.carte.points.map((x) => <li key={x.t}><b>{x.t}</b><span>{x.d}</span></li>)}</ol>
                </>
              )}
              {apercu.raison ? <p className="quand"><span>{textes.carte.maintenant}</span> {apercu.raison}</p> : null}
              <div className="rule" />
              <p className="contact">
                <span className={carteEmail ? undefined : 'ghost'}><bdi dir="ltr">{carteEmail || textes.carte.email}</bdi></span>
                <span className={carteTel ? undefined : 'ghost'}><bdi dir="ltr">{carteTel || textes.carte.tel}</bdi></span>
              </p>
              <p className="sign">{textes.carte.signe}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
