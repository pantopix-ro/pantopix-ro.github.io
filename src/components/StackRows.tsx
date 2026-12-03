'use client';
// Stack rows: one full-width logo row per capability, each at its own speed and direction. Each row has
// one highlight point; a logo takes its brand colour and grows as it passes it. Hover a row to pause it,
// hover a logo to light it. A tap on a row pauses it on touch screens. Any row can be dragged either way with a mouse
// or a finger, and keeps a little of the throw. A sideways trackpad swipe moves the row under the pointer either way;
// the mouse wheel does once the pointer has rested on it for a moment, so a page scroll passing over the rows still
// scrolls the page. The pause control (WCAG 2.2.2) is a round icon button in the section's top right corner that stays
// there while the section scrolls past. It shows while the pointer is over the section, on keyboard focus and always
// on touch screens. Its icon shows what the rows are doing, play while they run and pause while they stand; it stops
// all rows and lays them out still, as reduced motion does.
import RunIcon from './RunIcon';
import { useEffect, useRef, useState } from 'react';
import { STACK_ICONS } from './stackIcons';

type Group = { id: string; name: string; proof?: string; logos: string[] };
// speed in px/s (the sign is the direction) and the highlight point as a share of the row width
const MOTION: Record<string, { v: number; spot: number }> = {
  ai: { v: -26, spot: 0.3 }, cloud: { v: 34, spot: 0.68 }, web: { v: -20, spot: 0.48 }, backend: { v: 42, spot: 0.82 },
};

function Chip({ name }: { name: string }) {
  const ic = STACK_ICONS[name] ?? { hex: '#313e4e', mk: name.slice(0, 3).toUpperCase() };
  return (
    <span className="chip" style={{ ['--brand' as any]: ic.hex }}>
      {ic.path ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ic.path} /></svg> : <span className="mk" aria-hidden="true">{ic.mk}</span>}
      {name}
    </span>
  );
}

