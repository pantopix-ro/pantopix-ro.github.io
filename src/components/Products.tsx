'use client';
// Our products: three cards, each a link to the product's site. A card shows a still picture; hover or focus
// plays its animation, and on touch the first tap plays and the second opens the link. Reduced motion keeps
// the still. Kaisha's figure is drawn here after the hero of kaisha.to: the K logo on the left and its three
// parts on the right, coming in one by one. Sphere's network is drawn on a canvas in the colours of its hero.
import { useEffect, useRef } from 'react';

type Product = {
  id: string; name: string; kind: string; line: string; tag: string; url: string; host: string;
  still?: string; anim?: string;
};

const PRODUCTS: Product[] = [
  { id: 'kaisha', name: 'Kaisha', kind: 'Resource management', tag: 'Built and run by us', url: 'https://kaisha.to/', host: 'kaisha.to',
    line: 'Invoices, budgets and documents for firms that sell expertise. Take one, or all three.' },
  { id: 'terminescu', name: 'Terminescu', kind: 'Open-source terminal multiplexer', tag: 'Open source · macOS', url: 'https://github.com/pantopix-ro/terminescu', host: 'GitHub',
    line: 'Folders, tabs and split panes for a long day with coding agents. A session that needs you turns amber.',
    still: '/classic/products/terminescu-still.webp', anim: '/classic/products/terminescu-reel.webp' },
  { id: 'sphere', name: 'Pantopix Sphere', kind: 'Product knowledge platform', tag: 'From the PANTOPIX group', url: 'https://pantopix.com/en/platform/pantopix-sphere/', host: 'pantopix.com',
    line: 'Connects product information from ERP, PIM and CCMS into one knowledge graph, so AI and apps give answers you can trace.',
    still: '/classic/products/sphere-still.jpg' },
];

// Kaisha logo shapes, from kaisha.to (src/components/diagrams/figures.tsx)
const P_PLAN = 'M66,62 H236 L198,166 L148,256 L198,346 L236,448 H66 Z';
const P_DOC = 'M270,256 L416,70 V440 Z';
const P_INV = 'M290,60 H400 L264,256 L400,452 H290 L150,256 Z';
const K_PARTS = [
  { name: 'Invoices', lines: ['Sent on the 1st, by itself', 'Hours become invoices', 'Bank line matched · Paid'] },
  { name: 'Plan', lines: ['Margin forecast: 21%', 'Holidays and time off counted', 'Budget runs out 20 Jun'] },
  { name: 'Documents', lines: ['Contract, travel order, leave', 'Filled from your records', 'Signed 10 of 10'] },
];
const K_STILL = 2; // the still shows the last set of lines

function KaishaFigure() {
  return (
    <div className="kfig" role="img" aria-label="The Kaisha logo, with its three parts beside it: Invoices, Plan and Documents">
      <div className="kin">
      <svg className="klogo" viewBox="56 50 404 412" aria-hidden="true">
        <g strokeLinejoin="round">
          <path d={P_PLAN} fill="#313e4e" stroke="#313e4e" strokeWidth="8" />
          <path d={P_DOC} fill="#313e4e" stroke="#313e4e" strokeWidth="8" />
          <rect x="398" y="172" width="52" height="162" rx="10" fill="#ea5a47" stroke="#fff" strokeWidth="10" />
          <path d={P_INV} fill="#f1b96a" stroke="#fff" strokeWidth="9" />
        </g>
        <g className="ol" fill="none" stroke="#ea5a47" strokeWidth="7" strokeLinejoin="round">
          <path data-s="0" d={P_INV} />
          <path data-s="1" d={P_PLAN} />
          <path data-s="2" d="M270,256 L416,70 V172 H450 V334 H416 V440 Z" />
        </g>
      </svg>
      <div className="kcards" aria-hidden="true">
        {K_PARTS.map((p, i) => (
          <div className="kcard in" data-s={i} key={p.name}>
            <b><i />{p.name}</b>
            <span className="v">{p.lines[K_STILL]}</span>
          </div>
        ))}
        <span className="kcap in">One set of records</span>
      </div>
      </div>
    </div>
  );
}

// Kaisha timeline: each part comes in, its shape is outlined, its line types; then all three hold together.
function kaisha(fig: HTMLElement) {
  const cards = Array.from(fig.querySelectorAll<HTMLElement>('.kcard'));
  const vals = cards.map((c) => c.querySelector<HTMLElement>('.v')!);
  const cap = fig.querySelector<HTMLElement>('.kcap')!;
  let timers: number[] = [], round = 0;
  const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
  const show = (set: number, on: boolean) => {
    cards.forEach((c, i) => { c.classList.toggle('in', on); c.classList.remove('act'); vals[i].textContent = on ? K_PARTS[i].lines[set] : ''; });
    cap.classList.toggle('in', on); delete fig.dataset.s;
  };
  const run = () => {
    const set = round++ % 3;
    show(set, false);
    let t = 250;
    K_PARTS.forEach((p, i) => {
      const s = p.lines[set];
      at(t, () => { fig.dataset.s = String(i); cards.forEach((c, k) => c.classList.toggle('act', k === i)); cards[i].classList.add('in'); });
      for (let n = 1; n <= s.length; n++) at(t + 350 + n * 38, () => { vals[i].textContent = s.slice(0, n); });
      t += 350 + s.length * 38 + 700;
    });
    at(t, () => { delete fig.dataset.s; cards.forEach((c) => c.classList.remove('act')); cap.classList.add('in'); });
    at(t + 2600, run);
  };
  return {
    start() { this.stop(); round = 0; run(); },
    stop() { timers.forEach(clearTimeout); timers = []; show(K_STILL, true); },
  };
}

