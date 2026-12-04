// The Insights blog. It builds after Next.js and writes inside the Next.js output folder,
// so GitHub Pages still gets one artifact from one workflow. Next.js empties out/ when it starts,
// which is why the blog builds second.
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { BASE } from './base.mjs';

export default defineConfig({
  site: 'https://pantopix.ro',
  base: BASE,
  trailingSlash: 'always',
  outDir: '../out' + BASE,
  integrations: [mdx(), react()],
  // the blog reads content/ and src/components/ from the repository root
  // `@/` means the root src/, as in the Next.js code, so shared components resolve the same way in both builds
  vite: {
    server: { fs: { allow: ['..'] } },
    resolve: { alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) } },
  },
});
