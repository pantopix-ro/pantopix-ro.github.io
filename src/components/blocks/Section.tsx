import { useId } from 'react';
import { tf } from '@/lib/tf';

// Frame for the general-purpose blocks: background, optional anchor, and the eyebrow + title head.
const BG: Record<string, { className?: string; style?: React.CSSProperties }> = {
  white: {},
  paper: { style: { background: 'var(--paper)' } },
  navy: { className: 'dark' },
};

export default function Section({ b, f, kind, head = true, center = false, children }: { b: any; f?: string; kind: string; head?: boolean; center?: boolean; children?: React.ReactNode }) {
  const id = useId();
  const bg = BG[b.background] ?? BG.white;
  const hasHead = head && (b.eyebrow || b.title || b.intro);
  return (
    <section data-tina-field={f} id={b.anchor || undefined} className={['block', 'block-' + kind, bg.className].filter(Boolean).join(' ')} style={bg.style} aria-labelledby={hasHead && b.title ? id : undefined}>
      <div className="wrap">
        {hasHead && (
          <div className={'sec-head' + (center ? ' center' : '')}>
            {b.eyebrow && <span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span>}
            {b.title && <h2 id={id} data-tina-field={tf(b, 'title')}>{b.title}</h2>}
            {b.intro && <p data-tina-field={tf(b, 'intro')}>{b.intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
