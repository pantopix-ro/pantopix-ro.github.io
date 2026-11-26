import EipStream from '@/components/EipStream';
import { tf } from '@/lib/tf';

export default function Hero({ b, s, f }: { b: any; s: any; f?: string }) {
  return (
    <section data-tina-field={f} className="hero dark">
      <div className="wrap">
        <div className="hero-text" id="hero-text">
          <div className="hero-head">
            <span className="parent" data-tina-field={tf(b, 'parent')}><span className="flag" aria-hidden="true"><i /><i /><i /></span>{b.parent}</span>
            <h1><span data-tina-field={tf(b, 'title')}>{b.title}</span> <em data-tina-field={tf(b, 'titleAccent')}>{b.titleAccent}</em></h1>
          </div>
          <div className="hero-sub">
            <p className="lede" data-tina-field={tf(b, 'lede')}>{b.lede}</p>
            <div className="ctas">
              <a className="btn primary" href={s.calendar} target="_blank" rel="noopener">{s.calendarLabel} →</a>
              <a className="btn outline" href="#offers">See the three offers</a>
            </div>
          </div>
        </div>
        <figure className="graph">
          <EipStream avoidId="hero-text" bg="#051223" cal={s.calendar} />
        </figure>
        <dl className="facts" aria-label="Key facts">
          {b.facts?.map((f: any, i: number) => <div key={i} data-tina-field={tf(f)}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
