import PrivacyView from '@/components/views/PrivacyView';
import { getPrivacy } from '@/lib/tina';

export const metadata = { title: 'Privacy policy' };

export default async function Privacy() {
  return <PrivacyView page={await getPrivacy()} />;
}
