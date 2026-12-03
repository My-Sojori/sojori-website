import { getTranslations } from 'next-intl/server';
import { Bouton, Carte, Etiquette, Section, TeteSection } from '../ui';
import { Solutions } from './Solutions';

type Bloc = { titre: string; texte: string };
type Agent = { a: string; nom: string; texte: string };

/** « Nos solutions » : le socle, votre PMS, la tarification, les agents, le contrôle, WhatsApp, l'offre (maquette « Sojori-Plateforme »). */
export async function Plateforme() {
  const t = await getTranslations('site.plateforme');
  const c = await getTranslations('site.commun');

  const couches = t.raw('hero.couches') as (Bloc & { note?: string })[];
  const semaine = t.raw('tarification.semaine') as { j: string; n: string; h: number }[];
  const groupes = t.raw('agents.groupes') as { titre: string; items: Agent[] }[];
  const controle = t.raw('controle.items') as (Bloc & { tag: 'ia' | 'equipe' | 'sojori'; label: string })[];
  const whatsapp = t.raw('whatsapp.items') as (Bloc & { qui: string })[];

  return (
    <>
      <section className="sec sec--haut">
        <div className="wrap pl-hero">
          <div className="hero-copy">
            <p className="eyebrow">{t('hero.surtitre')}</p>
            <h1>{t('hero.titre')}</h1>
            <p className="lead">{t('hero.texte')}</p>
            <div className="actions">
              <Bouton href="/demo">{c('demander')}</Bouton>
              <a className="btn btn--ligne" href="#socle">{t('hero.socle')}</a>
            </div>
          </div>
          <div className="pile" role="img" aria-label={t('hero.schemaAria')}>
            {couches.map((x, k) => (
              <div key={x.titre} className={`slab s${k + 1}`} aria-hidden="true">
                <b>{x.titre}</b><span>{x.texte}</span>{x.note ? <em>{x.note}</em> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Section id="socle" alt>
        <TeteSection surtitre={t('socle.surtitre')} titre={t('socle.titre')} texte={t('socle.texte')} large />
        <div className="grille grille--cartes">
          {(t.raw('socle.items') as Bloc[]).map((b) => <Carte key={b.titre}><h3>{b.titre}</h3><p>{b.texte}</p></Carte>)}
        </div>
      </Section>

      <Solutions />

      <Section id="votre-pms">
        <div className="two">
          <TeteSection surtitre={t('votrePms.surtitre')} titre={t('votrePms.titre')} texte={t('votrePms.texte')} large />
          <div className="pile-cartes">
            {(t.raw('votrePms.items') as Bloc[]).map((b) => <Carte key={b.titre}><h3>{b.titre}</h3><p>{b.texte}</p></Carte>)}
          </div>
        </div>
      </Section>

      <Section id="tarification" alt>
        <div className="two">
          <div className="tete">
            <p className="eyebrow">{t('tarification.surtitre')}</p>
            <h2>{t('tarification.titre')}</h2>
            <ul className="chk">{(t.raw('tarification.points') as string[]).map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
          <div className="pile-cartes">
            <div className="week" role="img" aria-label={t('tarification.semaineAria')}>
              {semaine.map((d) => (
                <div key={d.j} aria-hidden="true"><i style={{ height: `${d.h}%` }} /><b>{d.j}</b><span>{d.n}</span></div>
              ))}
            </div>
            <div className="carte carte--or">
              <Etiquette type="ia">{t('tarification.carte.tag')}</Etiquette>
              <h3>{t('tarification.carte.titre')}</h3>
              <p>{t('tarification.carte.texte')}</p>
              <div className="faux-boutons" aria-hidden="true">
                <span className="btn btn--petit">{t('tarification.carte.approuver')}</span>
                <span className="btn btn--ligne btn--petit">{t('tarification.carte.ajuster')}</span>
              </div>
              <p className="note">{c('illustratif')}</p>
            </div>
          </div>
        </div>
      </Section>

      <Section id="agents">
        <TeteSection surtitre={t('agents.surtitre')} titre={t('agents.titre')} texte={t('agents.texte')} large />
        {groupes.map((g) => (
          <div key={g.titre} className="groupe-agents">
            <h3>{g.titre}</h3>
            <div className="grille grille--agents">
              {g.items.map((a) => (
                <Carte key={a.nom}>
                  <Etiquette type="sojori">{t('agents.parleA')} {a.a}</Etiquette>
                  <h3>{a.nom}</h3>
                  <p>{a.texte}</p>
                </Carte>
              ))}
            </div>
          </div>
        ))}
      </Section>

      <Section id="controle" alt>
        <TeteSection surtitre={t('controle.surtitre')} titre={t('controle.titre')} large />
        <div className="grille grille--3">
          {controle.map((x) => (
            <Carte key={x.label}><Etiquette type={x.tag}>{x.label}</Etiquette><h3>{x.titre}</h3><p>{x.texte}</p></Carte>
          ))}
        </div>
      </Section>

      <Section id="whatsapp">
        <TeteSection surtitre={t('whatsapp.surtitre')} titre={t('whatsapp.titre')} texte={t('whatsapp.texte')} large />
        <div className="grille grille--cartes">
          {whatsapp.map((x) => (
            <Carte key={x.qui}><Etiquette type="sojori">{x.qui}</Etiquette><h3>{x.titre}</h3><p>{x.texte}</p></Carte>
          ))}
        </div>
      </Section>

      <Section id="offre" alt>
        <TeteSection surtitre={t('offre.surtitre')} titre={t('offre.titre')} large />
        <ol className="steps">
          {(t.raw('offre.items') as Bloc[]).map((b, k) => (
            <li key={b.titre}><b aria-hidden="true">{k + 1}</b><h3>{b.titre}</h3><p>{b.texte}</p></li>
          ))}
        </ol>
      </Section>

      <section className="final">
        <div className="wrap">
          <h2>{t('final.titre')}</h2>
          <p className="lead">{t('final.texte')}</p>
          <Bouton href="/demo" grand>{c('salon')}</Bouton>
        </div>
      </section>
    </>
  );
}
