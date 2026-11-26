import ServicesView from '@/components/views/ServicesView';
import Contact from '@/components/Contact';
import { getServices, getSite } from '@/lib/tina';

export const metadata = { title: 'Services' };

export default async function ServicesPage() {
  const [list, site] = await Promise.all([getServices(), getSite()]);
  return (
    <>
      <section className="page-hero dark glow">
        <div className="wrap">
          <span className="eyebrow">Services</span>
          <h1 style={{ marginTop: 12 }}>Software we build, run and staff</h1>
          <p className="lede">Seven services in three groups. Each one is part of an offer: Product development, Stabilise and scale, or Team augmentation.</p>
        </div>
      </section>
      <section style={{ background: 'var(--paper)' }}>
        <div className="wrap"><ServicesView list={list} /></div>
      </section>
      <Contact s={site.data.site} c={site.data.site.contact ?? {}} />
    </>
  );
}
