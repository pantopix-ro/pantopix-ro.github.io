// The interview with Andrei Milaș about document extraction: content/insights/document-extraction-on-azure.md (see src/lib/article-page.tsx)
import { ArticlePage, articleMetadata } from '@/lib/article-page';

export const generateMetadata = () => articleMetadata('document-extraction-on-azure', '/insights-andrei-milas-interview-structured-data');
export default function Page() { return <ArticlePage slug="document-extraction-on-azure" />; }
