import AuditView from '@/components/views/AuditView';
import Contact from '@/components/Contact';
import { getAudit, getSite } from '@/lib/tina';

export const metadata = { title: 'Free audit', description: 'Five working days, two areas of your choice, and a written report with the changes worth making first.' };

export default async function Audit() {
  const [page, site] = await Promise.all([getAudit(), getSite()]);
  return (
    <>
      <AuditView page={page} />
      <Contact s={site.data.site} c={site.data.site.contact ?? {}} />
    </>
  );
}
