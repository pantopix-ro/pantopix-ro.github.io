'use client';
// Header and footer from Site settings. useTina makes them update live in the Tina admin.
import { useTina } from 'tinacms/dist/react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SiteChrome from '@/components/SiteChrome';
import Analytics from '@/components/Analytics';
import type { TinaProps } from '@/lib/tina';

export default function ChromeView({ site, children }: { site: TinaProps; children: React.ReactNode }) {
  const s = useTina(site).data.site;
  return (
    <>
      <SiteChrome><Header nav={s.nav ?? []} cal={s.calendar} calLabel={s.calendarLabel} /></SiteChrome>
      <main id="main">{children}</main>
      <SiteChrome><Footer s={s} /></SiteChrome>
      <Analytics id={s.analytics?.gaMeasurementId} hosts={s.analytics?.hosts} />
    </>
  );
}
