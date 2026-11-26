import { useId } from 'react';
import { tf } from '@/lib/tf';

const BG: Record<string, { className?: string; style?: React.CSSProperties }> = { white: {}, paper: { style: { background: 'var(--paper)' } }, navy: { className: 'dark glow' } };

export default function Cta({ b, f }: { b: any; f?: string }) {
  const id = useId();
  const bg = BG[b.background] ?? BG.navy;
  return (
    <section data-tina-field={f} id={b.anchor || undefined} className={['block', 'block-cta', bg.className].filter(Boolean).join(' ')} style={bg.style} aria-labelledby={id}>
      <div className="wrap">
        <div>
          <h2 id={id} data-tina-field={tf(b, 'title')}>{b.title}</h2>
          {b.text && <p data-tina-field={tf(b, 'text')}>{b.text}</p>}
        </div>
        <div className="ctas">
          {b.buttonLabel && <a className="btn primary" href={b.buttonLink || '#'} data-tina-field={tf(b, 'buttonLabel')}>{b.buttonLabel} →</a>}
          {b.secondaryLabel && <a className="btn outline" href={b.secondaryLink || '#'} data-tina-field={tf(b, 'secondaryLabel')}>{b.secondaryLabel}</a>}
        </div>
      </div>
    </section>
  );
}
