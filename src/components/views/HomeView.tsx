'use client';
import { useTina } from 'tinacms/dist/react';
import Blocks from '@/components/blocks/Blocks';
import type { TinaProps } from '@/lib/tina';

// The homepage is a list of sections (Homepage → Sections in the editor). See src/components/blocks/.
export default function HomeView({ page, s }: { page: TinaProps; s: any }) {
  const h = useTina(page).data.home;
  return <Blocks owner={h} field="sections" prefix="HomeSections" s={s} />;
}
