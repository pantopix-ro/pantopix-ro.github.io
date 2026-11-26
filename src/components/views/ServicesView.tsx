'use client';
import { useTina } from 'tinacms/dist/react';
import Services from '@/components/Services';
import type { TinaProps } from '@/lib/tina';

export default function ServicesView({ list }: { list: TinaProps }) {
  const items = (useTina(list).data.servicesConnection.edges ?? [])
    .map((e: any) => e?.node)
    .filter(Boolean)
    .map((n: any) => Object.assign(n, { slug: n._sys.filename }))
    .sort((a: any, b: any) => (a.order ?? 99) - (b.order ?? 99));
  return <Services items={items} />;
}
