'use client';
// Hides the redesigned site's header and footer on the homepage, which carries its own (the page that was /classic/).
import { usePathname } from 'next/navigation';

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '';
  return path === '/' || path.startsWith('/classic') ? null : <>{children}</>;
}
