import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { getTranslations } from 'next-intl/server';
import { Bouton, Carte, Etiquette, Section, TeteSection } from '../ui';
import { Faq, type Question } from '../Faq';
import { VideoAccueil } from './VideoAccueil';
import { Etages, type Etage } from './Etages';
import { Benefices, type Benefice } from './Benefices';
import { Vues, type Vue } from './Vues';
import { EcranCaisse, EcranCalendrier, EcranEquipes, EcranMessages, EcranSalle, EcranWhatsapp } from './Ecrans';

type Ligne = { tag: 'ia' | 'equipe' | 'sojori'; label: string; texte: string };
type Bloc = { titre: string; texte: string };

/** Le symbole Sojori à l'encre, posé sur le dégradé or de la troisième génération. */
function MarqueEncre() {
  return (
    <svg className="mark" width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="17" stroke="#14110A" strokeWidth="2" strokeDasharray="3 4" opacity=".5" />
      <circle cx="20" cy="20" r="11" stroke="#14110A" strokeWidth="1.5" opacity=".6" />
      <path d="M 12 26 Q 20 26 20 20 Q 20 14 28 14" stroke="#14110A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="20" r="2.5" fill="#14110A" />
    </svg>
  );
}

/** Page d'accueil claire, dans l'ordre de la maquette validée « Sojori-Accueil-Orchestration ». */
export async function Accueil() {
  const t = await getTranslations('site.accueil');
  const c = await getTranslations('site.commun');
  const demander = c('demander');

  const legende = t.raw('hero.legende') as Ligne[];
  const gens = t.raw('generations.items') as { k: string; titre: string; texte: string }[];
  const vues = t.raw('vues.liste') as Vue[];
  const trio = t.raw('relie.trio') as Bloc[];
  const agents = t.raw('relie.agents') as string[];
  const modes = t.raw('relie.modes') as (Bloc & { tag: 'ia' | 'equipe'; label: string })[];
  const pourQui = t.raw('pourQui.items') as (Bloc & { id: string })[];
  const commencer = t.raw('commencer.items') as Bloc[];

  return (
    <>
      {/* 1. Premier écran */}
      <div className="wrap hero">
        <div className="hero-copy">
          <p className="eyebrow">{t('hero.surtitre')}</p>
          <h1>{t('hero.titre')}</h1>
          <p className="hero-sub">{t('hero.texte')}</p>
          <ul className="legend">
            {legende.map((l) => <li key={l.tag}><Etiquette type={l.tag}>{l.label}</Etiquette><span>{l.texte}</span></li>)}
          </ul>
          <div className="actions">
            <Bouton href="/demo">{demander}</Bouton>
            <a className="btn btn--ligne" href="#etages">{t('hero.etages')}</a>
          </div>
          <p className="stack">{t('hero.pile')}</p>
        </div>
        <VideoAccueil film={t('hero.film')} aria={t('hero.videoAria')} legende={t('hero.videoLegende')} lire={t('hero.lire')} arreter={t('hero.arreter')} couperSon={t('hero.couperSon')} activerSon={t('hero.activerSon')} />
      </div>

      {/* Preuve tout de suite après la promesse : témoignage Nommos (seul client cité, avec son accord) */}
      <Section id="clients">
        <p className="eyebrow">{t('clients.surtitre')}</p>
        <h2 className="sec-titre">{t('clients.titre')}</h2>
        <div className="proofs">
          <figure className="quote">
            <blockquote>{t('clients.citation')}</blockquote>
            <figcaption><b>{t('clients.auteur')}</b> · {t('clients.role')}<br />{t('clients.lieu')}</figcaption>
          </figure>
          <div className="ref">
            <div className="logo-box">
              <Image src="/site/nommos-logo.png" alt={t('clients.logoAlt')} width={472} height={82} sizes="320px" />
            </div>
            <p className="big">{t('clients.nom')}</p>
            <p>{t('clients.texte')}</p>
            <Link className="go" href="/clients/nommos-beach-resort" prefetch={false}>{t('clients.lien')} →</Link>
          </div>
        </div>
      </Section>

      {/* Ce que Sojori change pour votre maison : quatre onglets (revenus, équipes, clients, réservations directes) */}
      <Section id="benefices">
        <TeteSection surtitre={t('benefices.surtitre')} titre={t('benefices.titre')} />
        <Benefices liste={t.raw('benefices.liste') as Benefice[]} exemple={t('benefices.exemple')} legende={t('benefices.legende')} />
      </Section>

      {/* 3. L'hôtel à sept étages */}
      <Section id="etages" alt>
        <TeteSection surtitre={t('etages.surtitre')} titre={t('etages.titre')} texte={t('etages.texte')} large />
        <Etages
          etages={t.raw('etages.liste') as Etage[]}
          libelles={{ etage: t('etages.etage'), ia: c('ia'), equipe: c('equipe'), resultat: c('resultat'), demander }}
        />
      </Section>

      {/* 4. Les vues du produit */}
      <Section id="sejour">
        <TeteSection surtitre={t('vues.surtitre')} titre={t('vues.titre')} texte={t('vues.texte')} large />
        <Vues
          vues={vues}
          ecrans={[<EcranSalle key="s" />, <EcranCalendrier key="c" />, <EcranMessages key="m" />, <EcranCaisse key="k" />, <EcranWhatsapp key="w" />, <EcranEquipes key="e" />]}
          libelles={{ groupe: t('vues.groupe'), precedente: t('vues.precedente'), suivante: t('vues.suivante'), dansLeParcours: t('vues.dansLeParcours'), illustrative: t('vues.illustrative') }}
        />
      </Section>

      {/* 2. Les trois générations */}
      <Section id="generation" trait>
        <p className="eyebrow">{t('generations.surtitre')}</p>
        <h2 className="sec-titre">{t('generations.titre')}</h2>
        <div className="gens">
          {gens.map((g, k) => (
            <article key={g.k} className={k === 2 ? 'gen gen--now' : 'gen'}>
              {k === 2 ? <MarqueEncre /> : null}
              <span className="big" aria-hidden="true">{k + 1}</span>
              <p className="k">{g.k}</p>
              <h3>{g.titre}</h3>
              <p>{g.texte}</p>
            </article>
          ))}
        </div>
        <p className="climb"><span>{t('generations.avant')}</span><i aria-hidden="true" /><span>{t('generations.apres')}</span></p>
      </Section>

      {/* 5. Ce qui change quand tout est relié, les agents, les deux modes */}
      <Section id="plateforme" alt>
        <p className="eyebrow">{t('relie.surtitre')}</p>
        <h2 className="sec-titre" style={{ maxWidth: '18ch' }}>{t('relie.titre')}</h2>
        <div className="trio">
          {trio.map((b) => <article key={b.titre}><h3>{b.titre}</h3><p>{b.texte}</p></article>)}
        </div>
        <ul className="agents" aria-label={t('relie.agentsAria')}>
          {agents.map((a) => <li key={a} className="chip"><b aria-hidden="true" />{a}</li>)}
        </ul>
        <div className="modes">
          {modes.map((m) => (
            <Carte key={m.label}>
              <Etiquette type={m.tag}>{m.label}</Etiquette>
              <h3>{m.titre}</h3>
              <p>{m.texte}</p>
            </Carte>
          ))}
        </div>
      </Section>

      {/* 6. À qui s'adresse Sojori */}
      <Section className="who">
        <p className="eyebrow">{t('pourQui.surtitre')}</p>
        <h2 className="sec-titre">{t('pourQui.titre')}</h2>
        <div className="grille grille--4">
          {pourQui.map((w) => (
            <Carte key={w.id} id={w.id} creme href={{ pathname: '/etablissements', hash: w.id }}>
              <h3>{w.titre}</h3>
              <p>{w.texte}</p>
              <span className="go">{t('pourQui.voir')}</span>
            </Carte>
          ))}
        </div>
      </Section>

      {/* 7. Deux façons de commencer */}
      <Section alt>
        <p className="eyebrow">{t('commencer.surtitre')}</p>
        <h2 className="sec-titre">{t('commencer.titre')}</h2>
        <div className="grille grille--2">
          {commencer.map((b) => <Carte key={b.titre}><h3>{b.titre}</h3><p>{b.texte}</p></Carte>)}
        </div>
      </Section>

      {/* Questions fréquentes (référencement et moteurs de réponse : FAQPage JSON-LD) */}
      <Faq id="faq" surtitre={t('faq.surtitre')} titre={t('faq.titre')} items={t.raw('faq.items') as Question[]} />

      {/* 9. Appel final vers le salon privé */}
      <section className="final">
        <div className="wrap">
          <h2>{t('final.titre')}</h2>
          <p className="lead">{t('final.texte')}</p>
          <Bouton href="/demo" grand>{demander}</Bouton>
        </div>
      </section>
    </>
  );
}
