'use client';
import { useTina } from 'tinacms/dist/react';
import { tf } from '@/lib/tf';
import type { TinaProps } from '@/lib/tina';

export default function InsightsView({ list }: { list: TinaProps }) {
  const posts = (useTina(list).data.insightsConnection.edges ?? [])
    .map((e: any) => e?.node)
    .filter(Boolean)
    .sort((a: any, b: any) => (a.order ?? 99) - (b.order ?? 99));
  return (
    <div className="posts">
      {posts.map((p: any) => {
        const slug = p._sys.filename;
        const inner = (
          <>
            <span className="big" aria-hidden="true" data-tina-field={tf(p, 'badge')}>{p.badge}</span>
            <span className="tag" data-tina-field={tf(p, 'category')}>{p.category}</span>
            <h3 data-tina-field={tf(p, 'title')}>{p.title}</h3>
            <p data-tina-field={tf(p, 'summary')}>{p.summary}</p>
            <span className="meta">{p.author} · {p.readTime} min read{p.draft && !p.link ? ' · coming soon' : ''}</span>
            {p.link && (
              // a page on this site opens in the same tab; an address elsewhere opens a new one
              <a className="btn primary read" href={p.link} data-tina-field={tf(p, 'linkLabel')} {...(/^https?:/.test(p.link) ? { target: '_blank', rel: 'noopener' } : {})}>
                {p.linkLabel || 'Read the article →'}{/^https?:/.test(p.link) && <span className="sr-only"> (opens in a new window)</span>}
              </a>
            )}
          </>
        );
        // a card with its own button can't be a link itself
        return p.draft || p.link
          ? <article className="post" key={slug}>{inner}</article>
          : <a className="post" key={slug} href={'/insights/' + slug + '/'}>{inner}</a>;
      })}
    </div>
  );
}
