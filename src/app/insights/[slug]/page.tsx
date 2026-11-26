import InsightView from '@/components/views/InsightView';
import { collection, doc } from '@/lib/content';
import { getInsight } from '@/lib/tina';

// Only published articles get a page. A draft shows on the list as "coming soon".
export const dynamicParams = false;
export function generateStaticParams() {
  const live = collection('insights').filter((p) => !p.draft && p.body);
  return live.length ? live.map((p) => ({ slug: p.slug })) : [{ slug: '_none' }];
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === '_none') return { title: 'Insights', robots: { index: false } };
  const d = doc('insights', slug);
  return { title: d.title, description: d.summary };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === '_none') return <section><div className="wrap"><a className="back" href="/insights/">← All insights</a></div></section>;
  return <InsightView page={await getInsight(slug)} />;
}
