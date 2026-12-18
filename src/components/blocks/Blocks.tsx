// Renders a page's section list. Tina names each section's GraphQL type <Collection><Field><Template>,
// e.g. HomeSectionsWxHero, so the template is whatever follows the prefix. Add a template in tina/config.ts,
// then its component here (homepage sections in src/components/home/, general-purpose ones in this folder).
import Text from './Text';
import Cta from './Cta';
import ImageText from './ImageText';
import Cards from './Cards';
import Quote from './Quote';
import Numbers from './Numbers';
import { HOME_SECTIONS, type HomeExtras } from '@/components/home/sections';
import { tf } from '@/lib/tf';

const BLOCKS: Record<string, React.ComponentType<any>> = { ...HOME_SECTIONS, Text, Cta, ImageText, Cards, Quote, Numbers };

export default function Blocks({ owner, field, prefix, s, x }: { owner: any; field: string; prefix: string; s: any; x: HomeExtras }) {
  const list: any[] = owner?.[field] ?? [];
  return (
    <>
      {list.map((b, i) => {
        const Block = BLOCKS[String(b?.__typename ?? '').slice(prefix.length)];
        if (!Block) return null;
        // f: clicking the section outside any text opens that section in the editor
        return <Block key={i} b={b} s={s} x={x} all={list} f={tf(owner, field, i)} />;
      })}
    </>
  );
}
