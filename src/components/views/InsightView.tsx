'use client';
import { useTina } from 'tinacms/dist/react';
import { TinaMarkdown } from 'tinacms/dist/rich-text';
import { tf } from '@/lib/tf';
import type { TinaProps } from '@/lib/tina';

export default function InsightView({ page }: { page: TinaProps }) {
  const d = useTina(page).data.insights;
  return (
    <>
      <section className="page-hero dark glow">
        <div className="wrap">
          <a className="back" href="/insights/">← All insights</a>
          <p className="eyebrow" style={{ marginTop: 18 }} data-tina-field={tf(d, 'category')}>{d.category}</p>
          <h1 style={{ marginTop: 10 }} data-tina-field={tf(d, 'title')}>{d.title}</h1>
          <p className="lede"><span data-tina-field={tf(d, 'author')}>{d.author}</span> · <span data-tina-field={tf(d, 'readTime')}>{d.readTime}</span> min read</p>
        </div>
      </section>
      <section><div className="wrap"><article className="prose" data-tina-field={tf(d, 'body')}><TinaMarkdown content={d.body} /></article></div></section>
    </>
  );
}
