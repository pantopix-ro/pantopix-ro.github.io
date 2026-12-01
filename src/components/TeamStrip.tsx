'use client';
// Team rows on the homepage: group photos in three rows, with the staff portraits dealt in among them. On every page
// load the portraits are dealt again: shuffled, split over the rows (3, 2 and 2 for seven people), and put at random
// places between the photos. Each person sits in one row only, so nobody shows twice at once. Each row then loops
// the same turn. A row holds three copies of its turn (before, current, after) and swaps one only off screen, so a
// drag either way never runs out and nothing jumps. The deal needs Math.random, so the rows draw in the browser
// only; the server sends the empty rows at their full height, and screen readers get the photo list either way.
// Photos show in black and white. With a mouse, pointing at a row stops it and colours the photo under the pointer.
// On touch, a tap does the same and a second tap lets the row go. Any row can be dragged sideways with a mouse or
// a finger; it keeps a little of the throw, then drifts on. A focused row moves with the arrow keys, and a
// trackpad swipe moves the row under it. The Pause button stops the drift (WCAG 2.2.2). With reduced motion the
// rows only move when the visitor moves them. Screens without hover light the photo at each row's centre instead,
// checked a few times a second, so the colours and captions show without a tap.
// Loading: the photos start downloading once the page has loaded and gone quiet, or when the section comes within
// about two screens, whichever is first, so they are in by the time a reader scrolls there. Until a photo arrives,
// its card shows a tiny grey preview (content/team/previews.json), so a row on a slow connection is never empty.
// With Save-Data on, the photos wait for the section to come near.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
type Photo = { src: string; w: number; h: number; title: string };
type Person = { name: string; src: string };
type Card = ({ kind: 'shot' } & Photo) | ({ kind: 'face' } & Person);
type Turn = { id: number; cards: Card[] };
const ROWS = 3;
const SPEED = [26, 38, 20]; // px per second, row by row
const DIR = [1, -1, 1];
const MOVED = 6; // px of travel before a press counts as a drag, not a tap
const MIN_W = 1600; // a turn is at least this wide (at 240px cards), so it always covers the 1240px row

type Row = { x: number; v: number; hover: boolean; since: number; drag: null | { id: number; x0: number; px: number; lx: number; lt: number; moved: boolean; k?: string } };

