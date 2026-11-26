import Anim from '@/components/Anim';
import { tf } from '@/lib/tf';

export default function Route({ b, f }: { b: any; f?: string }) {
  return (
    <section data-tina-field={f} id="route" style={{ background: 'var(--paper)' }} aria-labelledby="route-h">
      <div className="wrap metro-wrap">
        <div className="sec-head"><span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span><h2 id="route-h" data-tina-field={tf(b, 'title')}>{b.title}</h2><p data-tina-field={tf(b, 'intro')}>{b.intro}</p></div>
        <div className="metro">
          <Anim kind="metro" label="A metro map with three lines: Product development, Stabilise and scale, and Team augmentation. They share the stations Free audit, Build and Handover. Hover or tap a line to read it, click it to ride it, click a station to see who works on it, what we do and what you get." />
        </div>
        <p className="hint">Yellow numbers are examples until we publish numbers from real projects. <a href="/process/">Packages and steps →</a></p>
      </div>
    </section>
  );
}
