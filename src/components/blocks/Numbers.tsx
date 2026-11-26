import Section from './Section';
import { tf } from '@/lib/tf';

export default function Numbers({ b, f }: { b: any; f?: string }) {
  return (
    <Section f={f} b={b} kind="numbers">
      <dl className="numbers">
        {b.items?.map((n: any, i: number) => <div key={i} data-tina-field={tf(n)}><dt>{n.value}</dt><dd>{n.label}</dd></div>)}
      </dl>
    </Section>
  );
}
