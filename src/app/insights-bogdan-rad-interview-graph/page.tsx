// The interview with Bogdan Rad: content/insights/one-api-for-apps-and-markets.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('one-api-for-apps-and-markets', '/insights-bogdan-rad-interview-graph');
export default function Page() { return <ArticlePage slug="one-api-for-apps-and-markets" />; }
