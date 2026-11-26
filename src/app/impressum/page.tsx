import ImpressumView from '@/components/views/ImpressumView';
import { getSite } from '@/lib/tina';

export const metadata = { title: 'Impressum' };

export default async function Impressum() {
  return <ImpressumView site={await getSite()} />;
}
