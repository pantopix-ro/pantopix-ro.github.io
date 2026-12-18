'use client';
import { useTina } from 'tinacms/dist/react';
import Blocks from '@/components/blocks/Blocks';
import { OPEN_EVENT } from '@/components/Analytics';
import type { HomeExtras } from '@/components/home/sections';
import type { TinaProps } from '@/lib/tina';

// The homepage is a list of sections (Homepage → Sections in the editor). The footer stays fixed at the bottom.
export default function HomeView({ page, s, x }: { page: TinaProps; s: any; x: HomeExtras }) {
  const h = useTina(page).data.home;
  return (
    <div className="wx">
      <Blocks owner={h} field="sections" prefix="HomeSections" s={s} x={x} />
      <footer className="wx-foot">
        <div className="wx-wrap">
          <span>© 2026 PANTOPIX RO</span>
          <a href="/privacy/">Privacy policy</a>
          <button type="button" className="link-btn" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>Cookie settings</button>
          <span className="code">Company Code: {s.legal?.cui}</span>
          <a href={s.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">in</a>
        </div>
      </footer>
    </div>
  );
}