export default function StackRows({ groups }: { groups: Group[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const goRef = useRef<() => void>(() => {});

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { pausedRef.current = true; setPaused(true); return; }
    const R = Array.from(el.querySelectorAll<HTMLElement>('.row')).map((row, j) => ({
      row, vp: row.querySelector<HTMLElement>('.vp')!, tr: row.querySelector<HTMLElement>('.track')!,
      chips: Array.from(row.querySelectorAll<HTMLElement>('.chip')), n: groups[j].logos.length,
      m: MOTION[groups[j].id] ?? { v: 30, spot: 0.5 }, x: 0, set: 1, w: 0, cx: [] as number[], hover: false, hk: -1,
      fv: 0, since: 0, dragged: false, drag: null as null | { id: number; x0: number; rx: number; lx: number; lt: number; moved: boolean },
    }));
    const measure = () => R.forEach((r) => {
      r.set = Math.max(1, r.chips[r.n].offsetLeft - r.chips[0].offsetLeft);
      r.w = r.vp.clientWidth;
      r.cx = r.chips.map((c) => c.offsetLeft + c.offsetWidth / 2);
    });
    R.forEach((r) => {
      r.row.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { r.hover = true; r.since = e.timeStamp; } });
      r.row.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') r.hover = false; r.hk = -1; });
      // on touch there is no hover: a tap holds the row still, a second tap lets it run; a drag is not a tap
      r.row.addEventListener('click', (e) => { if (r.dragged) { r.dragged = false; return; } if ((e as PointerEvent).pointerType !== 'mouse') r.hover = !r.hover; });
      // drag: the row follows the pointer either way, and a throw carries on for about a second
      r.vp.addEventListener('pointerdown', (e) => {
        if (pausedRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return;
        r.fv = 0; r.dragged = false; r.drag = { id: e.pointerId, x0: e.clientX, rx: r.x, lx: e.clientX, lt: e.timeStamp, moved: false };
        r.vp.setPointerCapture(e.pointerId);
      });
      r.vp.addEventListener('pointermove', (e) => {
        const d = r.drag; if (!d || d.id !== e.pointerId) return;
        const dx = e.clientX - d.x0;
        if (!d.moved && Math.abs(dx) > 6) { d.moved = true; r.vp.classList.add('drag'); }
        if (!d.moved) return;
        r.fv = 0.8 * r.fv - 0.2 * ((e.clientX - d.lx) / Math.max(1, e.timeStamp - d.lt)) * 1000;
        d.lx = e.clientX; d.lt = e.timeStamp;
        r.x = d.rx - dx;
      });
      const end = (e: PointerEvent) => {
        const d = r.drag; if (!d || d.id !== e.pointerId) return;
        r.drag = null; r.vp.classList.remove('drag'); r.dragged = d.moved;
        if (e.type === 'pointercancel' || e.timeStamp - d.lt > 120) r.fv = 0;
      };
      r.vp.addEventListener('pointerup', end); r.vp.addEventListener('pointercancel', end);
      // a sideways swipe or tilt always moves the row, either way, and never reaches the browser's back gesture;
      // the up-and-down wheel moves it only after the pointer rested on it for 400 ms, so a page scroll passing over
      // the rows still scrolls the page
      r.vp.addEventListener('wheel', (e) => {
        if (pausedRef.current) return;
        const side = Math.abs(e.deltaX) > Math.abs(e.deltaY);
        if (!side && (!r.hover || e.timeStamp - r.since < 400)) return;
        e.preventDefault(); r.fv = 0;
        r.x += side ? e.deltaX : e.deltaY;
      }, { passive: false });
      r.chips.forEach((c, i) => {
        c.addEventListener('pointerenter', () => { r.hk = i; });
        c.addEventListener('pointerleave', () => { r.hk = -1; });
      });
    });
    let vis = true, running = false, last = 0, raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      R.forEach((r) => {
        if (r.drag) { /* the pointer sets r.x */ }
        else if (Math.abs(r.fv) > 8) { r.x += r.fv * dt; r.fv *= Math.pow(0.04, dt); }
        else { r.fv = 0; if (!r.hover) r.x += r.m.v * dt; }
        r.x = ((r.x % r.set) + r.set) % r.set;
        const off = -r.x, spot = r.w * r.m.spot, rad = Math.max(80, r.w * 0.065);
        r.tr.style.transform = `translateX(${off}px)`;
        r.chips.forEach((c, i) => {
          let k = Math.max(0, 1 - Math.abs(r.cx[i] + off - spot) / rad); k = k * k * (3 - 2 * k);
          if (r.hk === i) k = 1;
          c.style.setProperty('--k', k.toFixed(3));
        });
      });
      if (vis && !document.hidden && !pausedRef.current) raf = requestAnimationFrame(tick); else running = false;
    };
    const go = () => { if (!running && !pausedRef.current) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); } };
    goRef.current = () => { measure(); go(); };
    const fonts = (document as any).fonts?.ready ?? Promise.resolve();
    fonts.then(() => { measure(); R.forEach((r) => { r.x = r.set * ((r.m.spot * 7) % 1); }); go(); });
    const io = new IntersectionObserver((e) => { vis = e[0].isIntersecting; if (vis) go(); });
    io.observe(el);
    const onVis = () => { if (!document.hidden) go(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', measure);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis); window.removeEventListener('resize', measure); };
  }, [groups]);

  const toggle = () => {
    const p = !pausedRef.current; pausedRef.current = p; setPaused(p);
    if (!p) requestAnimationFrame(() => goRef.current());
  };

  return (
    <>
      <button type="button" className="wx-pause wx-stick" aria-label="Pause the logo rows" aria-pressed={paused} title={paused ? 'Paused. Click to play' : 'Playing. Click to pause'} onClick={toggle}><RunIcon paused={paused} /></button>
      <div className={'wx-rows' + (paused ? ' static' : '')} ref={box}>
        {groups.map((g) => {
          const m = MOTION[g.id] ?? { spot: 0.5 };
          const chips = g.logos.map((n) => <Chip key={n} name={n} />);
          return (
            <div className="row" role="group" key={g.id} aria-label={g.name}>
              <header><h3>{g.name}</h3>{g.proof && <span>{g.proof}</span>}</header>
              <div className="vp" style={{ ['--spot' as any]: m.spot * 100 + '%' }}>
                <div className="track">
                  {chips}
                  {/* two more copies make the loop seamless; screen readers hear the list once */}
                  <span className="dup" aria-hidden="true">{g.logos.map((n) => <Chip key={'a' + n} name={n} />)}{g.logos.map((n) => <Chip key={'b' + n} name={n} />)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
