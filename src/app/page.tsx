import HomeView from '@/components/views/HomeView';
import { getHome, getSite } from '@/lib/tina';

export default async function Home() {
  const [page, site] = await Promise.all([getHome(), getSite()]);
  return <HomeView page={page} s={site.data.site} />;
}
