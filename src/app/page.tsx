// The pantopix.ro homepage, rebuilt from the Wix page and reworked section by section (it lived at /classic/ until 1 Dec 2026).
// Sections: hero (live event stream), Services (offers on the metro map), Technologies, Products, Team, Insights, Contact.
// Never on this page: GmbH-only topics (technical documentation, product data, catalogs), prices, a phone number.
import './classic.css';
import EipStream from '@/components/EipStream';
import ClassicForm from '@/components/ClassicForm';
import Anim from '@/components/Anim';
import StackRows from '@/components/StackRows';
import Products from '@/components/Products';
import ClassicNav from '@/components/ClassicNav';
import TeamStrip from '@/components/TeamStrip';
import InsightsRow from '@/components/InsightsRow';
import { collection, json, site } from '@/lib/content';
import fs from 'node:fs';
import path from 'node:path';

const DESC = 'Senior engineers in Cluj-Napoca, part of the German PANTOPIX group since 2010. We build new products, stabilise the ones you have, or join your team.';
export const metadata = {
  title: { absolute: 'PANTOPIX RO · Software engineering in Cluj-Napoca' },
  description: DESC,
  alternates: { canonical: '/' },
  openGraph: { title: 'PANTOPIX RO', description: DESC, images: [{ url: '/classic/og.png', width: 1200, height: 630 }], type: 'website' },
};

// The note form sends to this HubSpot form (portal 147410208, EU data centre). HubSpot emails each note to the
// team and keeps it as a contact. No HubSpot script loads on the page: the form posts to the Forms API on Send.
const HUBSPOT = { portal: '147410208', form: '63641da5-e5b2-4382-a0db-e646f781d7b4' };

// Services: the three offers from Strategy/What We Offer.md, read from the same JSON as the redesign homepage.
const ROW_ORDER = ['ai', 'cloud', 'web', 'backend'];
// The homepage shows the stack rows with short names and no proof lines; the redesign homepage keeps the full ones
const ROW_NAMES: Record<string, string> = { ai: 'AI', cloud: 'Cloud', web: 'Web & Mobile', backend: 'Backend' };

// Each line's stops by name, read at build time from the map's own data, so the open offer lists the same route
// the train rides. A station on every line (Free audit, Build in sprints, Handover) is marked as shared.
// Badges, texts and colours go by position, the same as the map's lines, so the offers are put in the map's line
// order by id: reordering them in the CMS cannot pair one offer with another offer's line.
function metroRoutes(): { order: string[]; routes: { n: string; ix: boolean }[][] } {
  const src = fs.readFileSync(path.join(process.cwd(), 'src/anim-src/journeys.js'), 'utf8');
  const d = new Function(src + '\nreturn metroData({});')();
  const ids: string[][] = d.LINES.map((l: any) => l.stops.map((s: any) => s[0]));
  return { order: d.LINES.map((l: any) => l.id), routes: ids.map((line) => line.map((id) => ({ n: d.ST[id].n, ix: ids.every((o) => o.includes(id)) }))) };
}

const TEAM = ['Bogdan', 'Mihnea', 'Silviu', 'Anuța', 'Serena', 'Florin', 'Andrei'];
const photo = (n: string) => '/team/individual/' + n.toLowerCase().replace('ț', 't') + '.jpg';

