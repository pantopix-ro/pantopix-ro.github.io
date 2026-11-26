import { tf } from '@/lib/tf';

export default function Offers({ b, f }: { b: any; f?: string }) {
  return (
    <section data-tina-field={f} id="offers" aria-labelledby="off-h" style={{ background: 'var(--paper)' }}>
      <div className="wrap">
        <div className="sec-head"><span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span><h2 id="off-h" data-tina-field={tf(b, 'title')}>{b.title}</h2><p data-tina-field={tf(b, 'intro')}>{b.intro}</p></div>
        <div className="offers">
          {b.items?.map((o: any, i: number) => (
            <article className="offer" data-line={o.id} key={i}>
              <h3 data-tina-field={tf(o, 'name')}>{o.name}</h3>
              <p className="situation" data-tina-field={tf(o, 'situation')}>{o.situation}</p>
              <p data-tina-field={tf(o, 'text')}>{o.text}</p>
              <dl>
                <dt>You get</dt><dd data-tina-field={tf(o, 'get')}>{o.get}</dd>
                <dt>For</dt><dd data-tina-field={tf(o, 'who')}>{o.who}</dd>
              </dl>
              <div className="offer-links">
                <a className="btn primary" href="/audit/">Start with the free audit →</a>
                <a href="#route">See the route</a>
              </div>
            </article>
          ))}
        </div>
        <div className="addons">
          <h3 data-tina-field={tf(b.addons, 'title')}>{b.addons?.title}</h3>
          {b.addons?.items?.map((a: any, i: number) => <div key={i} data-tina-field={tf(a)}><b>{a.name}</b><span>{a.text}</span></div>)}
        </div>
      </div>
    </section>
  );
}
