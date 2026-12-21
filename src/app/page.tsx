// The pantopix.ro homepage, rebuilt from the Wix page and reworked section by section (it lived at /classic/ until 1 Dec 2026).
// Its sections come from content/pages/home.json (Homepage → Sections in Tina), so they can be edited, reordered
// and added to. Each section type is a component in src/components/home/.
// This file gathers what the sections need from disk at build time: the metro routes, the team photos and the
// insights. Never on this page: GmbH-only topics (technical documentation, product data, catalogs), prices, a phone number.
import './classic.css';
import HomeView from '@/components/views/HomeView';
import { collection } from '@/lib/content';
import { getHome, getSite } from '@/lib/tina';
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

// Each line's stops by name, read at build time from the map's own data, so the open offer lists the same route
// the train rides. A station on every line (Free audit, Build in sprints, Handover) is marked as shared.
// Badges, texts and colours go by position, the same as the map's lines, so the Services section puts the offers
// in the map's line order by id: reordering them in the CMS cannot pair one offer with another offer's line.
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

export default async function Home() {
  const [page, site] = await Promise.all([getHome(), getSite()]);
  const x = {
    metro: metroRoutes(),
    hubspot: HUBSPOT,
    people: TEAM.map((n) => ({ name: n, src: photo(n) })),
    photos: groupPhotos(),
    previews: previews(),
    // the articles from /insights/, newest order first
    posts: collection('insights').map((d: any) => ({ slug: d.slug, title: d.title, summary: d.summary, category: d.category, author: d.author, readTime: d.readTime, badge: d.badge, draft: !!d.draft, link: d.link || '' })),
  };
  return <HomeView page={page} s={site.data.site} x={x} />;
}
