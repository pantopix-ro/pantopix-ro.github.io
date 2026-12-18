// Static build. Pages read content through Tina's GraphQL client, so `next build` runs inside `tinacms build`,
// which serves the files in content/ on a local port for the duration of the build.
//
// With NEXT_PUBLIC_TINA_CLIENT_ID and TINA_TOKEN set (Tina Cloud), the published /admin/ edits the live site:
// saves become commits on GitHub and trigger a redeploy. The pages are still built from the checked-out files.
// Without them the site builds the same way, and /admin/ is left out, because it could only talk to localhost.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const cloud = Boolean(process.env.NEXT_PUBLIC_TINA_CLIENT_ID && process.env.TINA_TOKEN);
// Ports apart from `npm run dev` (4001 / 9000), so a build can run next to the dev server.
const ports = ['--port', '4011', '--datalayer-port', '9011', '--noTelemetry'];
// tinacms leaves NODE_ENV=development behind after building the admin, which breaks `next build`, so set it here.
const next = '"NODE_ENV=production next build"';
const args = cloud
  ? ['build', '--content=local', ...ports, '-c', next]
  : ['build', '--local', '--skip-cloud-checks', ...ports, '-c', next];

// Next keeps fetch responses in .next/cache between builds, which would serve the previous build's content.
fs.rmSync('.next/cache/fetch-cache', { recursive: true, force: true });

console.log(cloud ? 'Tina Cloud credentials found: building with the live editor at /admin/.' : 'No Tina Cloud credentials: building without /admin/.');
const r = spawnSync('tinacms', args, { stdio: 'inherit', shell: true });
if (r.status !== 0) process.exit(r.status ?? 1);
if (!cloud) fs.rmSync('out/admin', { recursive: true, force: true });

// Pages served without a trailing slash. GitHub Pages serves /name from name.html, while a folder
// (name/index.html) only answers at /name/. So these pages are moved out of their folders after the build.
for (const name of ['insights-mihnea-lazar-interview', 'insights-bogdan-rad-interview-graph', 'insights-bogdan-rad-interview-kaisha', 'insights-silviu-ciora-interview-pim', 'insights-anuta-rad-navigator', 'insights-serena-nica-interview', 'insights-silviu-ciora-interview-iezeres', 'insights-andrei-milas-interview-structured-data']) {
  const dir = `out/${name}`;
  if (!fs.existsSync(`${dir}/index.html`)) continue;
  // Next adds the slash to the page's own canonical address too (trailingSlash in next.config)
  const html = fs.readFileSync(`${dir}/index.html`, 'utf8').replaceAll(`/${name}/"`, `/${name}"`);
  fs.writeFileSync(`out/${name}.html`, html);
  fs.rmSync(dir, { recursive: true, force: true });
}
