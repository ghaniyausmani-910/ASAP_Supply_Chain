/**
 * build-variations.mjs — emit a fully self-contained variations sheet.
 *
 * Downloads every candidate face and inlines it as a base64 woff2, so the
 * output HTML renders identically anywhere with no network access. That
 * matters because some sandboxes block api.fontshare.com, which would make
 * the General Sans rows silently fall back to Arial and look like a match
 * they are not.
 *
 * Run: node public/brand/build-variations.mjs
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));

/* Google's css2 endpoint serves woff2 only to a modern UA. */
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/126.0 Safari/537.36";

const SOURCES = [
  { label: "General Sans", url: "https://api.fontshare.com/v2/css?f[]=general-sans@500,600" },
  {
    label: "Google set",
    url:
      "https://fonts.googleapis.com/css2" +
      "?family=Archivo:wdth,wght@62..125,400..700" +
      "&family=Space+Grotesk:wght@500" +
      "&family=Saira+Semi+Condensed:wght@600" +
      "&family=IBM+Plex+Sans+Condensed:wght@600" +
      "&family=Instrument+Sans:wght@600" +
      "&display=swap",
  },
];

async function get(url, asBuffer = false) {
  const r = await fetch(url, { headers: { "User-Agent": UA } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return asBuffer ? Buffer.from(await r.arrayBuffer()) : r.text();
}

/* Keep only latin. Fontshare emits no unicode-range, so those blocks are kept
   as-is; Google emits one @font-face per subset and we drop the non-latin ones. */
function latinOnly(css) {
  const blocks = css.match(/@font-face\s*\{[^}]*\}/g) || [];
  return blocks.filter(b => {
    const ur = b.match(/unicode-range:\s*([^;]+);/);
    if (!ur) return true;
    return /U\+0000-00FF|U\+0-00FF/i.test(ur[1]);
  });
}

let inlined = 0;
let out = "";

for (const src of SOURCES) {
  const css = await get(src.url);
  const blocks = latinOnly(css);
  let hit = 0;
  for (const block of blocks) {
    /* Fontshare quotes its urls, lists woff/ttf alongside woff2, and emits them
       protocol-relative (//cdn.fontshare.com/…). Google does none of that. */
    const m = block.match(/url\(\s*['"]?((?:https:)?\/\/[^)'"]+\.woff2)['"]?\s*\)/);
    if (!m) {
      const fam = (block.match(/font-family:\s*([^;]+);/) || [, "?"])[1];
      console.warn(`  ⚠ no woff2 source for ${fam.trim()} — skipped`);
      continue;
    }
    const href = m[1].startsWith("//") ? `https:${m[1]}` : m[1];
    const buf = await get(href, true);
    inlined++;
    hit++;
    /* Replace the whole src list with the single inlined woff2. */
    out += block.replace(
      /src:[^;]+;/,
      `src: url(data:font/woff2;base64,${buf.toString("base64")}) format('woff2');`
    ) + "\n";
  }
  console.log(`✓ ${src.label}: ${hit}/${blocks.length} face(s) inlined`);
}

await writeFile(path.join(HERE, "fonts.inline.css"), out);
const kb = (Buffer.byteLength(out) / 1024).toFixed(0);
console.log(`✓ fonts.inline.css — ${inlined} faces inlined, ${kb} KB`);

/* ==========================================================================
   Emit the standalone sheet. Colors are literals rather than tokens because
   this file must render with no sibling stylesheet; they are copied from
   design-system/tokens.css.
   ========================================================================== */
const C = {
  cream: "#f8faf0", sand: "#e6e6d1", forest: "#072c2c",
  lime: "#d0ffa8", olive: "#616659", ink: "#000000",
};

const CANDIDATES = [
  ["01", "General Sans", "'General Sans'", "500 · caps · +0.08em", 500, "uppercase", "0.08em", 1.0, ""],
  ["02", "General Sans", "'General Sans'", "500 · caps · +0.04em", 500, "uppercase", "0.04em", 1.0, ""],
  ["03", "General Sans", "'General Sans'", "600 · sentence · −0.025em", 600, "none", "-0.025em", 1.06, ""],
  ["04", "Archivo", "'Archivo'", "600 · caps · +0.02em", 600, "uppercase", "0.02em", 0.98, "'wdth' 100"],
  ["05", "Archivo Expanded", "'Archivo'", "600 · caps · wdth 125", 600, "uppercase", "0.01em", 0.98, "'wdth' 125"],
  ["06", "Space Grotesk", "'Space Grotesk'", "500 · caps · +0.04em", 500, "uppercase", "0.04em", 1.0, ""],
  ["07", "Saira Semi Condensed", "'Saira Semi Condensed'", "600 · caps · +0.05em", 600, "uppercase", "0.05em", 1.1, ""],
  ["08", "IBM Plex Sans Condensed", "'IBM Plex Sans Condensed'", "600 · caps · +0.05em", 600, "uppercase", "0.05em", 1.08, ""],
  ["09", "Instrument Sans", "'Instrument Sans'", "600 · caps · +0.05em", 600, "uppercase", "0.05em", 1.02, ""],
];

const RATIO = 386 / 418;

function svgMark(size, color) {
  const w = Math.round(size * RATIO);
  return `<svg width="${w}" height="${size}" viewBox="0 0 100 108" fill="none" style="color:${color};flex:none" aria-hidden="true">
<circle cx="50" cy="45" r="37" stroke="currentColor" stroke-width="5" opacity=".55" stroke-dasharray="30 9 46 9 46 9"/>
<path d="M6 52 L30 44 L30 60 L6 68 Z" fill="currentColor" opacity=".45"/>
<path d="M94 52 L70 44 L70 60 L94 68 Z" fill="currentColor" opacity=".45"/>
<path d="M50 16 L74 29 L74 55 L50 68 L26 55 L26 29 Z" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
<path d="M26 29 L50 42 L74 29 M50 42 L50 68" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
<path d="M62 45 L62 33 M57.5 37 L62 32.5 L66.5 37" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M50 70 L53 86 L50 106 L47 86 Z" fill="currentColor"/>
<path d="M38 66 L41 82 L38 96 L35 82 Z" fill="currentColor" opacity=".8"/>
<path d="M62 66 L65 82 L62 96 L59 82 Z" fill="currentColor" opacity=".8"/></svg>`;
}

function lockup(c, size, markColor, inkColor) {
  const [, , family, , weight, tt, ls, adj, vf] = c;
  const fs = (size * 0.3 * adj).toFixed(1);
  const gap = Math.max(8, Math.round(size * 0.2));
  const vfs = vf ? `font-variation-settings:${vf};` : "";
  return `<span style="display:inline-flex;align-items:center;gap:${gap}px">${svgMark(size, markColor)}<span style="font-family:${family},sans-serif;font-size:${fs}px;font-weight:${weight};text-transform:${tt};letter-spacing:${ls};${vfs}color:${inkColor};white-space:nowrap;line-height:1">ASAP Supply Chain</span></span>`;
}

const meta = `font:500 11px ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:${C.olive}`;
const cellB = `1px solid rgba(7,44,44,.16)`;

const sheet = CANDIDATES.map(c => `<div style="border:${cellB};padding:18px 22px;background:${C.cream};overflow-x:auto">
<div style="${meta};margin-bottom:14px"><b style="color:${C.ink};font-weight:500">${c[0]} ${c[1]}</b> &nbsp;${c[3]}</div>
${lockup(c, 46, C.forest, C.ink)}</div>`).join("");

const bars = CANDIDATES.map(c => `<div style="margin-bottom:14px">
<div style="${meta};margin-bottom:6px">${c[0]} ${c[1]}</div>
<div style="height:68px;display:flex;align-items:center;gap:28px;padding:0 20px;border:${cellB};background:${C.cream};overflow-x:auto">
${lockup(c, 34, C.forest, C.ink)}
<span style="margin-left:auto;display:flex;gap:22px;flex:none;font-family:'General Sans',sans-serif;font-size:14px;font-weight:500;color:${C.ink}"><span>Capabilities</span><span>Catalog</span><span>Quality</span><span>About</span></span>
<span style="flex:none;background:${C.forest};color:${C.cream};font-family:'General Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:10px 14px">Instant RFQ</span></div></div>`).join("");

const TOP = [CANDIDATES[1], CANDIDATES[4], CANDIDATES[6]];
const flips = TOP.map(c => `<div style="margin-bottom:14px">
<div style="${meta};margin-bottom:6px">${c[0]} ${c[1]}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(7,44,44,.2);border:${cellB}">
<div style="background:${C.cream};padding:26px 22px;overflow-x:auto"><div style="${meta};margin-bottom:12px">Forest on cream</div>${lockup(c, 40, C.forest, C.ink)}</div>
<div style="background:${C.forest};padding:26px 22px;overflow-x:auto"><div style="${meta};color:${C.sand};margin-bottom:12px">Lime on forest</div>${lockup(c, 40, C.lime, C.cream)}</div>
</div></div>`).join("");

const sizes = [16, 24, 32, 48, 64, 96].map(s =>
  `<span style="display:flex;flex-direction:column;align-items:center;gap:10px">${svgMark(s, C.forest)}<span style="${meta}">${s}px</span></span>`
).join("");

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>ASAP Supply Chain — wordmark variations</title>
<style>
${out}
body{margin:0;padding:28px;background:${C.cream};color:${C.ink};font-family:'General Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
h2{font-size:17px;font-weight:500;letter-spacing:-.02em;margin:0 0 4px}
p.sub{margin:0 0 18px;font-size:13px;color:${C.olive};line-height:1.5;max-width:70ch}
section{margin-bottom:44px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:860px){.grid{grid-template-columns:1fr}}
</style></head><body>

<section>
<h2>1 — The nine candidates</h2>
<p class="sub">Same mark, same size, forest fill on cream. Only the typeface changes. The mark shown is a
silhouette stand-in matching the generated mark's proportions.</p>
<div class="grid">${sheet}</div>
</section>

<section>
<h2>2 — At real header size</h2>
<p class="sub">A 34px mark in the live 68px bar with real nav links and the RFQ button. This is where
candidates fail: watch for the wordmark crowding the nav or going muddy.</p>
${bars}
</section>

<section>
<h2>3 — Theme flip, three leading candidates</h2>
<p class="sub">The locked accent rule: forest on cream, lime on forest. Lime is never placed on cream.</p>
${flips}
</section>

<section>
<h2>4 — Mark at small sizes</h2>
<p class="sub">The favicon reality check. Note that this stand-in is simpler than the real mark, so the
real artwork will degrade faster than what is shown here.</p>
<div style="display:flex;align-items:flex-end;gap:30px;flex-wrap:wrap;border:${cellB};padding:26px;background:${C.cream}">${sizes}</div>
</section>

</body></html>`;

await writeFile(path.join(HERE, "variations.html"), html);
console.log(`✓ variations.html — ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, self-contained`);
