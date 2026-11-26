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
            <span className="meta">{p.author} · {p.readTime} min read{p.draft ? ' · coming soon' : ''}</span>
          </>
        );
        return p.draft
          ? <article className="post" key={slug}>{inner}</article>
          : <a className="post" key={slug} href={'/insights/' + slug + '/'}>{inner}</a>;
      })}
    </div>
  );
}
