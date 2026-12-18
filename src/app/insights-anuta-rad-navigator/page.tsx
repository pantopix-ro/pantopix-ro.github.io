// The interview with Anuța Rad: content/insights/product-navigator-for-sales-teams.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('product-navigator-for-sales-teams', '/insights-anuta-rad-navigator');
export default function Page() { return <ArticlePage slug="product-navigator-for-sales-teams" />; }
