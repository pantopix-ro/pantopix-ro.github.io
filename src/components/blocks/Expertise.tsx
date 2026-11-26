import { tf } from '@/lib/tf';

export default function Expertise({ b, f }: { b: any; f?: string }) {
  return (
    <section data-tina-field={f} id="expertise" className="dark" aria-labelledby="exp-h">
      <div className="wrap">
        <div className="sec-head"><span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span><h2 id="exp-h" data-tina-field={tf(b, 'title')}>{b.title}</h2><p data-tina-field={tf(b, 'intro')}>{b.intro}</p></div>
        <dl className="stack-grid">
          {b.groups?.map((g: any, i: number) => <div key={i} data-tina-field={tf(g)}><dt>{g.name}</dt><dd>{g.items}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
