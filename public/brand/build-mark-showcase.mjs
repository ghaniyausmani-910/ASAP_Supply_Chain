/**
 * build-mark-showcase.mjs — approval sheet for the NEW mark (public/images/Logo.png)
 * in the locked lockup and the locked palette.
 *
 * Nothing here touches the site. It emits public/brand/mark-showcase.html,
 * which is then printed to a PDF at the repo root for sign-off.
 *
 * The source is 380x380, ~88% transparent, and effectively single-colour
 * (#367bde). That means it can be re-tinted losslessly by rewriting RGB and
 * keeping the alpha channel — no masking, no per-colour artwork. Every tinted
 * variant below comes from that one file, so they cannot drift.
 *
 * Tinted PNGs are embedded as data URIs rather than CSS masks because Chrome's
 * print-to-PDF path is unreliable with mask-image, and this sheet exists to
 * become a PDF.
 *
 * Run: node public/brand/build-mark-showcase.mjs
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../..");
const SRC = path.join(REPO, "public", "images", "Logo.png");

/* Locked palette — copied from design-system/tokens.css. */
const C = {
  cream: "#f8faf0", sand: "#e6e6d1", forest: "#072c2c", pine: "#255453",
  lime: "#d0ffa8", olive: "#616659", sage: "#c9ccbe", ink: "#000000",
  blue: "#367bde", // the source colour, shown only for comparison
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const src = await readFile(SRC);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

/** Rewrite RGB to `color`, preserve alpha. Returns a PNG buffer. */
async function tint(color) {
  const [r, g, b] = hex(color);
  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    out[i] = r; out[i + 1] = g; out[i + 2] = b; out[i + 3] = data[i + 3];
  }
  return sharp(out, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
}

const uri = (buf) => `data:image/png;base64,${buf.toString("base64")}`;

const TINTS = {};
for (const k of ["forest", "lime", "cream", "ink", "sage", "blue"]) {
  TINTS[k] = uri(await tint(C[k]));
}

/* ── Ink coverage: how much of the mark actually survives at small sizes ─────
   This mark is thin-stroke line art, so the interesting number is not "is it
   there" but "how many pixels carry any ink at all" once downscaled. */
const SMALL = [16, 20, 24, 32, 48, 64];
const smallShots = {};
const coverage = [];
for (const s of SMALL) {
  const shrunk = await sharp(await tint(C.forest)).resize(s, s, { fit: "contain",
    background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const px = await sharp(shrunk).ensureAlpha().raw().toBuffer();
  let inked = 0, strong = 0;
  for (let i = 3; i < px.length; i += 4) {
    if (px[i] > 12) inked++;
    if (px[i] > 128) strong++;
  }
  coverage.push({ size: s, inked: +(100 * inked / (s * s)).toFixed(1), strong: +(100 * strong / (s * s)).toFixed(1) });
  // magnify with nearest-neighbour so the PDF shows the true pixel grid
  smallShots[s] = uri(await sharp(shrunk).resize(s * 10, s * 10, { kernel: "nearest" }).png().toBuffer());
}
console.log("Ink coverage after downscale (forest tint):");
for (const c of coverage) console.log(`  ${String(c.size).padStart(2)}px  any-ink ${c.inked}%  solid ${c.strong}%`);

/* ── Fonts: only the two faces this sheet uses ──────────────────────────── */
const allFonts = await readFile(path.join(HERE, "fonts.inline.css"), "utf8");
const faces = (allFonts.match(/@font-face\s*\{[\s\S]*?\}/g) || []).filter((b) =>
  /font-family:\s*'(Archivo|General Sans)'/.test(b)
);
console.log(`✓ embedded ${faces.length} font faces (Archivo + General Sans)`);

/* ── Lockup ─────────────────────────────────────────────────────────────── */
const SUBLINE_RATIO = 0.5074; // locked — see components/chrome/Logo.jsx
const ASPECT = width / height;

function markImg(size, tintKey) {
  const w = Math.round(size * ASPECT);
  return `<img src="${TINTS[tintKey]}" width="${w}" height="${size}" alt=""
    style="width:${w}px;height:${size}px;flex:none;display:block"/>`;
}

function lockup(wmSize, tintKey, inkColor, subColor, { subline = true, markScale = 2.35 } = {}) {
  const mark = Math.round(wmSize * markScale);
  const gap = Math.max(9, Math.round(mark * 0.19));
  const sub = subline
    ? `<span style="font-family:Archivo,sans-serif;font-weight:600;text-transform:uppercase;font-size:${(wmSize * SUBLINE_RATIO).toFixed(2)}px;letter-spacing:.08em;margin-right:-.08em;margin-top:${(wmSize * 0.22).toFixed(1)}px;color:${subColor};white-space:nowrap">An ASAP Semiconductor Website</span>`
    : "";
  return `<span style="display:inline-flex;align-items:center;gap:${gap}px">${markImg(mark, tintKey)}<span style="display:flex;flex-direction:column;align-items:flex-start;line-height:1"><span style="font-family:Archivo,sans-serif;font-weight:600;text-transform:uppercase;font-size:${wmSize}px;letter-spacing:.02em;margin-right:-.02em;color:${inkColor};white-space:nowrap">ASAP Supply Chain</span>${sub}</span></span>`;
}

const meta = `font:500 11px ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:${C.olive}`;
const bd = "1px solid rgba(7,44,44,.16)";

/* Section 1 — the four palette treatments that follow the system's theme flip */
const TREATMENTS = [
  { tag: "Forest mark on cream — the light default", bg: C.cream, mark: "forest", ink: C.ink, sub: C.olive },
  { tag: "Lime mark on forest — the dark flip", bg: C.forest, mark: "lime", ink: C.cream, sub: C.sage },
  { tag: "Cream mark on forest — quieter dark option", bg: C.forest, mark: "cream", ink: C.cream, sub: C.sage },
  { tag: "Ink mark on cream — mono / print / fax", bg: C.cream, mark: "ink", ink: C.ink, sub: C.olive },
];

const palette = TREATMENTS.map((t) => `<div style="border:${bd};background:${t.bg};padding:30px 34px">
<div style="${meta};color:${t.bg === C.forest ? C.sage : C.olive};margin-bottom:20px">${t.tag}</div>
${lockup(26, t.mark, t.ink, t.sub)}</div>`).join("");

/* Section 2 — as-generated blue, for comparison only */
const compare = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(7,44,44,.2);border:${bd}">
<div style="background:${C.cream};padding:28px 32px"><div style="${meta};margin-bottom:18px">Source blue #367bde on cream</div>${lockup(24, "blue", C.ink, C.olive)}</div>
<div style="background:${C.cream};padding:28px 32px"><div style="${meta};margin-bottom:18px">Forest #072c2c on cream</div>${lockup(24, "forest", C.ink, C.olive)}</div>
<div style="background:${C.forest};padding:28px 32px"><div style="${meta};color:${C.sage};margin-bottom:18px">Source blue on forest</div>${lockup(24, "blue", C.cream, C.sage)}</div>
<div style="background:${C.forest};padding:28px 32px"><div style="${meta};color:${C.sage};margin-bottom:18px">Lime #d0ffa8 on forest</div>${lockup(24, "lime", C.cream, C.sage)}</div>
</div>`;

/* Section 3 — the real surfaces, at the sizes the component actually renders */
const surfaces = `
<div style="${meta};margin-bottom:8px">Header · 68px bar · 20px wordmark · mark 47px</div>
<div style="height:68px;display:flex;align-items:center;gap:26px;padding:0 22px;border:${bd};background:${C.cream};margin-bottom:22px">
${lockup(20, "forest", C.ink, C.olive)}
<span style="margin-left:auto;display:flex;gap:20px;flex:none;font-family:'General Sans',sans-serif;font-size:14px;font-weight:500;color:${C.ink}"><span>Capabilities</span><span>Catalog</span><span>Quality</span><span>About</span></span>
<span style="flex:none;background:${C.forest};color:${C.cream};font-family:'General Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:9px 13px">Instant RFQ</span></div>

<div style="${meta};margin-bottom:8px">Header · below xl · 16px wordmark · no subline</div>
<div style="height:68px;display:flex;align-items:center;gap:22px;padding:0 22px;border:${bd};background:${C.cream};margin-bottom:22px">
${lockup(16, "forest", C.ink, C.olive, { subline: false })}
<span style="margin-left:auto;flex:none;background:${C.forest};color:${C.cream};font-family:'General Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:9px 13px">Instant RFQ</span></div>

<div style="${meta};color:${C.sage};margin-bottom:8px">Footer · dark band · 22px wordmark · mark 52px</div>
<div style="display:flex;align-items:center;gap:26px;padding:26px 22px;border:${bd};background:${C.forest}">
${lockup(22, "lime", C.cream, C.sage)}
<span style="margin-left:auto;font-family:'General Sans',sans-serif;font-size:13px;color:${C.sage}">© 2026 ASAP Semiconductor LLC. All rights reserved.</span></div>`;

/* Section 4 — small sizes, true pixels */
const smalls = SMALL.map((s) => {
  const c = coverage.find((x) => x.size === s);
  const risk = c.strong < 8;
  return `<span style="display:flex;flex-direction:column;align-items:center;gap:8px">
<img src="${smallShots[s]}" width="${Math.min(s * 10, 300)}" style="width:${Math.min(s * 10, 300)}px;image-rendering:pixelated;border:${bd}" alt=""/>
<span style="${meta}">${s}px</span>
<span style="${meta};color:${risk ? "#9e0e19" : C.olive}">solid ${c.strong}%</span></span>`;
}).join("");

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>ASAP Supply Chain — new mark, palette &amp; lockup</title>
<style>
${faces.join("\n")}
body{margin:0;padding:30px;background:${C.cream};color:${C.ink};font-family:'General Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
h1{font-size:21px;font-weight:500;letter-spacing:-.02em;margin:0 0 6px}
h2{font-size:16px;font-weight:500;letter-spacing:-.02em;margin:0 0 5px}
p.sub{margin:0 0 20px;font-size:13px;color:${C.olive};line-height:1.55;max-width:96ch}
section{margin-bottom:40px}
.stack>*+*{margin-top:12px}
@page{size:A3 landscape;margin:10mm}
@media print{
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  body{padding:0}
  section{break-inside:avoid;margin-bottom:26px}
  h1,h2{break-after:avoid}
}
</style></head><body>

<section>
<h1>New mark — palette &amp; lockup for approval</h1>
<p class="sub">Source artwork is public/images/Logo.png (380&times;380, transparent, single-colour #367bde).
Every version below is that one file re-tinted to a locked token — the RGB is rewritten and the alpha
channel kept, so there is no separate artwork per colour and the variants cannot drift apart.
Wordmark is the locked spec: Archivo 600, uppercase, +0.02em, with the subline justified flush at
0.5074&times; the wordmark size. <strong>Nothing in the site has been changed.</strong></p>
</section>

<section>
<h2>1 — The four palette treatments</h2>
<p class="sub">The system's rule is a theme flip: forest on cream, lime on forest, and lime is never
placed on cream. The third and fourth are the quieter alternates for a dark band and for
single-colour print.</p>
<div class="stack">${palette}</div>
</section>

<section>
<h2>2 — Source blue vs our palette</h2>
<p class="sub">Direct comparison, same size. The blue is outside the locked palette; these panels are
what adopting it would actually look like beside cream and forest.</p>
${compare}
</section>

<section>
<h2>3 — Real surfaces at real sizes</h2>
<p class="sub">The three states the Logo component renders today: full lockup in the 68px header at xl,
compact lockup below xl, and the footer on its dark band.</p>
${surfaces}
</section>

<section>
<h2>4 — Small sizes, true pixel grid</h2>
<p class="sub">Magnified 10&times; with nearest-neighbour so the actual pixels are visible. "Solid" is the
share of the icon area carrying near-opaque ink — this mark is thin-stroke line art, so it thins out
rather than turning to mud. Figures under 8% are flagged red: legible as a shape, not as a cube.</p>
<div style="display:flex;align-items:flex-end;gap:26px;flex-wrap:wrap;border:${bd};padding:26px;background:${C.cream}">${smalls}</div>
</section>

</body></html>`;

await writeFile(path.join(HERE, "mark-showcase.html"), html);
console.log(`✓ mark-showcase.html — ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, self-contained`);
