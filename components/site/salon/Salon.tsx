'use client';

import { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/routing';
import { SojoriMark } from '@/components/Logo';
import { ChampPays } from '@/components/refonte/ChampPays';
import { EMAIL, champsIdentite, paysInitial } from '@/lib/refonte/identiteDemande';
import { dialDeIso, formaterNumero } from '@/lib/refonte/pays';
import { normalizeDemoBackendResponse, demoResponseErrorMessage } from '@/lib/demoApiResponse';
import { enTetesDemande } from '@/lib/demoTest';
import { trackDemoLead } from '@/lib/analytics';
import { garderDemande } from '@/lib/refonte/demandeEnCours';
import { useHydrate } from '@/lib/useHydrate';

const DEMO_API = '/api/v1/demo';

type Cle = 'nom' | 'maison' | 'pays' | 'email' | 'tel';
type Etape = { k: Cle; q: string; lab: string; ph: string; err: string };
export type TextesSalon = {
  surtitre: string; aide: string; continuer: string; etapes: Etape[]; indicatif: string;
  paysTextes: { search: string; none: string; close: string };
  pret: string; accord: string; accordErr: string; envoyer: string; envoi: string; modifier: string; mention: string; erreur: string;
  merci: string; suite: string; offre: string;
  carte: { k: string; pour: string; nom: string; maison: string; programme: string; points: { t: string; d: string }[]; email: string; tel: string; signe: string };
};

type Reponses = { nom: string; maison: string; paysIso: string; dialIso: string; email: string; tel: string };

const valide: Record<Cle, (r: Reponses) => boolean> = {
  nom: (r) => r.nom.trim().length >= 3,
  maison: (r) => r.maison.trim().length >= 2,
  pays: (r) => Boolean(r.paysIso),
  email: (r) => EMAIL.test(r.email.trim()),
  tel: (r) => r.tel.replace(/\D/g, '').length >= 8,
};

/**
 * Le salon privé : la demande de démo en conversation (nom, établissement, pays, e-mail, téléphone), avec le carton d'invitation
 * qui se compose à mesure. L'envoi crée la demande dans le CRM (même circuit que l'ancien /demo : POST /api/v1/demo/request),
 * puis y ajoute le nom de l'établissement (PATCH …/qualify, comme le fait /offre). `?test=1` : mode test, rien ne part au CRM.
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
  const [envoye, setEnvoye] = useState(false);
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
      setEnvoye(true);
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

  const question = envoye ? avec(textes.merci) : fini ? avec(textes.pret) : avec(etape.q);

  return (
    <section className="salon">
      <div className="wrap sal">
        <div className="conv">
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
          ) : envoye ? (
            <div className="done">
              <p className="lead">{textes.suite}</p>
              <Link className="btn btn--ligne" href="/offre" prefetch={false}>{textes.offre}</Link>
            </div>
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
        </div>

        <div className="scene">
          <div className={fini ? 'invite sealed' : 'invite'}>
            <div className="seal" aria-hidden="true"><SojoriMark size={46} /></div>
            <p className="k">{textes.carte.k}</p>
            <p className="for">{textes.carte.pour}</p>
            <p className={carteNom ? 'name' : 'name ghost'}>{carteNom || textes.carte.nom}</p>
            <p className={carteMaison ? 'house' : 'house ghost'}>{carteMaison || textes.carte.maison}</p>
            <div className="rule" />
            <p className="prog-t">{textes.carte.programme}</p>
            <ol className="prog">{textes.carte.points.map((x) => <li key={x.t}><b>{x.t}</b><span>{x.d}</span></li>)}</ol>
            <div className="rule" />
            <p className="contact">
              <span className={carteEmail ? undefined : 'ghost'}><bdi dir="ltr">{carteEmail || textes.carte.email}</bdi></span>
              <span className={carteTel ? undefined : 'ghost'}><bdi dir="ltr">{carteTel || textes.carte.tel}</bdi></span>
            </p>
            <p className="sign">{textes.carte.signe}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
