import frMessages from '@/messages/fr.json';
import enMessages from '@/messages/en.json';
import frSite from '@/messages/site/fr.json';
import enSite from '@/messages/site/en.json';

/**
 * llms-full.txt : les pages claires (accueil, solutions, établissements) et les guides en Markdown, en français puis en anglais, pour les moteurs de réponse.
 * Généré à partir des mêmes messages que la page : le texte ne diverge jamais. Aucun prix.
 */
export const dynamic = 'force-static';

type PageSeo = { title: string; answer: string; sections: { title: string; text?: string; points?: string[] }[]; faq: { q: string; a: string }[] };
type Pages = Record<string, PageSeo | unknown>;
const PAGES = ['pmsMaroc', 'conciergerieMaroc', 'agents', 'checkin', 'fichePolice', 'factureElectronique']; // le guide de la taxe de séjour reste hors llms tant qu'il a des « à confirmer »
const URLS: Record<string, string> = { pmsMaroc: 'pms-maroc', conciergerieMaroc: 'conciergerie-maroc', agents: 'agents', checkin: 'check-in-whatsapp', fichePolice: 'fiche-de-police-maroc', factureElectronique: 'facture-electronique-maroc', taxeSejour: 'taxe-de-sejour-maroc' };

function pagesDeRecherche(lang: 'fr' | 'en', pages: Pages): string {
  const L: string[] = [];
  PAGES.forEach((id) => {
    const p = pages[id] as PageSeo;
    L.push(`## ${p.title}`, '', `Source : https://sojori.com/${lang}/${URLS[id]}`, '', p.answer, '');
    p.sections.forEach((s) => {
      L.push(`### ${s.title}`, '');
      if (s.text) L.push(s.text, '');
      (s.points ?? []).forEach((x) => L.push(`- ${x}`));
      if (s.points) L.push('');
    });
    p.faq.forEach((x) => L.push(`### ${x.q}`, '', x.a, ''));
  });
  return L.join('\n');
}

type Bloc = { titre: string; texte: string };
type Site = {
  accueil: {
    meta: { description: string };
    hero: { titre: string; texte: string };
    etages: { titre: string; texte: string; liste: { nom: string; titre: string; ia: string; equipe: string; res: string }[] };
    relie: { titre: string; trio: Bloc[]; agents: string[]; modes: (Bloc & { label: string })[] };
    pourQui: { titre: string; items: Bloc[] };
    commencer: { titre: string; items: Bloc[] };
    clients: { titre: string; citation: string; auteur: string; role: string; lieu: string };
    faq: { titre: string; items: { q: string; a: string }[] };
  };
  plateforme: {
    hero: { titre: string; texte: string };
    solutions: { titre: string; liste: (Bloc & { points: string[] })[] };
    votrePms: { titre: string; texte: string; items: Bloc[] };
    tarification: { titre: string; points: string[] };
    agents: { titre: string; texte: string; groupes: { titre: string; items: { nom: string; texte: string }[] }[] };
    controle: { titre: string; items: (Bloc & { label: string })[] };
    offre: { titre: string; items: Bloc[] };
    final: { texte: string };
  };
  etablissements: { titre: string; segments: { titre: string; accroche: string; items: Bloc[]; depart: string }[] };
};

/** Les pages claires (accueil, solutions, établissements) en Markdown, tirées des mêmes messages que les pages. */
function siteClair(lang: 'fr' | 'en', x: Site): string {
  const L: string[] = [];
  const a = x.accueil, p = x.plateforme, e = x.etablissements;
  L.push(`# Sojori (${lang})`, '', `Source : https://sojori.com/${lang}`, '', `## ${a.hero.titre}`, '', a.hero.texte, '', a.meta.description, '');
  L.push(`## ${a.etages.titre}`, '', a.etages.texte, '');
  a.etages.liste.forEach((f) => L.push(`### ${f.nom} — ${f.titre}`, '', `- IA : ${f.ia}`, `- ${lang === 'fr' ? 'Équipe' : 'Team'} : ${f.equipe}`, `- ${lang === 'fr' ? 'Résultat' : 'Outcome'} : ${f.res}`, ''));
  L.push(`## ${a.relie.titre}`, '');
  a.relie.trio.forEach((b) => L.push(`- **${b.titre}** : ${b.texte}`));
  L.push('', a.relie.agents.join(' · '), '');
  a.relie.modes.forEach((m) => L.push(`- **${m.label}** — ${m.titre} : ${m.texte}`));
  L.push('', `## ${a.pourQui.titre}`, '');
  a.pourQui.items.forEach((b) => L.push(`- **${b.titre}** : ${b.texte}`));
  L.push('', `## ${a.commencer.titre}`, '');
  a.commencer.items.forEach((b) => L.push(`- **${b.titre}** : ${b.texte}`));
  L.push('', `## ${a.clients.titre}`, '', `${a.clients.citation} — ${a.clients.auteur}, ${a.clients.role}, ${a.clients.lieu}`, '');
  L.push(`# ${p.hero.titre}`, '', `Source : https://sojori.com/${lang}/plateforme`, '', p.hero.texte, '', `## ${p.solutions.titre}`, '');
  p.solutions.liste.forEach((s) => { L.push(`### ${s.titre}`, '', s.texte, ''); s.points.forEach((x) => L.push(`- ${x}`)); L.push(''); });
  L.push(`## ${p.votrePms.titre}`, '', p.votrePms.texte, '');
  p.votrePms.items.forEach((b) => L.push(`- **${b.titre}** : ${b.texte}`));
  L.push('', `## ${p.tarification.titre}`, '');
  p.tarification.points.forEach((x) => L.push(`- ${x}`));
  L.push('', `## ${p.agents.titre}`, '', p.agents.texte, '');
  p.agents.groupes.forEach((g) => { L.push(`### ${g.titre}`, ''); g.items.forEach((x) => L.push(`- **${x.nom}** : ${x.texte}`)); L.push(''); });
  L.push(`## ${p.controle.titre}`, '');
  p.controle.items.forEach((b) => L.push(`- **${b.label}** — ${b.titre} : ${b.texte}`));
  L.push('', `## ${p.offre.titre}`, '');
  p.offre.items.forEach((b) => L.push(`- **${b.titre}** : ${b.texte}`));
  L.push('', p.final.texte, '', `# ${e.titre}`, '', `Source : https://sojori.com/${lang}/etablissements`, '');
  e.segments.forEach((s) => { L.push(`## ${s.titre}`, '', s.accroche, ''); s.items.forEach((b) => L.push(`- **${b.titre}** : ${b.texte}`)); L.push('', s.depart, ''); });
  L.push(`## ${a.faq.titre}`, '');
  a.faq.items.forEach((q) => L.push(`### ${q.q}`, '', q.a, ''));
  return L.join('\n');
}

export function GET() {
  const pf = (frMessages as unknown as { refonte: { pages: Pages } }).refonte.pages;
  const pe = (enMessages as unknown as { refonte: { pages: Pages } }).refonte.pages;
  const body = `${siteClair('fr', frSite as unknown as Site)}\n${pagesDeRecherche('fr', pf)}\n\n---\n\n${siteClair('en', enSite as unknown as Site)}\n${pagesDeRecherche('en', pe)}\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
