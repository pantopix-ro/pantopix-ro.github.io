import { TinaMarkdown } from 'tinacms/dist/rich-text';
import Section from './Section';
import { tf } from '@/lib/tf';

export default function Text({ b, f }: { b: any; f?: string }) {
  return (
    <Section f={f} b={b} kind="text">
      {b.body && <div className="prose" data-tina-field={tf(b, 'body')}><TinaMarkdown content={b.body} /></div>}
    </Section>
  );
}
