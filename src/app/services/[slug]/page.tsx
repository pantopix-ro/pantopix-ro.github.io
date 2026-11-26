import Contact from '@/components/Contact';
import ServiceView from '@/components/views/ServiceView';
import { collection, doc } from '@/lib/content';
import { getService, getSite } from '@/lib/tina';

export const dynamicParams = false;
export function generateStaticParams() {
  return collection('services').map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = doc('services', (await params).slug);
  return { title: d.title, description: d.summary };
}

export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const [page, site] = await Promise.all([getService((await params).slug), getSite()]);
  return (
    <>
      <ServiceView page={page} />
      <Contact s={site.data.site} c={site.data.site.contact ?? {}} />
    </>
  );
}
