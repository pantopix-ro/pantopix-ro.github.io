import type { Metadata } from 'next';
import '@fontsource/josefin-sans/400.css';
import '@fontsource/josefin-sans/500.css';
import '@fontsource/josefin-sans/600.css';
import '@fontsource/josefin-sans/700.css';
import '@fontsource/lato/300.css';
import '@fontsource/lato/400.css';
import '@fontsource/lato/700.css';
import '@fontsource/jetbrains-mono/400.css';
import './globals.css';
import './eip.css';
import { LogoSymbol } from '@/components/Logo';
import ChromeView from '@/components/views/ChromeView';
import { getSite } from '@/lib/tina';

export const metadata: Metadata = {
  metadataBase: new URL('https://pantopix.ro'),
  title: { default: 'PANTOPIX RO · Senior software engineers in Cluj', template: '%s · PANTOPIX RO' },
  description: 'Web, mobile and SaaS products, platforms, AI features and cloud. A senior team in Cluj, part of the German PANTOPIX group since 2010.',
  openGraph: { siteName: 'PANTOPIX RO', type: 'website' },
  // Tab icon and phone home-screen icon, from "PXro logo/Icon tab.png" (180x180)
  icons: {
    icon: [{ url: '/favicon-32.png', sizes: '32x32', type: 'image/png' }, { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSite();
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <LogoSymbol />
        <ChromeView site={site}>{children}</ChromeView>
      </body>
    </html>
  );
}
