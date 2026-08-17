/**
 * build-variations.mjs — emit a fully self-contained variations sheet.
 *
 * Downloads every candidate face and inlines it as a base64 woff2, so the
 * output HTML renders identically anywhere with no network access. That
 * matters because some sandboxes block api.fontshare.com, which would make
 * the General Sans rows silently fall back to Arial and look like a match
 * they are not.
 *
 * The two-line lockup is JUSTIFIED: the subline is tracked and scaled so it
 * ends flush with the wordmark. That cannot be expressed in static CSS, so
 * the emitted page measures and fits it at runtime (see the fit() script).
 *
 * Run: node public/brand/build-variations.mjs
 *
 * To regenerate the PDF at the repo root (A3 landscape, 5 pages) — the print
 * styles at the bottom of the emitted <style> block handle page breaks and
 * force background printing:
 *
 *   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
 *     --headless=new --disable-gpu --no-pdf-header-footer \
 *     --virtual-time-budget=20000 --run-all-compositor-stages-before-draw \
 *     --print-to-pdf="$PWD/ASAP-logo-lockup-variations.pdf" \
 *     "file://$PWD/public/brand/variations.html"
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
    out += block.replace(
      /src:[^;]+;/,
      `src: url(data:font/woff2;base64,${buf.toString("base64")}) format('woff2');`
    ) + "\n";
  }
  console.log(`✓ ${src.label}: ${hit}/${blocks.length} face(s) inlined`);
}

await writeFile(path.join(HERE, "fonts.inline.css"), out);
console.log(`✓ fonts.inline.css — ${inlined} faces, ${(Buffer.byteLength(out) / 1024).toFixed(0)} KB`);

/* ==========================================================================
   Sheet. Colors are literals rather than tokens because this file must render
   with no sibling stylesheet; they are copied from design-system/tokens.css.
   ========================================================================== */
const C = {
  cream: "#f8faf0", sand: "#e6e6d1", forest: "#072c2c",
  lime: "#d0ffa8", olive: "#616659", sage: "#c9ccbe", ink: "#000000",
};

/* [no, name, family, spec, weight, transform, tracking, capAdj, variation] */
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
  /* One flat color at full opacity throughout. Separation comes from gaps and
     stroke weight, never from transparency — mixed opacities read as three
     different greys rather than one mark, and degrade badly when scaled down. */
  return `<svg width="${w}" height="${size}" viewBox="0 0 100 108" fill="none" style="color:${color};flex:none" aria-hidden="true">
<path d="M14.29 32.01 A38 38 0 0 1 85.71 32.01" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
<path d="M85.71 57.99 A38 38 0 0 1 14.29 57.99" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>
<path d="M2 39 L24 35 L24 47 L2 54 Z" fill="currentColor"/>
<path d="M98 39 L76 35 L76 47 L98 54 Z" fill="currentColor"/>
<path d="M50 16 L74 29 L74 55 L50 68 L26 55 L26 29 Z" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>
<path d="M26 29 L50 42 L74 29 M50 42 L50 68" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M62 54 L62 42 M57.8 46.2 L62 42 L66.2 46.2" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M50 71 L53.5 84 L50 106 L46.5 84 Z" fill="currentColor"/>
<path d="M37 67 L40 79 L37 95 L34 79 Z" fill="currentColor"/>
<path d="M63 67 L66 79 L63 95 L60 79 Z" fill="currentColor"/></svg>`;
}

/** Two-line lockup. The subline's font-size is a placeholder — fit() overwrites it. */
function lockup(c, wmSize, markColor, inkColor, subColor, oneLine = false) {
  const [, , family, , weight, tt, ls, adj, vf] = c;
  const fs = (wmSize * adj).toFixed(1);
  const mark = Math.round(wmSize * adj * (oneLine ? 3.3 : 2.35));
  const gap = Math.max(9, Math.round(mark * 0.17));
  const vfs = vf ? `font-variation-settings:${vf};` : "";
  const sub = oneLine ? "" : `<span class="sb" style="font-family:${family},sans-serif;font-weight:${weight};text-transform:uppercase;letter-spacing:.08em;${vfs}color:${subColor};white-space:nowrap;display:inline-block;margin-top:${(wmSize * 0.2).toFixed(1)}px;font-size:12px">An ASAP Semiconductor Website</span>`;
  return `<span class="lk" style="display:inline-flex;align-items:center;gap:${gap}px">${svgMark(mark, markColor)}<span style="display:flex;flex-direction:column;align-items:flex-start;line-height:1"><span class="wm" style="font-family:${family},sans-serif;font-size:${fs}px;font-weight:${weight};text-transform:${tt};letter-spacing:${ls};${vfs}color:${inkColor};white-space:nowrap;display:inline-block">ASAP Supply Chain</span>${sub}</span></span>`;
}

const meta = `font:500 11px ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:${C.olive}`;
const cellB = `1px solid rgba(7,44,44,.16)`;
const readout = `<span class="readout" style="color:${C.olive}"></span>`;

const big = CANDIDATES.map(c => `<div class="blk" style="border:${cellB};padding:22px 26px;background:${C.cream};overflow-x:auto;margin-bottom:12px">
<div style="${meta};margin-bottom:16px"><b style="color:${C.ink};font-weight:500">${c[0]} ${c[1]}</b> &nbsp;${c[3]} &nbsp;${readout}</div>
${lockup(c, 30, C.forest, C.ink, C.olive)}</div>`).join("");

