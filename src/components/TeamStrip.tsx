'use client';
// Team rows on the homepage: group photos in three rows, with the staff portraits dealt in among them. On every page
// load the portraits are dealt again: shuffled, split over the rows (3, 2 and 2 for seven people), and put at random
// places between the photos. Each person sits in one row only, so nobody shows twice at once. Each row holds one
// turn, wider than the row, and drifts towards one end; there it slows, turns and drifts back, so it never jumps.
// Rows next to each other start at opposite ends. A drag, a throw or a swipe stops at the ends. Nothing re-renders
// while the rows run. Cards outside the row are hidden, so the browser paints only what shows; iOS Safari leaves
// oversized moving layers blank. The deal needs Math.random, so the rows draw in the browser only;
// the server sends the empty rows at their full height, and screen readers get the photo list either way.
// Photos show in black and white. With a mouse, pointing at a row stops it and colours the photo under the pointer.
// On touch, a tap does the same and a second tap lets the row go. Any row can be dragged sideways with a mouse or
// a finger; it keeps a little of the throw, then drifts on. A focused row moves with the arrow keys, and a
// trackpad swipe moves the row under it. The pause button stops the drift (WCAG 2.2.2); it shows while the pointer is over the section, on keyboard focus
// and always on touch screens. With reduced motion the
// rows only move when the visitor moves them. Screens without hover light the photo at each row's centre instead,
// checked a few times a second, so the colours and captions show without a tap.
// Loading: the photos start downloading once the page has loaded and gone quiet, or when the section comes within
// about two screens, whichever is first, so they are in by the time a reader scrolls there. Until a photo arrives,
// its card shows a tiny grey preview (content/team/previews.json), so a row on a slow connection is never empty.
// With Save-Data on, the photos wait for the section to come near.
import RunIcon from './RunIcon';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
type Photo = { src: string; w: number; h: number; title: string };
type Person = { name: string; src: string };
type Card = ({ kind: 'shot' } & Photo) | ({ kind: 'face' } & Person);
const ROWS = 3;
const SPEED = [26, 38, 20]; // px per second, row by row
const DIR = [1, -1, 1];
const MOVED = 6; // px of travel before a press counts as a drag, not a tap
const MIN_W = 1600; // a turn is at least this wide (at 240px cards), so it always covers the 1240px row
const EDGE = 40; // px beyond the row where cards still paint, so none pops in at the edge
const TURN = 1.5; // how fast a row turns at an end: it slows and comes back over about a second

type Row = { x: number; v: number; dir: number; k: number; hover: boolean; since: number; drag: null | { id: number; x0: number; px: number; lx: number; lt: number; moved: boolean; k?: string } };

