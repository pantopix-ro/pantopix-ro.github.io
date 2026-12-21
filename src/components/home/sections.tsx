// The homepage's own sections, one per template in tina/config.ts (wxHero, wxServices, …). They keep the ids the
// header links jump to (#services, #technologies, …), so keep one of each on the page.
// `x` carries what page.tsx read from disk at build time: metro routes, team photos, insights, the HubSpot form.
import EipStream from '@/components/EipStream';
import ClassicForm from '@/components/ClassicForm';
import Anim from '@/components/Anim';
import StackRows from '@/components/StackRows';
import Products from '@/components/Products';
import ClassicNav from '@/components/ClassicNav';
import TeamStrip from '@/components/TeamStrip';
import InsightsRow, { type Post } from '@/components/InsightsRow';
import { tf } from '@/lib/tf';

export type HomeExtras = {
  metro: { order: string[]; routes: { n: string; ix: boolean }[][] };
  hubspot: { portal: string; form: string };
  people: { name: string; src: string }[];
  photos: { src: string; w: number; h: number; title: string }[];
  previews: Record<string, string>;
  posts: Post[];
};
type P = { b: any; s: any; f?: string; x: HomeExtras; all: any[] };

// Offers in the metro map's line order (see metroRoutes in page.tsx)
const offersOf = (b: any, x: HomeExtras) => x.metro.order.map((id) => (b?.items ?? []).find((o: any) => o?.id === id)).filter(Boolean);

function WxHero({ b, s, f }: P) {
  return (
    <section className="wx-hero" id="top" data-tina-field={f}>
      <header className="wx-head">
        <div className="wx-wrap">
          <a href="/" className="wx-logo"><img src="/logo-site.png" alt="PANTOPIX Romania" width={304} height={59} /></a>
          <ClassicNav />
          <a className="wx-talk" href="#contact">Let&apos;s talk</a>
        </div>
      </header>
      <div className="wx-wrap wx-hero-grid">
        <div className="wx-hero-text" id="wx-hero-text">
          <h1>
            <span data-tina-field={tf(b, 'line1')}>{b.line1}</span> <br className="r" />
            <em data-tina-field={tf(b, 'accent1')}>{b.accent1}</em> <br />
            <span data-tina-field={tf(b, 'line2')}>{b.line2}</span> <br className="r" />
            <em data-tina-field={tf(b, 'accent2')}>{b.accent2}</em>
          </h1>
        </div>
        <figure className="wx-graph">
          <EipStream bg="#051223" cal={s.calendar} stage={3} headBelow simple />
          {b.caption && <figcaption className="wx-note" data-tina-field={tf(b, 'caption')}>{b.caption}</figcaption>}
        </figure>
      </div>
    </section>
  );
}