// Group photos come from public/team/group at build time. The file name holds the order and the title:
// "04 Visiting the Austrian Alps.webp" is fourth and shows "Visiting the Austrian Alps". Rename, add or remove a
// file there and the carousel follows on the next build.
function webpSize(b: Buffer) {
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (kind === 'VP8L') { const v = b.readUInt32LE(21); return { w: 1 + (v & 0x3fff), h: 1 + ((v >> 14) & 0x3fff) }; }
  return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
}
// tiny grey previews (scripts/team-previews.mjs), painted under each photo while it loads
function previews(): Record<string, string> {
  try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), 'content/team/previews.json'), 'utf8')); } catch { return {}; }
}
function groupPhotos() {
  const dir = path.join(process.cwd(), 'public/team/group');
  return fs.readdirSync(dir).filter((f) => /\.(webp|jpe?g|png)$/i.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((f) => {
      const title = f.replace(/\.[a-z]+$/i, '').replace(/^\d+[\s._-]*/, '').trim();
      const { w, h } = /\.webp$/i.test(f) ? webpSize(fs.readFileSync(path.join(dir, f))) : { w: 4, h: 3 };
      return { src: '/team/group/' + encodeURIComponent(f), w, h, title };
    });
}

export default function Classic() {
  const s = site();
  const h = json('pages/home.json');
  const { order, routes } = metroRoutes();
  const offers: any[] = order.map((id) => h.offers.items.find((o: any) => o.id === id)).filter(Boolean);
  return (
    <div className="wx">
      <section className="wx-hero" id="top">
        <header className="wx-head">
          <div className="wx-wrap">
            <a href="/" className="wx-logo"><img src="/classic/logo.png" alt="PANTOPIX RO" width={190} height={36} /></a>
            <ClassicNav />
            <a className="wx-talk" href="#contact">Let&apos;s talk</a>
          </div>
        </header>
        <div className="wx-wrap wx-hero-grid">
          <div className="wx-hero-text" id="wx-hero-text">
            <h1>Building <br className="r" /><em>digital products</em> <br />in the service of <br className="r" /><em>growing businesses</em></h1>
          </div>
          <figure className="wx-graph">
            <EipStream bg="#051223" cal={s.calendar} stage={3} headBelow simple />
            <figcaption className="wx-note">A sample architecture, based on systems we have built for clients.</figcaption>
          </figure>
        </div>
      </section>

      <section id="services" className="wx-services" aria-labelledby="svc-h">
        <div className="wx-wrap wx-wide">
          {/* Line badges on the map's top edge. Hovering or focusing a badge fades the other two, swaps the three
              subtitles for that offer's full text and rides its line; a click keeps it open. The text area keeps
              one height (Anim.tsx measures the tallest), so the map never moves. */}
          <div className="wx-svc" id="svc-offers">
            <div className="wx-svc-head">
              <h2 className="wx-title" id="svc-h">Services</h2>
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
                    <ol className="route">{routes[i].map((st) => <li className={st.ix ? 'ix' : undefined} key={st.n}>{st.n}</li>)}</ol>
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
          <p className="wx-metro-hint">Tap a station to see what we do there and what you get.</p>
          <div className="wx-metro" id="svc-map">
            <Anim kind="metro" bare link="svc-offers" label="A metro map with three lines: Product development, Stabilise and scale, and Team augmentation. They share the stations Free audit, Build in sprints and Handover. Hover or tap a station to see who works on it, what we do and what you get." />
          </div>
        </div>
      </section>

      <section id="technologies" className="wx-dark wx-tech" aria-labelledby="tech-h">
        <div className="wx-wrap">
          <h2 className="wx-title light" id="tech-h">Technologies</h2>
          <StackRows groups={ROW_ORDER.map((id) => ({ ...h.expertise.groups.find((g: any) => g.id === id), name: ROW_NAMES[id], proof: undefined }))} />
        </div>
      </section>

      <section id="products" className="wx-product" aria-labelledby="products-h">
        <div className="wx-wrap">
          <h2 className="wx-title" id="products-h">Products</h2>
          <Products />
        </div>
      </section>

      <section id="team" className="wx-dark wx-team" aria-labelledby="team-h">
        <div className="wx-wrap">
          <h2 className="wx-title light" id="team-h">Team</h2>
          <TeamStrip people={TEAM.map((n) => ({ name: n, src: photo(n) }))} photos={groupPhotos()} previews={previews()} />
        </div>
      </section>

      {/* Insights: the articles from /insights/, newest order first, in one row that scrolls sideways */}
      <section id="insights" className="wx-insights" aria-labelledby="insights-h">
        <div className="wx-wrap">
          <h2 className="wx-title" id="insights-h">Insights</h2>
          <InsightsRow posts={collection('insights').map((d: any) => ({ slug: d.slug, title: d.title, summary: d.summary, category: d.category, author: d.author, readTime: d.readTime, badge: d.badge, draft: !!d.draft }))} />
        </div>
      </section>
      <section id="contact" className="wx-dark wx-audit" aria-labelledby="contact-h">
        <div className="wx-wrap"><ClassicForm email={s.email} cal={s.calendar} hubspot={HUBSPOT} services={offers.map((o: any) => o.name)} /></div>
      </section>

      <footer className="wx-foot">
        <div className="wx-wrap">
          <span>© 2026 PANTOPIX RO</span>
          <a href="/privacy/">Privacy policy</a>
          <span className="code">Company Code: {s.legal.cui}</span>
          <a href={s.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">in</a>
        </div>
      </footer>
    </div>
  );
}
