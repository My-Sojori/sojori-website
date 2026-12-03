import { getTranslations } from 'next-intl/server';
import { Bouton, Carte, Etiquette } from '../ui';
import { Onglets } from './Onglets';

type Segment = { id: string; titre: string; accroche: string; items: { titre: string; texte: string }[]; depart: string };

/** « À qui s'adresse Sojori » : quatre onglets (palaces, resorts, riads, autres), maquette « Sojori-Etablissements ». */
export async function Etablissements() {
  const t = await getTranslations('site.etablissements');
  const c = await getTranslations('site.commun');
  const segments = t.raw('segments') as Segment[];

  return (
    <>
      <Onglets
        ids={segments.map((s) => s.id)}
        libelles={segments.map((s) => s.titre)}
        aria={t('ongletsAria')}
        entete={
          <div className="tete tete--onglets">
            <p className="eyebrow">{t('surtitre')}</p>
            <h1>{t('titre')}</h1>
            <p className="lead">{t('texte')}</p>
          </div>
        }
        segments={segments.map((s) => (
          <article key={s.id} id={s.id} className="seg">
            <div className="tete">
              <p className="eyebrow">{t('pour')}</p>
              <h2>{s.titre}</h2>
              <p className="lead lead--encre">{s.accroche}</p>
            </div>
            <div className="grille grille--cartes">
              {s.items.map((b) => <Carte key={b.titre}><h3>{b.titre}</h3><p>{b.texte}</p></Carte>)}
            </div>
            <div className="start">
              <Etiquette type="ia">{t('depart')}</Etiquette>
              <p>{s.depart}</p>
              <Bouton href="/demo">{c('demander')}</Bouton>
            </div>
          </article>
        ))}
      />

      <section className="final">
        <div className="wrap">
          <h2>{t('final.titre')}</h2>
          <Bouton href="/demo" grand>{c('salon')}</Bouton>
        </div>
      </section>
    </>
  );
}
