import { tf } from '@/lib/tf';

export default function Faq({ b, f }: { b: any; f?: string }) {
  return (
    <section data-tina-field={f} id="faq" aria-labelledby="faq-h">
      <div className="wrap">
        <div className="sec-head"><span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span><h2 id="faq-h" data-tina-field={tf(b, 'title')}>{b.title}</h2></div>
        {/* answers are short, so they stay open: no click to read them */}
        <dl className="faq">
          {b.items?.map((f: any, i: number) => <div key={i}><dt data-tina-field={tf(f, 'q')}>{f.q}</dt><dd data-tina-field={tf(f, 'a')}>{f.a}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
