import Anim from '@/components/Anim';
import ProcessView from '@/components/views/ProcessView';
import { getProcess, getSite } from '@/lib/tina';

export const metadata = { title: 'How we work', description: 'Three routes, one per starting point: a new product, an existing product that struggles, or a team that needs senior engineers.' };

export default async function Process() {
  const [page, site] = await Promise.all([getProcess(), getSite()]);
  return (
    <ProcessView page={page} s={site.data.site}>
      <Anim kind="metro" label="A metro map with three lines: Product development, Stabilise and scale, and Team augmentation. They share the stations Free audit, Build and Handover. Hover or tap a line to read it, click it to ride it, click a station to see who works on it, what we do and what you get." />
    </ProcessView>
  );
}
