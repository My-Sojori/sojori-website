import type { ReactNode } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { EcranCaisse, EcranCalendrier, EcranEquipes, EcranMessages } from '../accueil/Ecrans';

type Solution = { id: string; groupe: string; titre: string; texte: string; points: string[]; ecran: string; lien?: string };
type Table = { titre: string; info: string; colonnes: string[]; lignes: string[][] };

function Barre({ titre, info }: { titre: string; info: string }) {
  return <div className="v-top"><span className="m" /><span>{titre}</span><span className="r">{info}</span></div>;
}

/* Écrans d'illustration propres aux fiches (les autres viennent du carrousel de l'accueil). Données d'exemple, aucune donnée client. */

async function EcranCanaux() {
  const t = await getTranslations('site.plateforme.solutions.ecrans');
  const x = t.raw('canaux') as Table & { etat: string; evenement: string };
  return (
    <>
      <Barre titre={x.titre} info={x.info} />
      <div className="v-body">
        <table className="mini-table">
          <thead><tr>{x.colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{x.lignes.map((l) => <tr key={l[0]}>{l.map((c, k) => <td key={k}>{k === 0 ? c : <span className="dispo">{c}</span>}</td>)}</tr>)}</tbody>
        </table>
        <div className="al"><span className="pill p-gold">{x.etat}</span><span>{x.evenement}</span></div>
      </div>
    </>
  );
}

async function EcranSite() {
  const t = await getTranslations('site.plateforme.solutions.ecrans.site');
  const dates = t.raw('dates') as string[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body mini-site">
        <div className="mini-site__photo"><b>{t('hotel')}</b><span className="pill p-ink">{t('offre')}</span></div>
        <div className="mini-site__resa">
          <div><small>{t('arrivee')}</small><b>{dates[0]}</b></div>
          <div><small>{t('depart')}</small><b>{dates[1]}</b></div>
          <div><small>&nbsp;</small><b>{t('voyageurs')}</b></div>
          <span className="pill p-gold">{t('bouton')}</span>
        </div>
      </div>
    </>
  );
}

async function EcranBorne() {
  const t = await getTranslations('site.plateforme.solutions.ecrans.borne');
  const etapes = t.raw('etapes') as string[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body mini-borne">
        <div className="mini-borne__ecran">
          <b>{t('bienvenue')}</b>
          <ol>{etapes.map((e, k) => <li key={e}><span>{k + 1}</span>{e}</li>)}</ol>
          <span className="pill p-gold">{t('bouton')}</span>
        </div>
      </div>
    </>
  );
}

async function EcranStocks() {
  const t = await getTranslations('site.plateforme.solutions.ecrans');
  const x = t.raw('stocks') as Table;
  return (
    <>
      <Barre titre={x.titre} info={x.info} />
      <div className="v-body">
        <table className="mini-table">
          <thead><tr>{x.colonnes.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{x.lignes.map((l) => (
            <tr key={l[0]}>{l.map((c, k) => <td key={k}>{k === 3 && c !== '—' ? <span className="pill p-gold">{c}</span> : c}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
    </>
  );
}

async function EcranPaiement() {
  const t = await getTranslations('site.plateforme.solutions.ecrans.paiement');
  const fil = t.raw('fil') as { de: 'client' | 'hotel' | 'lien'; texte: string }[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <div className="mini-chat">
          {fil.map((m, k) => <span key={k} className={`b b--${m.de}`}>{m.texte}</span>)}
        </div>
        <span className="pill p-ok" style={{ alignSelf: 'flex-start' }}>{t('note')}</span>
      </div>
    </>
  );
}

async function EcranFinance() {
  const t = await getTranslations('site.plateforme.solutions.ecrans.finance');
  const kpis = t.raw('kpis') as string[];
  const valeurs = t.raw('valeurs') as string[];
  return (
    <>
      <Barre titre={t('titre')} info={t('info')} />
      <div className="v-body">
        <div className="kp">{kpis.map((k, i) => <div key={k}>{k}<b>{valeurs[i]}</b></div>)}</div>
        <div className="bars" aria-hidden="true">{[30, 42, 38, 55, 61, 58, 72, 66, 80, 76, 84, 90].map((h, i) => <i key={i} className={i > 8 ? 'g' : undefined} style={{ height: `${h}%` }} />)}</div>
        <small className="mini-legende">{t('legende')}</small>
      </div>
    </>
  );
}

const ECRANS: Record<string, () => Promise<ReactNode>> = {
  calendrier: EcranCalendrier, canaux: EcranCanaux, site: EcranSite, borne: EcranBorne, caisse: EcranCaisse,
  stocks: EcranStocks, messages: EcranMessages, paiement: EcranPaiement, equipes: EcranEquipes, finance: EcranFinance,
};

/** « Les solutions en détail » : une fiche par raccourci du menu « Nos solutions », avec son écran d'illustration et son ancre. */
export async function Solutions() {
  const t = await getTranslations('site.plateforme.solutions');
  const liste = t.raw('liste') as Solution[];
  return (
    <section className="sec" id="solutions">
      <div className="wrap">
        <div className="tete">
          <p className="eyebrow">{t('surtitre')}</p>
          <h2>{t('titre')}</h2>
          <p className="lead">{t('texte')}</p>
        </div>
        <div className="solutions">
          {liste.map((s, k) => {
            const Ecran = ECRANS[s.ecran];
            return (
              <article key={s.id} id={s.id} className={k % 2 ? 'solution solution--inverse' : 'solution'}>
                <div className="solution__texte">
                  <p className="eyebrow">{s.groupe}</p>
                  <h3>{s.titre}</h3>
                  <p>{s.texte}</p>
                  <ul className="chk">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
                  {s.lien ? <Link className="go" href={s.lien as '/pms'} prefetch={false}>{t('enSavoirPlus')} →</Link> : null}
                </div>
                <figure className="screen screen--mini">
                  <div className="mon"><div className="view">{Ecran ? <Ecran /> : null}</div></div>
                  <figcaption>{s.ecran === 'caisse' ? t('capReelle') : t('capIllustrative')}</figcaption>
                </figure>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
