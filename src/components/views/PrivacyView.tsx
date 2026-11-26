'use client';
import { useTina } from 'tinacms/dist/react';
import { TinaMarkdown } from 'tinacms/dist/rich-text';
import { tf } from '@/lib/tf';
import type { TinaProps } from '@/lib/tina';

export default function PrivacyView({ page }: { page: TinaProps }) {
  const d = useTina(page).data.legalPages;
  const updated = d.updated ? new Date(d.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
  return (
    <section>
      <div className="wrap">
        <div className="prose">
          <h1 style={{ fontSize: 'clamp(32px,4vw,44px)' }} data-tina-field={tf(d, 'title')}>{d.title}</h1>
          <p style={{ color: 'var(--muted)' }} data-tina-field={tf(d, 'updated')}>Last updated {updated}</p>
          <div className="prose" data-tina-field={tf(d, 'body')}><TinaMarkdown content={d.body} /></div>
        </div>
      </div>
    </section>
  );
}
