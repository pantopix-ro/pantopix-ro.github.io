// Renders a page's section list. Tina names each section's GraphQL type <Collection><Field><Template>,
// e.g. HomeSectionsHero, so the template is whatever follows the prefix. Add a template in tina/config.ts,
// then its component here.
import Hero from './Hero';
import Offers from './Offers';
import Expertise from './Expertise';
import Work from './Work';
import Route from './Route';
import Faq from './Faq';
import Text from './Text';
import Cta from './Cta';
import ImageText from './ImageText';
import Cards from './Cards';
import Quote from './Quote';
import Numbers from './Numbers';
import Contact from '@/components/Contact';
import { tf } from '@/lib/tf';

const BLOCKS: Record<string, React.ComponentType<{ b: any; s: any; f?: string }>> = {
  Hero, Offers, Expertise, Work, Route, Faq, Text, Cta, ImageText, Cards, Quote, Numbers,
  // empty fields fall back to Site settings → Contact section
  Contact: ({ b, s, f }) => <Contact f={f} s={s} c={b.eyebrow || b.title || b.text ? b : s.contact ?? {}} />,
};

export default function Blocks({ owner, field, prefix, s }: { owner: any; field: string; prefix: string; s: any }) {
  const list: any[] = owner?.[field] ?? [];
  return (
    <>
      {list.map((b, i) => {
        const Block = BLOCKS[String(b?.__typename ?? '').slice(prefix.length)];
        if (!Block) return null;
        // f: clicking the section outside any text opens that section in the editor
        return <Block key={i} b={b} s={s} f={tf(owner, field, i)} />;
      })}
    </>
  );
}
