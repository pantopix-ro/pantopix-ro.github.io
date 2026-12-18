// The interview with Silviu Ciora about Iezeres: content/insights/iezeres-checkout-friction.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('iezeres-checkout-friction', '/insights-silviu-ciora-interview-iezeres');
export default function Page() { return <ArticlePage slug="iezeres-checkout-friction" />; }
