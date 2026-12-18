// The interview with Serena Nica: content/insights/designing-sphere.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('designing-sphere', '/insights-serena-nica-interview');
export default function Page() { return <ArticlePage slug="designing-sphere" />; }
