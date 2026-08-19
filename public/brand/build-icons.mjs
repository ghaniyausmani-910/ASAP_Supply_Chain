/**
 * build-icons.mjs — generate every favicon from the brand mark itself
 * (public/images/Logo.png), so the tab icon and the site logo are the same
 * artwork.
 *
 * The mark is thin-stroke line art: strokes are 8px in a 380px canvas, which is
 * 0.34px at 16px. Downscaled naively it dissolves into a grey haze — measured,
 * only 1.6% of a 16px icon carried near-opaque ink. Four corrections, all
 * tuned by rendering ladders and looking at the actual pixels:
 *
 *   1. TIGHT CROP to the ink bounding box. The source carries ~58px of empty
 *      margin left and right, so the mark only filled part of the square.
 *      Re-centring on the ink lifted 16px coverage from 1.6% to 10.9% for free.
 *
 *   2. STROKE DILATION — a max-filter on the alpha plane grows the strokes so
 *      they survive the downscale. Radius is per-size — the smaller the target,
 *      the more growth it needs: r=3 at 32px, r=2 at 48px. Anything past ~r=6
 *      merges the fins and exhaust into a solid blob.
 *
 *   3. THE WHOLE MARK, at every size. An earlier revision cropped tab sizes to
 *      the upper 52% — the crate element alone — on the theory that one clean
 *      isometric box beats a shrunken whole. In the tab it did not read as a
 *      crop of the mark, it read as a broken image: the crate's cut edge landed
 *      flush on the plate's bottom border, so the icon looked like artwork that
 *      had failed to load fully. The full mark is used everywhere now. It is a
 *      crate on a finned body — the silhouette alone is distinctive, and a
 *      recognisable-but-small mark beats a bold fragment of one.
 *
 *   4. REAL MARGIN. The mark is tall (265x353 of ink, aspect 0.75), so a square
 *      icon letterboxes it and the long edge sets the scale. At the old 10%
 *      total margin the top and bottom clearances are 5% each — 0.8px at 16px,
 *      i.e. touching. 18% total puts ~1.4px of plate above and below, which is
 *      the difference between "small icon" and "cropped icon". Cost is about 3
 *      points of ink coverage; worth it.
 *
 *   5. SILHOUETTE AT 16px. Dilation buys legibility down to about 20px and then
 *      stops: on a 16px ladder every radius from r=1 to r=5 collapsed into the
 *      same green smudge, because growing the strokes only trades a thin haze
 *      for a fat one — it never recovers structure. Below that floor the mark's
 *      enclosed regions are flood-filled instead and it is painted as one solid
 *      shape, which reads as a definite object where an outline cannot. 32 and
 *      48 keep the strokes: those are the entries a 2x display picks for the
 *      tab, and at 32 real device pixels the line art resolves cleanly — the
 *      crate, the fins and the exhaust all separate. 48 needs less help than 32,
 *      so its dilation radius is smaller.
 *
 *   6. NO PLATE ON TAB ICONS, and that forces the mark colour. The plate used to
 *      solve contrast for free: lime-300 on forest-900 is 13.2:1 internally, so
 *      the tile was legible whatever chrome sat behind it. Dropping it makes the
 *      chrome the background, and the chrome is not one colour — measured
 *      against #ffffff, #f2f2f2, #dee1e6 (light strips), #35363a, #202124 and
 *      #000000 (dark strips), no brand green clears 3:1 on all six:
 *
 *        lime-300 #d0ffa8   worst 1.01:1   invisible on anything light
 *        lime-400 #bff08a   worst 1.00:1   same
 *        forest   #072c2c   worst 1.08:1   invisible on anything dark
 *        lime-700 #4d7c0f   worst 2.42:1   the best any TOKEN manages
 *
 *      Untokenised mid-greens do marginally better (#5c8f14 reaches 2.97:1) and
 *      are still short of 3:1, so inventing a colour buys half a point of
 *      contrast at the cost of leaving the palette. lime-700 it is — already the
 *      documented "only lime usable as text/bar on cream". It clears 3:1 on every
 *      light strip and on #202124, and dips to 2.42:1 only on Chrome's
 *      active-tab grey, where the mark is muted but still plainly a shape.
 *
 *      If maximum contrast ever matters more than a single file, the fix is two
 *      icons behind `<link rel="icon" media="(prefers-color-scheme: dark)">` —
 *      lime-300 for dark chrome, forest for light. Support is uneven, which is
 *      why it is not the default.
 *
 *   7. LINE ART IS THE CHOSEN LOOK — outlined crate, not a filled blob. Every
 *      icon uses it EXCEPT the 16px .ico entry, which cannot. Measured at 16px,
 *      counting pixels above 200 alpha as solid ink and 40-200 as haze:
 *
 *        silhouette   61/256 solid   66% of ink is solid   reads as a shape
 *        strokes r=2   2/256 solid    2% of ink is solid   reads as a smudge
 *        strokes r=3   2/256 solid    2%
 *        strokes r=4  10/256 solid   10%
 *        strokes r=6  29/256 solid   29%   still mostly haze
 *
 *      No radius recovers it — growing strokes only trades thin haze for fat
 *      haze, and past r=4 the enclosed regions start closing up into the
 *      silhouette anyway. So 16px stays the silhouette; it is the 1x-display
 *      fallback and the .ico declares an exact 16x16 match, so browsers that do
 *      size selection take it there and take the line art everywhere else.
 *
 *      icon.png is the exception's exception: one 48px file that a browser may
 *      rescale to 32 or 16 itself, so its strokes are grown to r=4 rather than
 *      the r=2 used for the .ico's own 48 entry. On a 48->32 ladder r=4 held the
 *      crate cleanly where r=2 began to thin out.
 *
 *   8. ENTRY ORDER IS LARGEST-FIRST, and it is load-bearing. Next writes the
 *      `sizes` attribute on <link rel="icon"> from the .ico's FIRST directory
 *      entry, not from all of them. Emitted ascending, the page declared
 *      `sizes="16x16"` for a container that also held 32 and 48 — so a browser
 *      doing size selection had nothing better advertised, took the file as a
 *      16px icon, and rendered the one entry that is deliberately NOT the line
 *      art. The tab showed the filled silhouette on hi-dpi screens that had the
 *      pixels for the outline. Emitting 48 first makes the declaration
 *      `sizes="48x48"`, the outline becomes what browsers reach for, and the
 *      16px silhouette stays in the container for displays that genuinely ask
 *      for 16. Ascending order is only a convention; nothing parses it as one.
 *
 * A single SVG favicon can do none of this per-size, which is why app/icon.svg
 * was retired — it would render the raw 0.34px strokes at 16px.
 *
 * Run: node public/brand/build-icons.mjs
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../..");
const SRC = path.join(REPO, "public", "images", "Logo.png");

const PLATE = { r: 7, g: 44, b: 44 };      // --forest-900 #072c2c
const MARK = { r: 208, g: 255, b: 168 };   // --lime-300  #d0ffa8 — on a plate only
const MARK_BARE = { r: 77, g: 124, b: 15 };// --lime-700  #4d7c0f — unplated, see note 6
const MARGIN = 0.18;                       // share of the long edge, total — see note 4

/** Separable max-filter on an alpha plane — grows strokes by `r` px. */
function dilate(a, W, H, r) {
  if (r < 1) return a;
  const t = new Uint8Array(W * H), o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let m = 0;
    for (let d = -r; d <= r; d++) { const xx = x + d; if (xx < 0 || xx >= W) continue; const v = a[y * W + xx]; if (v > m) m = v; }
    t[y * W + x] = m;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let m = 0;
    for (let d = -r; d <= r; d++) { const yy = y + d; if (yy < 0 || yy >= H) continue; const v = t[yy * W + x]; if (v > m) m = v; }
    o[y * W + x] = m;
  }
  return o;
}

