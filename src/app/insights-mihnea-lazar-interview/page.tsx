// The interview with Mihnea Lazăr, as a full article page. Its text is the insight
// content/insights/sprint-delivery-20-to-95.md (Insights in Tina); the card on /insights/ links here.
import ArticleView from '@/components/views/ArticleView';
import { collection, doc } from '@/lib/content';
import { getInsight } from '@/lib/tina';

const SLUG = 'sprint-delivery-20-to-95';

export function generateMetadata() {
  const d = doc('insights', SLUG);
  return { title: d.title, description: d.lede || d.summary, alternates: { canonical: '/insights-mihnea-lazar-interview' } };
}

export default async function MihneaInterview() {
  const more = collection('insights')
    .filter((p: any) => p.slug !== SLUG)
    .slice(0, 2)
    .map((p: any) => ({
      title: p.title, category: p.category, author: p.author,
      href: p.link || (!p.draft && p.body ? `/insights/${p.slug}/` : '/insights/'),
    }));
  return <ArticleView page={await getInsight(SLUG)} more={more} />;
}
