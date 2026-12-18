// The interview with Silviu Ciora: content/insights/designing-a-complex-industrial-app.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('designing-a-complex-industrial-app', '/insights-silviu-ciora-interview-pim');
export default function Page() { return <ArticlePage slug="designing-a-complex-industrial-app" />; }
