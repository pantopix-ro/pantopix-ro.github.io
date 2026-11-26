import Section from './Section';
import { tf } from '@/lib/tf';

export default function Cards({ b, f }: { b: any; f?: string }) {
  return (
    <Section f={f} b={b} kind="cards">
      <div className="cards">
        {b.items?.map((c: any, i: number) => (
          <article className="card" key={i} data-tina-field={tf(c)}>
            {c.title && <h3>{c.title}</h3>}
            {c.text && <p>{c.text}</p>}
            {c.linkLabel && <a className="more" href={c.link || '#'}>{c.linkLabel} →</a>}
          </article>
        ))}
      </div>
    </Section>
  );
}