function WxServices({ b, f, x }: P) {
  const offers = offersOf(b, x);
  const idx = (o: any) => x.metro.order.indexOf(o.id);
  return (
    <section id="services" className="wx-services" aria-labelledby="svc-h" data-tina-field={f}>
      <div className="wx-wrap wx-wide">
        {/* Line badges on the map's top edge. Hovering or focusing a badge fades the other two, swaps the three
            subtitles for that offer's full text and rides its line; a click keeps it open. The text area keeps
            one height (Anim.tsx measures the tallest), so the map never moves. */}
        <div className="wx-svc" id="svc-offers">
          <div className="wx-svc-head">
            <h2 className="wx-title" id="svc-h" data-tina-field={tf(b, 'title')}>{b.title}</h2>
            <div className="wx-svc-text" data-keep>
              <div className="layer subs" data-subs>
                <div className="in">{offers.map((o: any) => <p key={o.id}>{o.short || o.situation}</p>)}</div>
              </div>
              {offers.map((o: any, i: number) => (
                <div className="layer dl" data-d={i} id={`svc-d${i}`} key={o.id}>
                  <p className="sit">{o.situation}</p>
                  <p>{o.text}</p>
                </div>
              ))}
            </div>
            <div className="wx-svc-side" data-keep>
              {offers.map((o: any, i: number) => (
                <div className="layer dr" data-d={i} key={o.id}>
                  <p className="lbl">You get</p>
                  <p className="get">{o.get}</p>
                  <p className="lbl">The route</p>
                  <ol className="route">{(x.metro.routes[idx(o)] ?? []).map((st) => <li className={st.ix ? 'ix' : undefined} key={st.n}>{st.n}</li>)}</ol>
                </div>
              ))}
            </div>
          </div>
          <div className="wx-badges" role="group" aria-label="Services">
            {offers.map((o: any, i: number) => (
              <button type="button" className="wx-badge" data-l={i} data-pick aria-pressed="false" aria-expanded="false" aria-controls={`svc-d${i} svc-map`} key={o.id}>{o.name}</button>
            ))}
          </div>
        </div>
        {/* touch screens have no hover to find the map's labels, so they get this line instead */}
        {b.hint && <p className="wx-metro-hint" data-tina-field={tf(b, 'hint')}>{b.hint}</p>}
        <div className="wx-metro" id="svc-map">
          <Anim kind="metro" bare link="svc-offers" label={b.mapLabel ?? ''} />
        </div>
      </div>
    </section>
  );
}

function WxTech({ b, f }: P) {
  const groups = (b.groups ?? []).filter(Boolean).map((g: any) => ({ id: g.id, name: g.name ?? '', logos: (g.logos ?? []).filter(Boolean) }));
  return (
    <section id="technologies" className="wx-dark wx-tech" aria-labelledby="tech-h" data-tina-field={f}>
      <div className="wx-wrap">
        <h2 className="wx-title light" id="tech-h" data-tina-field={tf(b, 'title')}>{b.title}</h2>
        <StackRows groups={groups} />
      </div>
    </section>
  );
}

function WxProducts({ b, f }: P) {
  return (
    <section id="products" className="wx-product" aria-labelledby="products-h" data-tina-field={f}>
      <div className="wx-wrap">
        <h2 className="wx-title" id="products-h" data-tina-field={tf(b, 'title')}>{b.title}</h2>
        <Products />
      </div>
    </section>
  );
}

function WxTeam({ b, f, x }: P) {
  return (
    <section id="team" className="wx-dark wx-team" aria-labelledby="team-h" data-tina-field={f}>
      <div className="wx-wrap">
        <h2 className="wx-title light" id="team-h" data-tina-field={tf(b, 'title')}>{b.title}</h2>
        <TeamStrip people={x.people} photos={x.photos} previews={x.previews} />
      </div>
    </section>
  );
}

function WxInsights({ b, f, x }: P) {
  return (
    <section id="insights" className="wx-insights" aria-labelledby="insights-h" data-tina-field={f}>
      <div className="wx-wrap">
        <h2 className="wx-title" id="insights-h" data-tina-field={tf(b, 'title')}>{b.title}</h2>
        <InsightsRow posts={x.posts} />
      </div>
    </section>
  );
}

// The topic list in the note form follows the offers in the Services section
function WxContact({ b, s, f, x, all }: P) {
  const svc = all.find((o) => String(o?.__typename ?? '').endsWith('WxServices'));
  return (
    <section id="contact" className="wx-dark wx-audit" aria-labelledby="contact-h" data-tina-field={f}>
      <div className="wx-wrap">
        <ClassicForm email={s.email} cal={s.calendar} hubspot={x.hubspot} services={offersOf(svc, x).map((o: any) => o.name)}
          title={b.title || undefined} lead={b.lead || undefined} tina={{ title: tf(b, 'title'), lead: tf(b, 'lead') }} />
      </div>
    </section>
  );
}

export const HOME_SECTIONS: Record<string, React.ComponentType<P>> = { WxHero, WxServices, WxTech, WxProducts, WxTeam, WxInsights, WxContact };