const bars = CANDIDATES.map(c => `<div class="blk" style="margin-bottom:14px">
<div style="${meta};margin-bottom:6px">${c[0]} ${c[1]} &nbsp;${readout}</div>
<div style="height:68px;display:flex;align-items:center;gap:26px;padding:0 20px;border:${cellB};background:${C.cream};overflow-x:auto">
${lockup(c, 17, C.forest, C.ink, C.olive)}
<span style="margin-left:auto;display:flex;gap:20px;flex:none;font-family:'General Sans',sans-serif;font-size:14px;font-weight:500;color:${C.ink}"><span>Capabilities</span><span>Catalog</span><span>Quality</span><span>About</span></span>
<span style="flex:none;background:${C.forest};color:${C.cream};font-family:'General Sans',sans-serif;font-size:11px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;padding:9px 13px">Instant RFQ</span></div></div>`).join("");

const TOP = [CANDIDATES[1], CANDIDATES[4], CANDIDATES[6]];
const flips = TOP.map(c => `<div style="margin-bottom:12px">
<div style="${meta};margin-bottom:6px">${c[0]} ${c[1]}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(7,44,44,.2);border:${cellB}">
<div class="blk" style="background:${C.cream};padding:26px 22px;overflow-x:auto">${lockup(c, 24, C.forest, C.ink, C.olive)}</div>
<div class="blk" style="background:${C.forest};padding:26px 22px;overflow-x:auto">${lockup(c, 24, C.lime, C.cream, C.sage)}</div>
</div></div>`).join("");

const oneVsTwo = TOP.map(c => `<div style="margin-bottom:12px">
<div style="${meta};margin-bottom:6px">${c[0]} ${c[1]}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(7,44,44,.2);border:${cellB}">
<div class="blk" style="background:${C.cream};padding:26px 22px;overflow-x:auto"><div style="${meta};margin-bottom:14px">Wordmark only</div>${lockup(c, 24, C.forest, C.ink, C.olive, true)}</div>
<div class="blk" style="background:${C.cream};padding:26px 22px;overflow-x:auto"><div style="${meta};margin-bottom:14px">With subline</div>${lockup(c, 24, C.forest, C.ink, C.olive)}</div>
</div></div>`).join("");

const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>ASAP Supply Chain — lockup with subline</title>
<style>
${out}
body{margin:0;padding:28px;background:${C.cream};color:${C.ink};font-family:'General Sans',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
h2{font-size:17px;font-weight:500;letter-spacing:-.02em;margin:0 0 4px}
p.sub{margin:0 0 18px;font-size:13px;color:${C.olive};line-height:1.5;max-width:74ch}
section{margin-bottom:44px}
.warn{color:#9e0e19;font-weight:500}

/* Print / PDF. A3 landscape gives ~1511px of content width, which keeps the
   two-up grid and the full-width header bars unclipped. print-color-adjust is
   required or Chrome drops the cream and forest backgrounds, which would strip
   the whole point of the theme-flip section. */
@page { size: A3 landscape; margin: 10mm; }
@media print {
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { padding: 0; }
  section { break-inside: avoid; margin-bottom: 30px; }
  .blk, .grid > div { break-inside: avoid; }
  h2 { break-after: avoid; }
}
</style></head><body>

<section>
<h2>1 — Two-line lockup, all nine candidates</h2>
<p class="sub">Subline justified to the wordmark width, muted color, same weight. The measured subline
size is printed beside each label. Mark is a silhouette stand-in matching the real mark's proportions.</p>
${big}
</section>

<section>
<h2>2 — At real header size</h2>
<p class="sub">A 17px wordmark in the live 68px bar with nav and RFQ button. Any subline printed in red
has fallen below 9px, the practical floor for tracked uppercase.</p>
${bars}
</section>

<section>
<h2>3 — With and without the subline</h2>
<p class="sub">Same size, so you can judge how much the subline changes the lockup's weight and balance.</p>
${oneVsTwo}
</section>

<section>
<h2>4 — Theme flip</h2>
<p class="sub">Forest on cream, lime on forest. Subline takes the muted token in both — olive on cream, sage on forest.</p>
${flips}
</section>

<script>
function textWidth(el){
  var r=document.createRange();
  r.selectNodeContents(el);
  return r.getBoundingClientRect().width;
}
function fit(){
  document.querySelectorAll('.blk').forEach(function(blk){
    var lk=blk.querySelector('.lk'); if(!lk) return;
    var wm=lk.querySelector('.wm'), sb=lk.querySelector('.sb');
    if(!wm||!sb) return;
    var W=textWidth(wm);
    sb.style.fontSize='100px';
    var w100=textWidth(sb);
    if(!w100||!W) return;
    var size=100*W/w100;
    sb.style.fontSize=size.toFixed(2)+'px';
    var r=blk.querySelector('.readout');
    if(r){
      r.textContent='subline '+size.toFixed(1)+'px';
      if(size<9) r.className='readout warn';
    }
  });
}
if(document.fonts&&document.fonts.ready){document.fonts.ready.then(fit);}else{window.addEventListener('load',fit);}
window.addEventListener('resize',fit);
</script>
</body></html>`;

await writeFile(path.join(HERE, "variations.html"), html);
console.log(`✓ variations.html — ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB, self-contained`);
