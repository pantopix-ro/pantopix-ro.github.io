'use client';
import { useTina } from 'tinacms/dist/react';
import { TinaMarkdown } from 'tinacms/dist/rich-text';
import Icon from '@/components/Icon';
import { tf } from '@/lib/tf';
import type { TinaProps } from '@/lib/tina';

export default function ServiceView({ page }: { page: TinaProps }) {
  const d = useTina(page).data.services;
  return (
    <>
      <section className="page-hero dark glow">
        <div className="wrap">
          <a className="back" href="/services/">← All services</a>
          <h1 style={{ marginTop: 16 }} data-tina-field={tf(d, 'title')}>{d.title}</h1>
          <p className="lede" data-tina-field={tf(d, 'summary')}>{d.summary}</p>
          <p className="lede" style={{ fontSize: 15 }} data-tina-field={tf(d, 'stack')}><b>Stack:</b> {d.stack}</p>
        </div>
      </section>
      <section>
        <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 24 }}>
          <div className="svc" style={{ boxShadow: 'none', padding: 0 }} data-tina-field={tf(d, 'icon')}><Icon name={d.icon} /></div>
          <div className="prose" data-tina-field={tf(d, 'body')}><TinaMarkdown content={d.body} /></div>
        </div>
      </section>
    </>
  );
}
