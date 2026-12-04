// Builds the Astro blog into the Next.js output folder. Runs after `next build`, which empties out/.
// Two builders write one folder, so this stops when Next.js already wrote the blog's target:
// that means a Next.js route took the same address, and one of the two would overwrite the other.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASE } from '../blog/base.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'out');
const target = path.join(out, BASE);

if (!existsSync(path.join(out, 'index.html'))) {
  console.error('build-blog: out/index.html is missing. Run `next build` first; `npm run build` does both.');
  process.exit(1);
}
if (existsSync(target)) {
  console.error(`build-blog: out${BASE}/ exists before the blog build. A Next.js route or a file in public/ uses ${BASE}/. Remove it, or change BASE in blog/base.mjs.`);
  process.exit(1);
}
const r = spawnSync('npm', ['run', 'build', '--workspace', 'blog'], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
process.exit(r.status ?? 1);