function shuffle<T>(a: T[]) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export default function TeamStrip({ people, photos, previews = {} }: { people: Person[]; photos: Photo[]; previews?: Record<string, string> }) {
  const rowCards = useRef<Card[][]>([]);

  // this load's deal: every portrait in one row, at a random place after a group photo (never first, so two
  // portraits never meet where a turn joins the next)
  const build = () => {
    const off = Math.floor(Math.random() * ROWS);
    const mine = Array.from({ length: ROWS }, () => [] as Person[]);
    shuffle(people).forEach((p, i) => mine[(i + off) % ROWS].push(p));
    rowCards.current = mine.map((ps, r) => {
      let shots = photos.filter((_, i) => i % ROWS === r);
      const width = (cs: Photo[]) => cs.reduce((s, p) => s + (240 * p.w) / p.h + 12, 0);
      while (shots.length && width(shots) + ps.length * 252 < MIN_W) shots = shots.concat(photos.filter((_, i) => i % ROWS === r));
      const gaps = new Set(shuffle(shots.map((_, i) => i)).slice(0, ps.length));
      const cards: Card[] = []; let f = 0;
      shots.forEach((s, i) => { cards.push({ kind: 'shot', ...s }); if (gaps.has(i) && f < ps.length) cards.push({ kind: 'face', ...ps[f++] }); });
      while (f < ps.length) cards.push({ kind: 'face', ...ps[f++] }); // more people than photos: the rest go last
      return cards;
    });
  };
  const [rows, setRows] = useState<Card[][] | null>(null);
  useEffect(() => { build(); setRows(rowCards.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const box = useRef<HTMLDivElement>(null);
  const belts = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef<Row[]>(Array.from({ length: ROWS }, (_, r) => ({ x: 0, v: 0, dir: DIR[r], k: DIR[r], hover: false, since: 0, drag: null })));
  // per row, read from the layout once and again on resize: the lowest offset (the turn's right end at the row's
  // right edge), the row width, and each card's place and size
  const geo = useRef<{ min: number; rw: number; cards: { el: HTMLElement; l: number; w: number; shown: boolean }[]; lit: HTMLElement | null }[]>([]);
  const [near, setNear] = useState(false); // set once the photos may load: see "Loading" above
  const [paused, setPaused] = useState(false);
  const [tap, setTap] = useState<{ r: number; k: string } | null>(null);
  const [dragging, setDragging] = useState(-1);
  const live = useRef({ paused, tap });
  live.current = { paused, tap };

  const placed = useRef(false);
  const measure = () => {
    geo.current = belts.current.slice(0, ROWS).map((b) => {
      const first = b?.children[0] as HTMLElement | undefined, rw = b?.parentElement?.clientWidth || 0;
      const W = first?.offsetWidth || 0;
      b?.querySelectorAll('li[data-lit]').forEach((li) => li.removeAttribute('data-lit'));
      // place within the belt, from the boxes (offsetLeft counts from whatever ancestor is positioned)
      const bx = b?.getBoundingClientRect().left ?? 0;
      const cards = Array.from(b?.querySelectorAll<HTMLElement>('li') ?? []).map((el) => {
        const r = el.getBoundingClientRect();
        return { el, l: r.left - bx, w: r.width, shown: el.style.visibility !== 'hidden' };
      });
      return { min: Math.min(0, rw - W), rw, cards, lit: null };
    });
    // the first time, a row that drifts right starts at its right end
    if (!placed.current && geo.current.every((g) => g.rw)) {
      placed.current = true;
      st.current.forEach((s, r) => { s.x = s.dir < 0 ? geo.current[r].min : 0; });
    }
  };
  // keeps the offset between the row's ends, hides the cards outside the row and, on touch screens, lights the
  // centre card
  const paint = (r: number, touch = false) => {
    const s = st.current[r], g = geo.current[r], b = belts.current[r];
    if (!b || !g || !g.rw) return;
    if (s.x > 0 || s.x < g.min) { // at an end: stop a throw and drift back from it
      s.x = Math.max(g.min, Math.min(0, s.x)); s.v = 0;
      s.dir = s.x === 0 ? 1 : -1;
    }
    b.style.transform = `translate3d(${s.x}px,0,0)`;
    let best: HTMLElement | null = null, d = Infinity;
    for (const c of g.cards) {
      const left = s.x + c.l, show = left + c.w > -EDGE && left < g.rw + EDGE;
      if (show !== c.shown) { c.shown = show; c.el.style.visibility = show ? '' : 'hidden'; }
      if (touch && show) { const dd = Math.abs(left + c.w / 2 - g.rw / 2); if (dd < d) { d = dd; best = c.el; } }
    }
    if (touch && best !== g.lit) { g.lit?.removeAttribute('data-lit'); best?.setAttribute('data-lit', ''); g.lit = best; }
  };

  // measure once the rows are drawn, and on every resize
  useLayoutEffect(() => {
    if (!rows) return;
    measure();
    for (let r = 0; r < ROWS; r++) paint(r);
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!rows || !box.current) return;
    const ro = new ResizeObserver(() => { measure(); for (let r = 0; r < ROWS; r++) paint(r); });
    ro.observe(box.current); return () => ro.disconnect();
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = box.current; if (!el) return;
    let seen = false, raf = 0, last = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); }
    }, { rootMargin: '200px 0px' });
    io.observe(el);
    // the photos load well ahead of the rows: two screens out, or once the page is loaded and idle
    const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); soon.disconnect(); } }, { rootMargin: '200% 0px' });
    soon.observe(el);
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    let idle = 0;
    const early = () => { idle = window.setTimeout(() => setNear(true), 1200); };
    if (!saveData) { if (document.readyState === 'complete') early(); else window.addEventListener('load', early, { once: true }); }
    const touch = matchMedia('(hover: none)');
    function tick(t: number) {
      raf = 0; if (!seen) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      st.current.forEach((s, r) => {
        if (!s.drag) {
          if (Math.abs(s.v) > 8) { s.x += s.v * dt; s.v *= Math.pow(0.04, dt); } // the throw dies out in about a second
          else {
            s.v = 0;
            const held = s.hover || live.current.paused || live.current.tap?.r === r || reduce.matches;
            const g = geo.current[r];
            if (!held && g?.rw) {
              // turn early enough to slow down before the end: about the distance the row covers while braking
              const left = s.dir > 0 ? s.x - g.min : -s.x;
              if (left < SPEED[r] / TURN && Math.sign(s.k) === s.dir) s.dir = -s.dir;
              s.k += (s.dir - s.k) * Math.min(1, dt * TURN * 2);
              s.x -= s.k * SPEED[r] * dt;
            }
          }
        }
        paint(r, touch.matches);
      });
      raf = requestAnimationFrame(tick);
    }
    return () => { io.disconnect(); soon.disconnect(); clearTimeout(idle); window.removeEventListener('load', early); cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // a tap outside the rows lets a held row go
  useEffect(() => {
    if (!tap) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setTap(null); };
    document.addEventListener('pointerdown', away); return () => document.removeEventListener('pointerdown', away);
  }, [tap]);

  const down = (e: React.PointerEvent<HTMLDivElement>, r: number) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const s = st.current[r];
    // the photo under the press: once the row captures the pointer, events no longer name it
    const k = (e.target as HTMLElement).closest('li')?.dataset.k;
    s.v = 0; s.drag = { id: e.pointerId, x0: e.clientX, px: s.x, lx: e.clientX, lt: e.timeStamp, moved: false, k };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent<HTMLDivElement>, r: number) => {
    const s = st.current[r], d = s.drag; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) > MOVED) { d.moved = true; setDragging(r); }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lt);
    s.v = 0.8 * s.v + 0.2 * ((e.clientX - d.lx) / dt) * 1000; // px per second, smoothed
    d.lx = e.clientX; d.lt = e.timeStamp;
    s.x = d.px + dx;
  };
  const up = (e: React.PointerEvent<HTMLDivElement>, r: number, cancel: boolean) => {
    const s = st.current[r], d = s.drag; if (!d || d.id !== e.pointerId) return;
    s.drag = null; setDragging(-1);
    if (cancel || e.timeStamp - d.lt > 120) s.v = 0; // a drag that stopped before release keeps no throw
    if (d.moved || cancel || e.pointerType === 'mouse') return;
    const k = d.k; if (!k) return;
    setTap(tap && tap.r === r && tap.k === k ? null : { r, k });
  };
  const key = (e: React.KeyboardEvent, r: number) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); st.current[r].v = (e.key === 'ArrowLeft' ? 1 : -1) * 700;
  };
  // a sideways swipe or tilt always moves the row under the pointer, either way, and never reaches the browser's back
  // gesture; the up-and-down wheel moves it only after the pointer rested on it for 400 ms, so a page scroll passing
  // over the rows still scrolls the page. Bound natively: React's wheel listener is passive and cannot stop the page.
  useEffect(() => {
    const rows = Array.from(box.current?.querySelectorAll<HTMLElement>(':scope > .row') ?? []);
    const offs = rows.map((row, r) => {
      const on = (e: WheelEvent) => {
        const s = st.current[r], side = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (!side && (!s.hover || e.timeStamp - s.since < 400)) return;
        e.preventDefault(); s.v = 0;
        s.x -= side ? e.deltaX : e.deltaY;
      };
      row.addEventListener('wheel', on, { passive: false });
      return () => row.removeEventListener('wheel', on);
    });
    return () => offs.forEach((f) => f());
  }, []);

  const card = (c: Card, r: number, k: string) => (
    <li key={k} data-k={k} className={c.kind + (tap && tap.r === r && tap.k === k ? ' on' : '')} style={{ aspectRatio: c.kind === 'shot' ? c.w + ' / ' + c.h : undefined, backgroundImage: previews[c.src] ? `url("${previews[c.src]}")` : undefined }}>
      <figure>
        <img src={near ? c.src : undefined} alt="" width={c.kind === 'shot' ? c.w : 440} height={c.kind === 'shot' ? c.h : 440} draggable={false} />
        <figcaption className={c.kind === 'shot' ? 'ttl' : undefined}>{c.kind === 'shot' ? c.title : c.name}</figcaption>
      </figure>
    </li>
  );

  return (
    <div className={'wx-strip' + (paused ? ' paused' : '')} ref={box} role="group" aria-label="Photos of the team">
      {/* level with the section title, and it stays in the top right corner while the section scrolls past */}
      <button type="button" className="pause wx-stick" aria-label="Pause the photos" aria-pressed={paused} title={paused ? 'Paused. Click to play' : 'Playing. Click to pause'} onClick={() => setPaused(!paused)}>
        <RunIcon paused={paused} />
      </button>
      {/* the moving rows repeat and reshuffle, so screen readers get this list once instead */}
      <ul className="sr">
        {photos.map((p) => <li key={p.src}>{p.title}</li>)}
        {people.map((p) => <li key={p.src}>Portrait of {p.name}</li>)}
      </ul>
      {(rows ?? Array.from({ length: ROWS }, () => [] as Card[])).map((cards, r) => (
        <div className={'row' + (tap?.r === r ? ' hold' : '') + (dragging === r ? ' drag' : '')} key={r} tabIndex={0} role="group" aria-label={'Photo row ' + (r + 1) + '. Drag it, or use the arrow keys.'}
          onPointerDown={(e) => down(e, r)} onPointerMove={(e) => move(e, r)} onPointerUp={(e) => up(e, r, false)} onPointerCancel={(e) => up(e, r, true)}
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') { st.current[r].hover = true; st.current[r].since = e.timeStamp; } }}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') st.current[r].hover = false; }}
          onKeyDown={(e) => key(e, r)}>
          <div className="belt" aria-hidden="true" ref={(n) => { belts.current[r] = n; }}>
            {cards.length > 0 && <ul className="turn">{cards.map((c, i) => card(c, r, '0-' + i))}</ul>}
          </div>
        </div>
      ))}
    </div>
  );
}
