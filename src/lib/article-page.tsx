// Article pages with their own address (e.g. /insights-mihnea-lazar-interview). Each is a page file under
// src/app/<address>/ that names its insight; the text is the insight's entry in Tina (Insights).
// The address goes in the insight's Article link, and in the list at the end of scripts/build.mjs,
// which serves it without a trailing slash.
import ArticleView from '@/components/views/ArticleView';
import { collection, doc } from '@/lib/content';
import { getInsight } from '@/lib/tina';

export function articleMetadata(slug: string, path: string) {
  const d = doc('insights', slug);
  return { title: d.title, description: d.lede || d.summary, alternates: { canonical: path } };
}

export async function ArticlePage({ slug }: { slug: string }) {
  const more = collection('insights')
    .filter((p: any) => p.slug !== slug)
    .slice(0, 2)
    .map((p: any) => ({
      title: p.title, category: p.category, author: p.author,
      href: p.link || (!p.draft && p.body ? `/insights/${p.slug}/` : '/insights/'),
    }));
  return <ArticleView page={await getInsight(slug)} more={more} />;
}
