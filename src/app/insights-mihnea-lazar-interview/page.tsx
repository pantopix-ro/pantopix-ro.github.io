// The interview with Mihnea Lazăr: content/insights/sprint-delivery-20-to-95.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('sprint-delivery-20-to-95', '/insights-mihnea-lazar-interview');
export default function Page() { return <ArticlePage slug="sprint-delivery-20-to-95" />; }
