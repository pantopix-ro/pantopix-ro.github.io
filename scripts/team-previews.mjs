// Writes content/team/previews.json: a tiny grey preview of every team photo, as a data URI. The Team rows paint
// it under each photo, so a row on a slow connection shows soft shapes while the real photo loads, never an
// empty box. Run it after adding or renaming a photo in public/team/group or public/team/individual:
//   node scripts/team-previews.mjs
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const out = {};
for (const dir of ['team/group', 'team/individual']) {
  const abs = path.join(root, 'public', dir);
  for (const f of fs.readdirSync(abs).filter((x) => /\.(webp|jpe?g|png)$/i.test(x)).sort()) {
    const buf = await sharp(path.join(abs, f)).resize({ width: 24 }).grayscale().webp({ quality: 40 }).toBuffer();
    out['/' + dir + '/' + encodeURIComponent(f)] = 'data:image/webp;base64,' + buf.toString('base64');
  }
}
fs.writeFileSync(path.join(root, 'content/team/previews.json'), JSON.stringify(out, null, 1) + '\n');
console.log(Object.keys(out).length, 'previews,', JSON.stringify(out).length, 'bytes');