/**
 * Flood-fill inward from the canvas border and keep whatever the flood never
 * reaches: those are the regions the strokes enclose — the crate faces, the
 * fins, the inside of the cylinder. Filling them turns the outline into one
 * solid shape, leaving the mark's true outer contour untouched.
 */
function silhouette(a, W, H) {
  const outside = new Uint8Array(W * H);
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (outside[i] || a[i] > 40) continue;
    outside[i] = 1;
    const x = i % W, y = (i - x) / W;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1) stack.push(i + W);
  }
  const o = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) o[i] = (a[i] > 40 || !outside[i]) ? 255 : a[i];
  return o;
}

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const alpha = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) alpha[i] = data[i * 4 + 3];

// Ink bounding box — the source is padded, and that padding is wasted pixels.
let minx = W, maxx = 0, miny = H, maxy = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (alpha[y * W + x] <= 40) continue;
  if (x < minx) minx = x; if (x > maxx) maxx = x;
  if (y < miny) miny = y; if (y > maxy) maxy = y;
}
const cw = maxx - minx + 1, ch = maxy - miny + 1;
console.log(`source ${W}x${H} · ink ${cw}x${ch} at ${minx},${miny}`);

/* Every icon frames the same region: all of the ink. See note 3. */
const FULL = { left: minx, top: miny, width: cw, height: ch };
console.log(`region ${FULL.width}x${FULL.height} · aspect ${(cw / ch).toFixed(2)} · margin ${MARGIN}`);

