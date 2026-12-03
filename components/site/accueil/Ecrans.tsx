import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

/* Les six écrans du carrousel. Cinq sont des vues illustratives dessinées (noms et données d'exemple, la légende le dit) ;
   la caisse est une capture réelle. À remplacer par de vraies captures (« La salle » en mode Présentation, journée simulée). */

type Agent = { f: string; nom: string; fait: string; auto: boolean };
type Resa = { k: string; de: number; a: number; qui: string };
type Groupe = { nom: string; chambres: { nom: string; resas: Resa[] }[] };
type Fil = { k: string; canal: string; qui: string; texte: string };
type Tache = { ou: string; quoi: string; etat: 'fait' | 'cours' | 'attente'; label: string };

function Barre({ titre, info }: { titre: string; info: string }) {
  return <div className="v-top"><span className="m" /><span>{titre}</span><span className="r">{info}</span></div>;
}

export async function EcranSalle() {
  const t = await getTranslations('site.accueil.vues.ecrans.salle');
  const familles = t.raw('familles') as Record<string, string>;
  const agents = t.raw('agents') as Agent[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <div className="lg">{Object.entries(familles).map(([k, v]) => <span key={k}><i className={`f-${k}`} />{v}</span>)}</div>
        <div className="agx">
          {agents.map((a) => (
            <div key={a.nom} className="agc">
              <span className="hd"><i className={`f-${a.f}`} /><b>{a.nom}</b></span>
              <small>{a.fait}</small>
              <span className="md"><em>{a.auto ? t('auto') : t('manuel')}</em><span className={a.auto ? 'sw on' : 'sw'} /></span>
            </div>
          ))}
          <div className="agc you">
            <span className="hd"><b>{t('vous.nom')}</b></span>
            <small>{t('vous.fait')}</small>
            <span className="md"><em>{t('vous.action')}</em><span aria-hidden="true">→</span></span>
          </div>
        </div>
      </div>
    </>
  );
}

export async function EcranCalendrier() {
  const t = await getTranslations('site.accueil.vues.ecrans.calendrier');
  const canaux = t.raw('canaux') as Record<string, string>;
  const jours = t.raw('jours') as string[];
  const groupes = t.raw('groupes') as Groupe[];
  // Du jeudi 3 au mercredi 16 : week-ends aux colonnes 3-4 et 10-11 (index 2, 3, 9, 10).
  const weekEnd = new Set([2, 3, 9, 10]);
  let ligne = 2;
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <div className="lg">{Object.entries(canaux).map(([k, v]) => <span key={k}><i className={`k-${k}`} />{v}</span>)}</div>
        <div className="cal2">
          <span />
          {jours.map((j, k) => (
            <span key={k} className={['dy', k === 0 ? 'td' : '', weekEnd.has(k) ? 'we' : ''].filter(Boolean).join(' ')}><small>{j}</small>{k + 3}</span>
          ))}
          {groupes.flatMap((g) => {
            const out = [<span key={`g-${g.nom}`} className="gp" style={{ gridRow: ligne++ }}>{g.nom} <small>· {g.chambres.length}</small></span>];
            for (const c of g.chambres) {
              const row = ligne++;
              out.push(<span key={`r-${c.nom}`} className="rm" style={{ gridRow: row }}>{c.nom}</span>);
              for (const r of c.resas) out.push(<span key={`b-${c.nom}-${r.de}`} className={`bk k-${r.k}`} style={{ gridRow: row, gridColumn: `${r.de}/${r.a}` }}>{r.qui}</span>);
            }
            return out;
          })}
        </div>
      </div>
    </>
  );
}

export async function EcranMessages() {
  const t = await getTranslations('site.accueil.vues.ecrans.messages');
  const fils = t.raw('fils') as Fil[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <div className="mx">
          <div className="ls">
            {fils.map((f, k) => (
              <div key={k} className={k === 0 ? 'cv sel' : 'cv'}><span className={`pill k-${f.k}`}>{f.canal}</span><b>{f.qui}</b><small>{f.texte}</small></div>
            ))}
          </div>
          <div className="dt">
            <span className="pill k-e" style={{ alignSelf: 'flex-start' }}>{t('detail.etiquette')}</span>
            <b className="objet">{t('detail.objet')}</b>
            <small>{t('detail.texte')}</small>
            <div className="al"><span className="pill p-gold">{t('detail.iaTag')}</span><span>{t('detail.ia')}</span><span className="go">{t('detail.iaSuite')}</span></div>
            <div className="al al--blanc"><span className="pill p-ink">{t('detail.equipeTag')}</span><span>{t('detail.equipe')}</span></div>
          </div>
        </div>
      </div>
    </>
  );
}

export async function EcranCaisse() {
  const t = await getTranslations('site.accueil.vues.ecrans.caisse');
  return <Image src="/site/caisse-reglement.jpg" alt={t('alt')} width={1280} height={800} sizes="(max-width: 860px) 100vw, 700px" loading="eager" />;
}

/** WhatsApp : les chiffres de la maquette (messages traités, taux, délai, montant encaissé) sont retirés — aucun chiffre de résultat inventé. */
export async function EcranWhatsapp() {
  const t = await getTranslations('site.accueil.vues.ecrans.whatsapp');
  const items = t.raw('items') as string[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <p className="wa-titre">{t('liste')}</p>
        <ul className="wa">{items.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </>
  );
}

export async function EcranEquipes() {
  const t = await getTranslations('site.accueil.vues.ecrans.equipes');
  const taches = t.raw('taches') as Tache[];
  const pill = { fait: 'p-ok', cours: 'p-gold', attente: 'p-soft' } as const;
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <ul className="tasks">
          {taches.map((x) => <li key={x.ou}><b>{x.ou}</b><span>{x.quoi}</span><span className={`pill ${pill[x.etat]}`}>{x.label}</span></li>)}
        </ul>
      </div>
    </>
  );
}
