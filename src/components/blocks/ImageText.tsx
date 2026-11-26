import { TinaMarkdown } from 'tinacms/dist/rich-text';
import Section from './Section';
import { tf } from '@/lib/tf';

export default function ImageText({ b, f }: { b: any; f?: string }) {
  return (
    <Section f={f} b={b} kind="image-text" head={false}>
      <div className={'image-text' + (b.imageSide === 'left' ? ' left' : '')}>
        <div className="image-text-copy">
          {b.eyebrow && <span className="eyebrow" data-tina-field={tf(b, 'eyebrow')}>{b.eyebrow}</span>}
          {b.title && <h2 data-tina-field={tf(b, 'title')}>{b.title}</h2>}
          {b.body && <div className="prose" data-tina-field={tf(b, 'body')}><TinaMarkdown content={b.body} /></div>}
          {b.linkLabel && <a className="more" href={b.link || '#'} data-tina-field={tf(b, 'linkLabel')}>{b.linkLabel} →</a>}
        </div>
        <figure data-tina-field={tf(b, 'image')}>
          {b.image ? <img src={b.image} alt={b.imageAlt || ''} loading="lazy" /> : <div className="image-empty">Add an image</div>}
        </figure>
      </div>
    </Section>
  );
}
