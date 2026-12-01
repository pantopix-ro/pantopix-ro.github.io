'use client';
// Hides the redesigned site's header and footer on the homepage, which carries its own.
import { usePathname } from 'next/navigation';

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  return path === '/' ? null : <>{children}</>;
}
