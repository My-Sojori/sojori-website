import { JsonLd } from '@/components/refonte/JsonLd';

export type Question = { q: string; a: string };

/** FAQ claire : questions dépliables (texte toujours dans le HTML) + FAQPage JSON-LD tiré du même texte. */
export function Faq({ id, surtitre, titre, items }: { id: string; surtitre: string; titre: string; items: Question[] }) {
  return (
    <section className="sec sec--alt" id={id} aria-labelledby={`${id}-titre`}>
      <div className="wrap faq">
        <div className="tete">
          <p className="eyebrow">{surtitre}</p>
          <h2 id={`${id}-titre`} className="sec-titre">{titre}</h2>
        </div>
        <div className="faq__liste">
          {items.map((x) => (
            <details key={x.q}>
              <summary>{x.q}</summary>
              <p>{x.a}</p>
            </details>
          ))}
        </div>
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: items.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
        }} />
      </div>
    </section>
  );
}
