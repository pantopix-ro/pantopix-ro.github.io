// The Insights blog. It builds after Next.js and writes inside the Next.js output folder,
// so GitHub Pages still gets one artifact. See openspec/changes/add-insights-blog-astro/design.md, D3.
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
  vite: { server: { fs: { allow: ['..'] } } },
});