function shuffle<T>(a: T[]) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export default function TeamStrip({ people, photos, previews = {} }: { people: Person[]; photos: Photo[]; previews?: Record<string, string> }) {
  const uid = useRef(0);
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
  const turn = (r: number): Turn => ({ id: uid.current++, cards: rowCards.current[r] });

  const [turns, setTurns] = useState<Turn[][] | null>(null);
  const turnsRef = useRef(turns); turnsRef.current = turns;
  useEffect(() => { build(); setTurns(Array.from({ length: ROWS }, (_, r) => [turn(r), turn(r), turn(r)])); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const box = useRef<HTMLDivElement>(null);
  const belts = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef<Row[]>(Array.from({ length: ROWS }, () => ({ x: 0, v: 0, hover: false, since: 0, drag: null })));
  const pending = useRef<({ dx: number } | { prepend: true } | null)[]>(Array(ROWS).fill(null));
  const [near, setNear] = useState(false); // set once the photos may load: see "Loading" above
  const [paused, setPaused] = useState(false);
  const [tap, setTap] = useState<{ r: number; k: string } | null>(null);
  const [dragging, setDragging] = useState(-1);
  const live = useRef({ paused, tap });
  live.current = { paused, tap };

  const turnW = (r: number, i: number) => (belts.current[r]?.children[i] as HTMLElement | undefined)?.getBoundingClientRect().width || 0;
  const shift = (r: number, dx: number) => { const s = st.current[r]; s.x += dx; if (s.drag) s.drag.px += dx; paint(r); };
  const paint = (r: number) => { const b = belts.current[r]; if (b) b.style.transform = `translate3d(${st.current[r].x}px,0,0)`; };

  // once the rows are drawn, start each at the beginning of its middle turn
  const placed = useRef(false);
  useLayoutEffect(() => {
    if (!turns || placed.current) return;
    placed.current = true;
    for (let r = 0; r < ROWS; r++) { st.current[r].x = -turnW(r, 0); paint(r); }
  }, [turns]); // eslint-disable-line react-hooks/exhaustive-deps

  // after a swap, move the row by the width that left or arrived, before the browser paints
  useLayoutEffect(() => {
    pending.current.forEach((p, r) => {
      if (!p) return;
      shift(r, 'dx' in p ? p.dx : -turnW(r, 0));
      pending.current[r] = null;
    });
  }, [turns]); // eslint-disable-line react-hooks/exhaustive-deps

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
    let lastLit = 0;
    // marks the photo nearest each row's centre with data-lit (React never touches that attribute)
    const light = () => {
      el.querySelectorAll<HTMLElement>(':scope > .row').forEach((row) => {
        const b = row.getBoundingClientRect(), mid = b.left + b.width / 2;
        let best: HTMLElement | null = null, d = Infinity;
        row.querySelectorAll<HTMLElement>('li').forEach((li) => {
          const r = li.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 2 - mid);
          if (dd < d) { d = dd; best = li; }
        });
        row.querySelectorAll('li[data-lit]').forEach((li) => { if (li !== best) li.removeAttribute('data-lit'); });
        (best as HTMLElement | null)?.setAttribute('data-lit', '');
      });
    };
    function tick(t: number) {
      raf = 0; if (!seen) return;
      if (touch.matches && t - lastLit > 200) { lastLit = t; light(); }
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
      st.current.forEach((s, r) => {
        if (!s.drag) {
          if (Math.abs(s.v) > 8) { s.x += s.v * dt; s.v *= Math.pow(0.04, dt); } // the throw dies out in about a second
          else {
            s.v = 0;
            const held = s.hover || live.current.paused || live.current.tap?.r === r || reduce.matches;
            if (!held) s.x -= DIR[r] * SPEED[r] * dt;
          }
        }
        paint(r);
        if (pending.current[r] || !turnsRef.current) return;
        const w0 = turnW(r, 0), w1 = turnW(r, 1); if (!w0 || !w1) return;
        if (-s.x >= w0 + w1) { // the first turn is long gone to the left: drop it, add a copy at the end
          pending.current[r] = { dx: w0 };
          setTurns((all) => all && all.map((row, j) => (j === r ? [row[1], row[2], turn(r)] : row)));
        } else if (-s.x < w0) { // the row went back into its first turn: drop the last, add a copy in front
          pending.current[r] = { prepend: true };
          setTurns((all) => all && all.map((row, j) => (j === r ? [turn(r), row[0], row[1]] : row)));
        }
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
      <button type="button" className="pause wx-stick" aria-pressed={paused} onClick={() => setPaused(!paused)}>
        {paused ? '▶ Play' : '❚❚ Pause'}<span className="more"> the photos</span>
      </button>
      {/* the moving rows repeat and reshuffle, so screen readers get this list once instead */}
      <ul className="sr">
        {photos.map((p) => <li key={p.src}>{p.title}</li>)}
        {people.map((p) => <li key={p.src}>Portrait of {p.name}</li>)}
      </ul>
      {(turns ?? Array.from({ length: ROWS }, () => [] as Turn[])).map((row, r) => (
        <div className={'row' + (tap?.r === r ? ' hold' : '') + (dragging === r ? ' drag' : '')} key={r} tabIndex={0} role="group" aria-label={'Photo row ' + (r + 1) + '. Drag it, or use the arrow keys.'}
          onPointerDown={(e) => down(e, r)} onPointerMove={(e) => move(e, r)} onPointerUp={(e) => up(e, r, false)} onPointerCancel={(e) => up(e, r, true)}
          onPointerEnter={(e) => { if (e.pointerType === 'mouse') { st.current[r].hover = true; st.current[r].since = e.timeStamp; } }}
          onPointerLeave={(e) => { if (e.pointerType === 'mouse') st.current[r].hover = false; }}
          onKeyDown={(e) => key(e, r)}>
          <div className="belt" aria-hidden="true" ref={(n) => { belts.current[r] = n; }}>
            {row.map((t) => <ul className="turn" key={t.id}>{t.cards.map((c, i) => card(c, r, t.id + '-' + i))}</ul>)}
          </div>
        </div>
      ))}
    </div>
  );
}