/* The ways of painting the mark — see notes 2 and 5. */
const STROKES_32 = dilate(alpha, W, H, 3);
const STROKES_48 = dilate(alpha, W, H, 2);
const STROKES_RESIZABLE = dilate(alpha, W, H, 4);   // see note 7
const SOLID = silhouette(alpha, W, H);
const LINE = alpha;

/** One square icon, letterboxed. `plate` null means leave it transparent, in
 *  which case `colour` has to carry the contrast on its own — see note 6.
 *
 *  Deliberately TWO sharp passes. Within a single pipeline sharp always applies
 *  extend() AFTER resize() regardless of call order, so padding a square then
 *  resizing in one chain silently yields a non-square image the size of
 *  target+padding. Squaring up must finish before the resize begins. */
async function icon(size, region, plane, { colour = MARK, plate = PLATE } = {}) {
  const rgba = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    rgba[i * 4] = colour.r; rgba[i * 4 + 1] = colour.g; rgba[i * 4 + 2] = colour.b; rgba[i * 4 + 3] = plane[i];
  }
  const { width: rw, height: rh } = region;
  const side = Math.round(Math.max(rw, rh) * (1 + MARGIN));

  // Pass 1 — crop to the region and pad it out to a transparent square.
  const square = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } })
    .extract(region)
    .extend({
      top: Math.round((side - rh) / 2), bottom: side - rh - Math.round((side - rh) / 2),
      left: Math.round((side - rw) / 2), right: side - rw - Math.round((side - rw) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer();

  // Pass 2 — scale to target, and drop it on the plate only if there is one.
  let pipeline = sharp(square).resize(size, size);
  if (plate) pipeline = pipeline.flatten({ background: plate });
  const png = await pipeline.png({ compressionLevel: 9 }).toBuffer();

  const meta = await sharp(png).metadata();
  if (meta.width !== size || meta.height !== size) {
    throw new Error(`icon(${size}) produced ${meta.width}x${meta.height} — expected square ${size}`);
  }
  if (!plate && !meta.hasAlpha) {
    throw new Error(`icon(${size}) was asked for a transparent icon but has no alpha channel`);
  }

  const px = await sharp(png).ensureAlpha().raw().toBuffer();
  let lit = 0;
  for (let i = 0; i < px.length; i += 4) {
    // Plated: pixels closer to the mark colour than to the plate. Transparent:
    // there is nothing to compare against, so ink is simply opacity.
    if (plate ? px[i + 1] > (colour.g + plate.g) / 2 : px[i + 3] > 127) lit++;
  }
  return { png, coverage: (100 * lit / (size * size)).toFixed(1) };
}

/* ── ICO: 48 / 32 / 16, treatment chosen per size — see notes 5 and 8 ─────── */
const BARE = { colour: MARK_BARE, plate: null };
const ICO_TREATMENTS = [
  { size: 48, plane: STROKES_48, note: "strokes r=2" },
  { size: 32, plane: STROKES_32, note: "strokes r=3" },
  { size: 16, plane: SOLID, note: "silhouette " },
];
const ICO_SIZES = ICO_TREATMENTS.map((t) => t.size);
const entries = [];
for (const { size, plane, note } of ICO_TREATMENTS) {
  const { png, coverage } = await icon(size, FULL, plane, BARE);
  entries.push(png);
  console.log(`  ico ${String(size).padStart(3)}px  full mark  ${note}  transparent  ink ${coverage}%`);
}

/* sharp cannot encode ICO, so the container is assembled directly: a 6-byte
   ICONDIR, one 16-byte ICONDIRENTRY per size, then PNG payloads (Vista+ allows
   PNG-compressed entries). */
const dir = Buffer.alloc(6 + 16 * ICO_SIZES.length);
dir.writeUInt16LE(0, 0);
dir.writeUInt16LE(1, 2);
dir.writeUInt16LE(ICO_SIZES.length, 4);
let offset = dir.length;
ICO_SIZES.forEach((size, i) => {
  const e = 6 + 16 * i;
  dir.writeUInt8(size === 256 ? 0 : size, e);
  dir.writeUInt8(size === 256 ? 0 : size, e + 1);
  dir.writeUInt8(0, e + 2);
  dir.writeUInt8(0, e + 3);
  dir.writeUInt16LE(1, e + 4);
  dir.writeUInt16LE(32, e + 6);
  dir.writeUInt32LE(entries[i].length, e + 8);
  dir.writeUInt32LE(offset, e + 12);
  offset += entries[i].length;
});
const ico = Buffer.concat([dir, ...entries]);

/* Verify the directory does not lie about its payloads. A declared size that
   disagrees with the embedded PNG is a malformed ICO, and nothing downstream
   would report it. */
for (let i = 0; i < ICO_SIZES.length; i++) {
  const m = await sharp(entries[i]).metadata();
  if (m.width !== ICO_SIZES[i] || m.height !== ICO_SIZES[i]) {
    throw new Error(`ICO entry ${i} declares ${ICO_SIZES[i]}px but payload is ${m.width}x${m.height}`);
  }
}
await writeFile(path.join(REPO, "app", "favicon.ico"), ico);
console.log(`✓ app/favicon.ico  ${ICO_SIZES.join("/")}  ${(ico.length / 1024).toFixed(1)} KB  (payload sizes verified)`);

/* ── PNG icons Next.js links directly ─────────────────────────────────────
   icon.png is another tab-context icon, and it is the silhouette at 48px rather
   than strokes because Next links it as a sibling of the .ico and a browser is
   free to pick it and do its own downscale to 16px. The .ico can pick a
   treatment per size; this one file cannot, so its strokes are grown further
   than the .ico's own 48 entry — see note 7. It goes transparent with the tab
   icons.

   apple-icon.png KEEPS THE PLATE. iOS does not honour alpha in a home-screen
   icon — it composites the icon onto black — so a transparent one would not
   read as "no background", it would read as a black tile, and lime-700 on black
   is a dingy 4.2:1. It is only ever viewed large on a surface we cannot predict,
   so it keeps the forest plate and the brighter lime-300 line art. */
const PNGS = [
  { file: "icon.png", size: 48, region: FULL, plane: STROKES_RESIZABLE, opts: BARE, note: "full mark, strokes r=4, transparent" },
  { file: "apple-icon.png", size: 180, region: FULL, plane: LINE, opts: {}, note: "full mark, line art,  forest plate" },
];
for (const { file, size, region, plane, opts, note } of PNGS) {
  const { png, coverage } = await icon(size, region, plane, opts);
  await writeFile(path.join(REPO, "app", file), png);
  console.log(`✓ app/${file}  ${size}x${size}  ${note}  ink ${coverage}%  ${(png.length / 1024).toFixed(1)} KB`);
}
