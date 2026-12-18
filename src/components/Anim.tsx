'use client';
// Mounts one of the hand-written canvas animations from /public/anim. They are plain ES5 scripts that
// define global functions, so they load once as classic scripts and run outside React.
import { useEffect, useRef } from 'react';

const loading: Record<string, Promise<void>> = {};
function load(src: string): Promise<void> {
  if (!loading[src]) {
    loading[src] = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => ok();
      s.onerror = () => fail(new Error('could not load ' + src));
      document.head.appendChild(s);
    });
  }
  return loading[src];
}

type Kind = 'stream' | 'metro';

type Props = {
  kind: Kind; label: string; className?: string;
  // metro only: bg blends the map into its section; bare hides the map's legend, button and hint and keeps rides
  // quiet, for a page that shows the offers itself; link is the id of a box whose [data-l] cards (0, 1, 2 in line
  // order) ride the lines
  bg?: string; bare?: boolean; link?: string;
};

// Offer badges and metro lines share one selection, so pointing at either lights the same service in both places.
// The active service is the hovered or focused badge, else the hovered line on the map, else the clicked one.
// Hovering a badge rides its line at once; a click on a badge or a line keeps it, a second click on the badge or
// Escape lets it go. Leaving a badge lets go after 300 ms, unless the pointer moves onto the offer's text
// ([data-keep]) to read it, or onto the map: there the badge holds until the pointer reaches a line, which then
// takes over at once. The box carries data-hl with the active service; the CSS fades the other badges and swaps the
// subtitles for that service's text. The text area keeps one height, the tallest of its layers, so the map under
// it never moves.
// Returns the handlers the map calls: onLine when the pointer is on a line (-1 when it leaves), onPick on a click.
function linkCards(cv: any, box: HTMLElement | null) {
  const none = { onLine: (_: number) => {}, onPick: (_: number) => {} };
  if (!box) return none;
  const map = cv.parentElement as HTMLElement;
  const cards = Array.from(box.querySelectorAll<HTMLElement>('[data-pick]'));
  const keep = Array.from(box.querySelectorAll<HTMLElement>('[data-keep]'));
  let sel = -1, hovCard = -1, hovLine = -1, act = -1, t: ReturnType<typeof setTimeout> | undefined;
  // ride: true when a badge asked for it; a line on the map rides only on a click, which the map starts itself
  const apply = (ride = false) => {
    const a = hovCard >= 0 ? hovCard : hovLine >= 0 ? hovLine : sel;
    cards.forEach((c) => {
      const i = Number(c.dataset.l);
      c.classList.toggle('on', i === a);
      c.setAttribute('aria-pressed', String(i === sel));
      c.setAttribute('aria-expanded', String(i === a));
    });
    if (a >= 0) box.dataset.hl = String(a); else delete box.dataset.hl;
    if (a === act) return;
    act = a;
    const m = cv._metro;
    m.highlight(a);
    if (a >= 0 && ride) m.ride(a);
    else if (m.S.ride && m.S.ride.li !== a) m.stop(); // a train on another line would contradict the cards
  };
  const card = (i: number) => {
    clearTimeout(t);
    if (i >= 0) { hovCard = i; apply(true); } else t = setTimeout(() => { hovCard = -1; apply(); }, 300);
  };
  // the text area takes the height of its tallest layer; the side column may also use the title's height
  const text = box.querySelector<HTMLElement>('.wx-svc-text'), side = box.querySelector<HTMLElement>('.wx-svc-side');
  const title = box.querySelector<HTMLElement>('h2');
  const fit = () => {
    if (!text) return;
    // the subtitles layer fills the area to centre its text, so measure its inner block instead
    const tall = (el: Element | null, q: string) => Math.max(0, ...Array.from(el?.querySelectorAll<HTMLElement>(q) ?? []).map((l) => l.offsetHeight));
    const stacked = getComputedStyle(box.querySelector('.wx-svc-head')!).gridTemplateColumns.split(' ').length < 2;
    let h = tall(text, '.dl, .subs > .in'), hs = tall(side, '.dr');
    if (side) side.style.height = stacked ? hs + 'px' : '';
    if (!stacked && title) h = Math.max(h, hs - title.offsetHeight - parseFloat(getComputedStyle(title).marginBottom));
    text.style.height = h + 'px';
  };
  fit();
  window.addEventListener('resize', fit);
  (document as any).fonts?.ready?.then(fit);
  const hold = (el: HTMLElement) => {
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && hovCard >= 0) clearTimeout(t); });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && hovCard >= 0) card(-1); });
  };
  hold(map); keep.forEach(hold);
  cards.forEach((c) => {
    const i = Number(c.dataset.l);
    c.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') card(i); });
    c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') card(-1); });
    c.addEventListener('focus', () => card(i));
    c.addEventListener('blur', () => card(-1));
    c.addEventListener('click', () => { sel = sel === i ? -1 : i; clearTimeout(t); hovCard = -1; act = -2; apply(sel >= 0); });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (sel >= 0 || hovCard >= 0 || hovLine >= 0)) { sel = -1; hovCard = -1; hovLine = -1; clearTimeout(t); apply(); } });
  return {
    // the pointer reached a line: it takes over from a badge still held, at once
    onLine: (li: number) => { if (li >= 0) { clearTimeout(t); hovCard = -1; } hovLine = li; apply(); },
    // a click on a line keeps that service; the map has already started its train
    onPick: (li: number) => { sel = li; hovCard = -1; clearTimeout(t); apply(); },
  };
}

export default function Anim({ kind, label, className, bg, bare, link }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current as any;
    if (!cv || cv._started) return;
    cv._started = true;
    const w = window as any;
    const run = () => {
      if (kind === 'stream') w.eventStream(cv, null, {
        transparent: true,
        // on wide screens the hero text sits over the left of the canvas, so the diagram starts after it
        x0: (cw: number) => (cw > 900 ? 0.42 : 0),
      });
      else {
        let link_ = { onLine: (_: number) => {}, onPick: (_: number) => {} };
        w.procMetro(cv, { cal: 'https://cal.com/px-mihnea/talk', bg, legend: !bare, cta: !bare, roomBelow: bare, hint: !bare, quiet: bare,
          onLine: (li: number) => link_.onLine(li), onPick: (li: number) => link_.onPick(li),
          // the height of the dark panel; the canvas runs on below it, clear, so cards can spill out
          onLayout: (g: { V: boolean; panel: number }) => cv.parentElement?.style.setProperty('--panel', g.panel + 'px') });
        if (link) link_ = linkCards(cv, document.getElementById(link));
      }
    };
    // wait for the fonts, so canvas text measures with the real typefaces
    const fonts = (document as any).fonts?.ready ?? Promise.resolve();
    Promise.all([load('/anim/' + kind + '.js'), fonts]).then(run).catch((e) => console.error(e));
  }, [kind, bg, bare, link]);
  return <canvas ref={ref} className={className} role="img" aria-label={label} />;
}