// Sphere: ERP, PIM and CCMS send dots into a hub, the hub lights a network node by node, and answers leave
// for AI and apps. Seeded, so every run draws the same graph.
function sphere(cv: HTMLCanvasElement) {
  const cx = cv.getContext('2d')!;
  let raf = 0, t0 = 0, W = 0, H = 0;
  let nodes: { x: number; y: number; r: number; ord: number }[] = [], links: [number, number][] = [];
  const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const size = () => {
    const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
    W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
    const rnd = rng(7); nodes = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + rnd() * 0.4, rr = 0.18 + rnd() * 0.2; nodes.push({ x: 0.6 + Math.cos(a) * rr * 0.75, y: 0.52 + Math.sin(a) * rr, r: 3 + rnd() * 7, ord: rnd() }); }
    links = []; nodes.forEach((_, i) => { links.push([i, (i + 1) % 16]); if (i % 3 === 0) links.push([i, (i + 5) % 16]); });
  };
  const SRC: [string, number, number][] = [['ERP', 0.14, 0.25], ['PIM', 0.1, 0.52], ['CCMS', 0.14, 0.79]];
  const OUT: [string, number, number][] = [['AI', 0.93, 0.35], ['Apps', 0.93, 0.69]];
  const HUB = { x: 0.6, y: 0.52 };
  const X = (v: number) => v * W, Y = (v: number) => v * H;
  const draw = (now: number) => {
    const t = (now - t0) / 1000, m = Math.min(W, H);
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3d5a80'); g.addColorStop(1, '#0f2a3a'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    const glow = cx.createRadialGradient(X(HUB.x), Y(HUB.y), 2, X(HUB.x), Y(HUB.y), W * 0.35); glow.addColorStop(0, 'rgba(184,212,51,.18)'); glow.addColorStop(1, 'rgba(184,212,51,0)'); cx.fillStyle = glow; cx.fillRect(0, 0, W, H);
    const lit = Math.min(1, Math.max(0, (t - 1.2) / 3));
    cx.lineWidth = 1;
    links.forEach(([i, j]) => { const a = nodes[i], b = nodes[j]; cx.strokeStyle = Math.min(a.ord, b.ord) < lit ? 'rgba(210,225,240,.55)' : 'rgba(210,225,240,.14)'; cx.beginPath(); cx.moveTo(X(a.x), Y(a.y)); cx.lineTo(X(b.x), Y(b.y)); cx.stroke(); });
    nodes.forEach((n) => { const on = n.ord < lit; cx.strokeStyle = on ? 'rgba(230,240,250,.7)' : 'rgba(230,240,250,.18)'; cx.beginPath(); cx.moveTo(X(HUB.x), Y(HUB.y)); cx.lineTo(X(n.x), Y(n.y)); cx.stroke();
      cx.fillStyle = on ? 'rgba(120,150,175,.95)' : 'rgba(90,115,140,.5)'; cx.beginPath(); cx.arc(X(n.x), Y(n.y), n.r, 0, 7); cx.fill(); });
    SRC.forEach(([label, sx, sy], i) => {
      for (let k = 0; k < 5; k++) { const f = (t * 0.45 + k / 5 + i * 0.13) % 1; const x = X(sx + 0.05) + (X(HUB.x) - X(sx + 0.05)) * f, y = Y(sy) + (Y(HUB.y) - Y(sy)) * f - Math.sin(f * Math.PI) * H * 0.08;
        cx.fillStyle = `rgba(150,190,240,${(0.9 * Math.sin(f * Math.PI)).toFixed(2)})`; cx.beginPath(); cx.arc(x, y, 2.6, 0, 7); cx.fill(); }
      cx.fillStyle = '#103344'; cx.beginPath(); cx.arc(X(sx), Y(sy), m * 0.075, 0, 7); cx.fill();
      cx.fillStyle = '#cfe0ea'; cx.font = `700 ${Math.round(m * 0.042)}px Lato,system-ui`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(label, X(sx), Y(sy));
    });
    if (lit >= 1) OUT.forEach(([, ox, oy], i) => { const f = (t * 0.5 + i * 0.4) % 1; const x = X(HUB.x) + (X(ox - 0.05) - X(HUB.x)) * f, y = Y(HUB.y) + (Y(oy) - Y(HUB.y)) * f;
      cx.fillStyle = `rgba(184,212,51,${Math.sin(f * Math.PI).toFixed(2)})`; cx.beginPath(); cx.arc(x, y, 3, 0, 7); cx.fill(); });
    OUT.forEach(([label, ox, oy]) => { cx.fillStyle = lit >= 1 ? '#b8d433' : 'rgba(184,212,51,.3)'; cx.font = `700 ${Math.round(m * 0.045)}px Lato,system-ui`; cx.textAlign = 'right'; cx.fillText(label, X(ox), Y(oy)); });
    cx.lineWidth = 3; cx.strokeStyle = '#b8d433'; cx.beginPath(); cx.arc(X(HUB.x), Y(HUB.y), 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (0.25 + 0.75 * lit)); cx.stroke();
    cx.strokeStyle = '#3fb6d6'; cx.beginPath(); cx.arc(X(HUB.x), Y(HUB.y), 8, 0, 7); cx.stroke();
    raf = requestAnimationFrame(draw);
  };
  return { start() { cancelAnimationFrame(raf); size(); t0 = performance.now(); raf = requestAnimationFrame(draw); }, stop() { cancelAnimationFrame(raf); } };
}

