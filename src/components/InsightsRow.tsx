'use client';
// Insights on the homepage: the articles from /insights/ in one row that scrolls sideways. It scrolls with a trackpad
// swipe, a finger or the arrow buttons; with the keyboard, focus the row and use the arrow keys. The buttons grey out at either end.
// Each card links to its article (the insight's Article link, else its own page) and ends with a "Read more" button.
import { useEffect, useRef, useState } from 'react';

export type Post = { slug: string; title: string; summary: string; category: string; author: string; readTime: number; badge: string; draft: boolean; link?: string };

export default function InsightsRow({ posts }: { posts: Post[] }) {
  const box = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const look = () => setEnds({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    look();
    el.addEventListener('scroll', look, { passive: true });
    window.addEventListener('resize', look);
    return () => { el.removeEventListener('scroll', look); window.removeEventListener('resize', look); };
  }, []);

  // one press moves by the cards that fit, less one, so the last card in view stays as the first one next
  const step = (dir: number) => {
    const el = box.current, card = el?.querySelector('li');
    if (!el || !card) return;
    const w = card.getBoundingClientRect().width + 20;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * Math.max(w, Math.floor(el.clientWidth / w - 1) * w), behavior: smooth ? 'smooth' : 'auto' });
  };

  return (
    <div className="wx-ins">
      <div className="wx-ins-nav">
        <a href="/insights/" className="all">All insights</a>
        <button type="button" aria-label="Previous articles" disabled={ends.start} onClick={() => step(-1)}>←</button>
        <button type="button" aria-label="Next articles" disabled={ends.end} onClick={() => step(1)}>→</button>
      </div>
      <ul className="wx-ins-row" ref={box} tabIndex={0} aria-label="Articles. Scroll sideways for more.">
        {posts.map((p) => {
          const inner = (
            <>
              <span className="big" aria-hidden="true">{p.badge}</span>
              <span className="tag">{p.category}</span>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <span className="meta">{p.author} · {p.readTime} min read</span>
            </>
          );
          const href = p.link || (p.draft ? '' : '/insights/' + p.slug + '/');
          return (
            <li key={p.slug}>
              {href
                ? <a className="card" href={href}>{inner}<span className="more" aria-hidden="true">Read more →</span></a>
                : <article className="card">{inner}</article>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
