import type { ComponentProps, ReactNode } from 'react';
import { Link } from '@/i18n/routing';

/** Langues dont les pages claires sont traduites (`messages/site/<langue>.json`). Les autres gardent l'ancienne version. */
export const LANGUES_CLAIRES: readonly string[] = ['fr'];
export const estClaire = (locale: string) => LANGUES_CLAIRES.includes(locale);

type Href = ComponentProps<typeof Link>['href'];

/** Bouton or (plein) ou contour, toujours un lien. */
export function Bouton({ href, children, variante = 'plein', grand = false }: { href: Href; children: ReactNode; variante?: 'plein' | 'ligne'; grand?: boolean }) {
  const cls = ['btn', variante === 'ligne' ? 'btn--ligne' : '', grand ? 'btn--grand' : ''].filter(Boolean).join(' ');
  return <Link href={href} className={cls} prefetch={false}>{children}</Link>;
}

/** Section pleine largeur, contenu centré à 1160 px. `alt` : fond crème. */
export function Section({ id, alt = false, trait = false, className, children }: { id?: string; alt?: boolean; trait?: boolean; className?: string; children: ReactNode }) {
  const cls = ['sec', alt ? 'sec--alt' : '', trait ? 'sec--trait' : '', className ?? ''].filter(Boolean).join(' ');
  return <section id={id} className={cls}><div className="wrap">{children}</div></section>;
}

/** Surtitre doré puis titre de section. */
export function TeteSection({ surtitre, titre, texte, large = false }: { surtitre: string; titre: string; texte?: string; large?: boolean }) {
  return (
    <div className="tete">
      <p className="eyebrow">{surtitre}</p>
      <h2 className={large ? undefined : 'sec-titre'}>{titre}</h2>
      {texte ? <p className="lead">{texte}</p> : null}
    </div>
  );
}

/** Carte blanche (ou crème) ; avec `href`, toute la carte est un lien. */
export function Carte({ href, creme = false, id, children }: { href?: Href; creme?: boolean; id?: string; children: ReactNode }) {
  const cls = creme ? 'carte carte--creme' : 'carte';
  if (href) return <Link id={id} href={href} className={cls} prefetch={false}>{children}</Link>;
  return <article id={id} className={cls}>{children}</article>;
}

/** Étiquette « qui fait quoi » : IA (or), Votre équipe (encre), Sojori relie / Résultat (or pâle). */
export function Etiquette({ type, children }: { type: 'ia' | 'equipe' | 'sojori'; children: ReactNode }) {
  return <span className={`tag tag--${type}`}>{children}</span>;
}