export default function Products() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const offs: (() => void)[] = [];
    const stops = new Map<Element, () => void>();
    el.querySelectorAll<HTMLAnchorElement>('.wx-pcard').forEach((card) => {
      const p = PRODUCTS.find((x) => x.id === card.dataset.p)!;
      const media = card.querySelector<HTMLElement>('.media')!;
      let player: { start(): void; stop(): void };
      if (p.id === 'kaisha') player = kaisha(media.querySelector<HTMLElement>('.kfig')!);
      else if (p.anim) {
        const a = media.querySelector<HTMLImageElement>('.anim')!;
        let late = 0;
        // a fresh src restarts the reel from its first frame; dropping it stops the decoding
        player = { start() { clearTimeout(late); a.src = p.anim + '#' + Date.now(); }, stop() { late = window.setTimeout(() => a.removeAttribute('src'), 400); } };
      } else player = sphere(media.querySelector('canvas')!);
      let last = 'mouse';
      const on = () => { if (card.classList.contains('play')) return; card.classList.add('play'); player.start(); };
      const off = () => { if (!card.classList.contains('play')) return; card.classList.remove('play'); player.stop(); };
      stops.set(card, off);
      const down = (e: PointerEvent) => { last = e.pointerType; };
      const enter = (e: PointerEvent) => { if (e.pointerType === 'mouse') on(); };
      const leave = (e: PointerEvent) => { if (e.pointerType === 'mouse') off(); };
      // touch has no hover: the first tap plays, the second follows the link
      const click = (e: MouseEvent) => { if (last !== 'mouse' && !card.classList.contains('play')) { e.preventDefault(); on(); } last = 'mouse'; };
      card.addEventListener('pointerdown', down); card.addEventListener('pointerenter', enter); card.addEventListener('pointerleave', leave);
      card.addEventListener('focus', on); card.addEventListener('blur', off); card.addEventListener('click', click);
      offs.push(() => { player.stop(); card.removeEventListener('pointerdown', down); card.removeEventListener('pointerenter', enter); card.removeEventListener('pointerleave', leave);
        card.removeEventListener('focus', on); card.removeEventListener('blur', off); card.removeEventListener('click', click); });
    });
    // a touch card that is playing stops when another part of the page is tapped. It stops directly: iOS Safari
    // never focuses a tapped link, so waiting for its blur would leave the card playing.
    const away = (e: PointerEvent) => el.querySelectorAll('.wx-pcard.play').forEach((c) => { if (e.pointerType !== 'mouse' && !c.contains(e.target as Node)) { stops.get(c)?.(); (c as HTMLElement).blur(); } });
    document.addEventListener('pointerdown', away);
    return () => { offs.forEach((f) => f()); document.removeEventListener('pointerdown', away); };
  }, []);

  return (
    <div className="wx-pgrid" ref={box}>
      {PRODUCTS.map((p) => (
        <a className="wx-pcard" data-p={p.id} key={p.id} href={p.url} target="_blank" rel="noopener"
          aria-label={`${p.name}, ${p.kind}. Opens ${p.host} in a new tab`}>
          <div className="media">
            {p.id === 'kaisha' ? <KaishaFigure /> : <img className="still" src={p.still} alt="" loading="lazy" />}
            {p.anim && <img className="anim" alt="" aria-hidden="true" />}
            {p.id === 'sphere' && <canvas aria-hidden="true" />}
          </div>
          <span className="kind">{p.kind}</span>
          <h3 className="name">{p.name}</h3>
          <p className="line">{p.line}</p>
          <span className="foot"><span className="tagline">{p.tag}</span><span className="out">{p.host}</span></span>
        </a>
      ))}
    </div>
  );
}
