// Usage: node scripts/extend-shoulder.cjs in.webp out.webp  (run from the repo root; used for public/team/portraits/bogdan.webp)
// Extends a cut-out portrait whose shoulder is cut by the right image edge: draws the shoulder on,
// following the slope of the last columns and rounding it down, filled with mirrored fabric and light shading.
const sharp = require('sharp');
const [src, out] = [process.argv[2], process.argv[3]];
(async () => {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const px = (x, y) => (y * W + x) * 4;
  const top = (x) => { for (let y = 0; y < H; y++) if (data[px(x, y) + 3] > 128) return y; return H; };
  const y0 = top(W - 1), s = (y0 - top(W - 41)) / 40;              // where and how steeply the cut shoulder runs
  const E = Math.round((H - y0) * 0.55);                          // how far the shoulder continues
  const NW = W + E, o = Buffer.alloc(NW * H * 4);
  for (let y = 0; y < H; y++) data.copy(o, y * NW * 4, y * W * 4, (y + 1) * W * 4);
  // boundary: keeps the original slope, then curves down to the bottom edge at x = R. The last part of the
  // canvas stays transparent, so the page's photo box (582x535, cropped from the right) never cuts the shoulder.
  const R = E * 0.62;
  const c = (H - y0 - Math.max(s, 0.2) * R) / (R * R);
  for (let x = 0; x < E; x++) {
    const yb = y0 + Math.max(s, 0.2) * x + c * x * x;
    const shade = 1 - 0.22 * Math.pow(x / E, 1.5);
    for (let y = Math.max(0, Math.floor(yb) - 2); y < H; y++) {
      const sx = Math.max(0, W - 2 - (x % Math.min(120, W - 2)));  // mirrored fabric from just inside the edge
      const i = px(sx, y), j = (y * NW + W + x) * 4;
      const a = Math.min(1, Math.max(0, y - yb + 1));               // soft 1px edge
      o[j] = data[i] * shade; o[j + 1] = data[i + 1] * shade; o[j + 2] = data[i + 2] * shade;
      o[j + 3] = Math.round(255 * a * (data[i + 3] / 255));
    }
  }
  // blend the seam: soften the hard change of shading over the last columns of the original
  await sharp(o, { raw: { width: NW, height: H, channels: 4 } }).webp({ quality: 82 }).toFile(out);
  console.log(`${W}x${H} -> ${NW}x${H}, shoulder from y=${y0}, slope ${s.toFixed(2)}, +${E}px`);
})();
