'use client';
// /classic/ header links. Wide screens show them in a row. Below 900px a Menu button opens them as a panel
// under the header; a link, Escape or a tap outside closes it, and focus goes back to the button.
import { useEffect, useRef, useState } from 'react';

const LINKS = [
  ['#services', 'Services'], ['#technologies', 'Technologies'], ['#products', 'Products'], ['#team', 'Team'], ['#contact', 'Contact'],
  ['/insights/', 'Insights'],
];

export default function ClassicNav() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', away);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', away); };
  }, [open]);
  return (
    <div className="wx-nav" ref={box}>
      <button type="button" className="wx-menu" ref={btn} aria-expanded={open} aria-controls="wx-links" onClick={() => setOpen(!open)}>
        <span className="bars" aria-hidden="true" /><span className="lbl">Menu</span>
      </button>
      <nav aria-label="Main" id="wx-links" className={open ? 'open' : undefined}>
        {LINKS.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </div>
  );
}
