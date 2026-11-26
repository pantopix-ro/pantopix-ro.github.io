import Section from './Section';
import { tf } from '@/lib/tf';

export default function Quote({ b, f }: { b: any; f?: string }) {
  return (
    <Section f={f} b={b} kind="quote" head={false}>
      <figure className="quote">
        <blockquote data-tina-field={tf(b, 'quote')}><p>{b.quote}</p></blockquote>
        {(b.name || b.role) && (
          <figcaption><b data-tina-field={tf(b, 'name')}>{b.name}</b>{b.role && <span data-tina-field={tf(b, 'role')}>{b.role}</span>}</figcaption>
        )}
      </figure>
    </Section>
  );
}
