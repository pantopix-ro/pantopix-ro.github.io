import { tf } from '@/lib/tf';

export default function Work({ b, f }: { b: any; f?: string }) {
  return (
    <section data-tina-field={f} id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="sec-head"><span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span><h2 id="work-h" data-tina-field={tf(b, 'title')}>{b.title}</h2></div>
        <article className="own-product">
          <div>
            <h3 data-tina-field={tf(b.product, 'name')}>{b.product?.name}</h3>
            <p data-tina-field={tf(b.product, 'text')}>{b.product?.text}</p>
            {b.product?.linkLabel && <a href={b.product?.url} target="_blank" rel="noopener" data-tina-field={tf(b.product, 'linkLabel')}>{b.product?.linkLabel} →</a>}
          </div>
          <dl>
            {b.product?.numbers?.map((n: any, i: number) => <div key={i} data-tina-field={tf(n)}><dt>{n.value}</dt><dd>{n.label}</dd></div>)}
          </dl>
          <p className="source" data-tina-field={tf(b.product, 'source')}>{b.product?.source}</p>
        </article>
        <div className="cases">
          {b.cases?.map((c: any, i: number) => (
            <article className="case" key={i} data-tina-field={tf(c)}>
              <div className="metric">{c.metric}<small>{c.unit}</small></div>
              <h3>{c.title}</h3>
              <dl>
                <dt>Built</dt><dd>{c.built}</dd>
                {c.result && <><dt>Result</dt><dd>{c.result}</dd></>}
                {c.stack && <><dt>Stack</dt><dd>{c.stack}</dd></>}
              </dl>
              <p className="by">{c.by}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
