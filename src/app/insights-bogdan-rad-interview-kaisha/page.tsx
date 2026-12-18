// The interview with Bogdan Rad about Kaisha: content/insights/kaisha-one-back-office.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('kaisha-one-back-office', '/insights-bogdan-rad-interview-kaisha');
export default function Page() { return <ArticlePage slug="kaisha-one-back-office" />; }
