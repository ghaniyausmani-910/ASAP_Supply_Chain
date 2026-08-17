// Manufacturer identity — the single source of truth for every manufacturer the
// site names, and the data behind the `/manufacturer/[slug]` leaf (§7.4
// "per-manufacturer child listings"). Previously these names were scattered
// across the homepage marquee, the three A–Z directories, the global sidebar,
// the CAGE table, and the catalog rows; each linked into a pre-filled quote. Now
// a manufacturer name means one thing everywhere: its own parts page.
//
// This module is a leaf on purpose. It imports only `catalogs`/`taxonomy`/
// `mfr-slug` (all dependency-free) and is imported *by* home/directories/sidebar
// — never the reverse — so there is no import cycle to reason about.

import { catalogs } from "./catalogs";
import { cageCodes } from "./taxonomy";
import { manufacturerHref, mfrSlug } from "./mfr-slug";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// mfrSlug/manufacturerHref live in ./mfr-slug so a *client* component can build
// a manufacturer link without pulling this registry — and with it catalogs +
// taxonomy — into the browser bundle. Re-exported here because this is where the
// rest of the site expects to find them.
export { manufacturerHref, mfrSlug };

// The manufacturer-scoped quote that every one of these links used to point at.
// Still reachable — it's the "don't see your part?" escape hatch on the page.
export function manufacturerRfqHref(nameOrRecord) {
  const q = typeof nameOrRecord === "string" ? nameOrRecord : nameOrRecord.query ?? nameOrRecord.name;
  return `/rfq/search?type=Manufacturer&partno=${encodeURIComponent(q)}`;
}

// Fallback for a hand-typed slug that isn't in the registry. Only cosmetic —
// the page renders regardless (catch-all, no dead ends).
function nameFromSlug(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// ---------------------------------------------------------------------------
// Name sources. Each block below is consumed by exactly one surface as well as
// by the registry, so the page set and the link set can never drift apart.
// ---------------------------------------------------------------------------

// A–Z seeds shared by the Aviation and NSN manufacturer directories.
export const MFR_SEEDS = {
  A: ["Amphenol", "Airbus", "Allen-Bradley", "ATR", "Allied Wire and Cable"],
  B: ["Boeing", "Bell Helicopter", "Beta Technics", "BAE Systems"],
  C: ["Collins Aerospace", "Caton Connector", "Curtiss-Wright"],
  D: ["Daniels Manufacturing", "Dow Elco", "Ducommun"],
  E: ["Eaton", "Elma Electronic", "Esterline"],
  G: ["GE Aviation", "Glenair", "Goodrich", "Grinnell Corp"],
  H: ["Honeywell Aerospace", "Hydraflow", "Howell Electric"],
  L: ["Leidos", "Leach International", "Littelfuse", "Linear Technology"],
  M: ["Moog Inc", "Meggitt", "Murata", "MS Aerospace"],
  P: ["Parker Hannifin", "Persistent Systems", "Pratt & Whitney"],
  S: ["Safran", "Simmonds Precision", "Sealtron", "SPS Technologies"],
  T: ["TE Connectivity", "Tripp Lite", "Textron"],
};

export const CONNECTOR_MFR_SEEDS = {
  A: ["Amphenol", "Airborn"],
  C: ["Cinch Connectors", "Conesys"],
  G: ["Glenair", "Positronic"],
  I: ["ITT Cannon"],
  S: ["Souriau", "Sealtron"],
  T: ["TE Connectivity", "Times Microwave"],
};

// Per-letter filler for letters with no real seeds, one generator per directory.
export const aviationMfrFallback = (l) => [`${l}-Aero Components`, `${l}tech Industries`];
export const nsnMfrFallback = (l) => [`${l}-Defense Systems`, `${l}national Corp`];
export const connectorMfrFallback = (l) => [`${l}-Connect Systems`];

// The global right-rail list (§2 PageSidebar).
export const SIDEBAR_MFRS = [
  "Tripp Lite", "ATR", "Persistent Systems LLC", "Leidos Inc",
  "Allied Wire and Cable Inc", "Surefire LLC", "Dow Elco Inc",
  "Elma Electronic Inc", "Howell Electric", "Leach International",
  "SAI Hydraulics Inc", "Unipower LLC", "Simmonds Precision",
  "Sealtron Inc", "Daniels Manufacturing", "Caton Connector Corp",
];

// ---------------------------------------------------------------------------
// Logo records (§6.7 Manufacturers band). Self-hosted transparent webp marks.
// `query` is the term the manufacturer-scoped RFQ is pre-filled with when it
// differs from the display name. Ordered for marquee rhythm (recognizable-first,
// wide/narrow interleaved), not alphabetically.
// ---------------------------------------------------------------------------

// Case matters: this must match the on-disk directory EXACTLY. macOS is
// case-insensitive so a wrong-case path still resolves locally, but Vercel
// serves from a case-sensitive filesystem and every mark 404s in production.
const MFR_LOGO_DIR = "/images/Manufacturers/Manufacturers";

// Per-logo crop box. Each source webp is a fixed export canvas (254×56 or
// 100×55) with the real artwork floating in a different amount of transparent
// padding — so object-contain alone left some marks tiny, some huge, and none
// truly flush-left (it aligns the canvas, not the artwork). These values were
// derived by measuring each logo's real ink (non-transparent) bounding box,
// then: (a) sizing every mark into one tight visual band so they read as the
// same size regardless of shape, and (b) cropping the padding so the artwork
// sits flush-left and vertically centered. Per logo (px):
//   w,h   = visible (cropped) size    — the zone the artwork fills
//   cW,cH = rendered full-canvas size — the <img> is scaled to this
//   mL,mT = offset of the img in the zone — negative, crops the padding
// The zone is overflow-hidden; see <ManufacturerLogo>. Keyed by `file`.
const MFR_LOGO_BOX = {
  boeing: { w: 120, h: 27, cW: 136, cH: 30, mL: -9, mT: -2 },
  "lockheed-martin": { w: 123, h: 26, cW: 123, cH: 27, mL: 0, mT: 0 },
  honeywell: { w: 129, h: 25, cW: 137, cH: 30, mL: -4, mT: -4 },
  "ge-aviation": { w: 120, h: 35, cW: 121, cH: 67, mL: 0, mT: -16 },
  eaton: { w: 120, h: 32, cW: 120, cH: 66, mL: 0, mT: -17 },
  parker: { w: 103, h: 40, cW: 103, cH: 56, mL: 0, mT: -8 },
  goodrich: { w: 120, h: 36, cW: 128, cH: 70, mL: -4, mT: -17 },
  rexroth: { w: 103, h: 40, cW: 185, cH: 41, mL: -41, mT: -1 },
  freescale: { w: 120, h: 37, cW: 187, cH: 41, mL: -34, mT: -2 },
  flextronics: { w: 188, h: 17, cW: 201, cH: 45, mL: -6, mT: -12 },
  "de-havilland-aircraft-of-canada": { w: 126, h: 25, cW: 126, cH: 28, mL: 0, mT: -1 },
  edison: { w: 120, h: 33, cW: 161, cH: 36, mL: -21, mT: -1 },
  elmwood: { w: 120, h: 37, cW: 187, cH: 41, mL: -35, mT: -2 },
  everlight: { w: 178, h: 17, cW: 188, cH: 41, mL: -4, mT: -13 },
  harwin: { w: 134, h: 24, cW: 141, cH: 31, mL: -3, mT: -3 },
  jamicon: { w: 155, h: 21, cW: 159, cH: 35, mL: -3, mT: -8 },
  "kadon-aerospace": { w: 114, h: 40, cW: 114, cH: 63, mL: 0, mT: -11 },
  ziatech: { w: 120, h: 30, cW: 120, cH: 66, mL: 0, mT: -18 },
  "jonsons-bros": { w: 100, h: 40, cW: 100, cH: 55, mL: 0, mT: -8 },
};

const LOGO_RECORDS = [
  { name: "Boeing", file: "boeing", w: 248, h: 55 },
  { name: "Lockheed Martin", file: "lockheed-martin", w: 254, h: 56 },
  { name: "Honeywell", file: "honeywell", w: 254, h: 56 },
  { name: "GE Aviation", file: "ge-aviation", w: 100, h: 55 },
  { name: "Eaton", file: "eaton", w: 100, h: 55 },
  { name: "Parker", file: "parker", w: 100, h: 55 },
  { name: "Goodrich", file: "goodrich", w: 100, h: 55 },
  { name: "Rexroth", query: "Rexroth Bosch", file: "rexroth", w: 254, h: 56 },
  { name: "Freescale Semiconductor", query: "Freescale", file: "freescale", w: 254, h: 56 },
  { name: "Flextronics", file: "flextronics", w: 248, h: 55 },
  { name: "De Havilland", file: "de-havilland-aircraft-of-canada", w: 254, h: 56 },
  { name: "Edison International", file: "edison", w: 254, h: 56 },
  { name: "Elmwood Electronics", file: "elmwood", w: 254, h: 56 },
  { name: "Everlight", file: "everlight", w: 254, h: 56 },
  { name: "Harwin", file: "harwin", w: 254, h: 56 },
  { name: "Jamicon", file: "jamicon", w: 254, h: 56 },
  { name: "Kadon Aerospace", file: "kadon-aerospace", w: 100, h: 55 },
  { name: "Ziatech", file: "ziatech", w: 100, h: 55 },
  // File is named jonsons-bros.webp but the artwork is the FASCO wordmark —
  // label matches the logo shown.
  { name: "Fasco", file: "jonsons-bros", w: 100, h: 55 },
];

// ---------------------------------------------------------------------------
// Synthesis. No real manufacturer feed exists yet, so category and part-count
// are derived from a stable char-code seed — the same pattern getPart() uses in
// parts.js, so values never shift across renders or builds. Logo records seed on
// their `file` so the figures already shipping on the homepage stay identical.
// An explicit `category`/`partCount` on a record always wins, which is the seam
// real inventory data plugs into.
// ---------------------------------------------------------------------------

const MFR_CATEGORIES = [
  "Connectors", "Capacitors", "Optoelectronics", "Semiconductors",
  "Relays & switches", "Circuit protection", "Sensors", "Aerospace hardware",
  "Passives", "Power management", "Fasteners", "Electromechanical",
];

const seedOf = (s) => s.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

function decorate(rec) {
  const seed = seedOf(rec.file ?? rec.slug);
  const category = rec.category ?? MFR_CATEGORIES[seed % MFR_CATEGORIES.length];
  const partCount = rec.partCount ?? Math.round((400 + ((seed * 137) % 9600)) / 100) * 100;
  return {
    ...rec,
    seed,
    category,
    partCount,
    availability: `${partCount.toLocaleString()}+ parts available`,
    href: `/manufacturer/${rec.slug}`,
    logo: rec.file ? `${MFR_LOGO_DIR}/${rec.file}.webp` : null,
    logoBox: rec.logoBox ?? (rec.file ? MFR_LOGO_BOX[rec.file] ?? null : null),
  };
}

// slug → record. Registration order decides which spelling of a name wins, so
// logo records go in first and keep their artwork.
const registry = new Map();

function register(rec) {
  const slug = mfrSlug(rec.name);
  if (!slug || registry.has(slug)) return registry.get(slug);
  const entry = decorate({ ...rec, slug });
  registry.set(slug, entry);
  return entry;
}

// 1. Logo records (richest data first).
LOGO_RECORDS.forEach(register);

// 2. Every name the three A–Z directories generate, filler included — each
//    directory link must resolve to a real page.
LETTERS.forEach((l) => {
  (MFR_SEEDS[l] ?? aviationMfrFallback(l)).forEach((name) => register({ name }));
  (MFR_SEEDS[l] ?? nsnMfrFallback(l)).forEach((name) => register({ name }));
  (CONNECTOR_MFR_SEEDS[l] ?? connectorMfrFallback(l)).forEach((name) => register({ name }));
});

// 3. Sidebar list, 4. CAGE reference table.
SIDEBAR_MFRS.forEach((name) => register({ name }));
cageCodes.forEach((c) => register({ name: c.manufacturer }));

// 5. Every manufacturer actually attributed to a catalog row, so a part's
//    manufacturer is always a live link back to its page.
Object.values(catalogs).forEach((c) => {
  if (c.rowType === "model") return;
  (c.rows || []).forEach((r) => {
    if (r.manufacturer) register({ name: r.manufacturer });
  });
});

// The homepage marquee set, in authored order (registry order is by source).
export const manufacturers = LOGO_RECORDS.map((r) => registry.get(mfrSlug(r.name)));

export const manufacturerSlugs = Array.from(registry.keys());

export const manufacturerList = Array.from(registry.values()).sort((a, b) =>
  a.name.localeCompare(b.name),
);

// Catch-all lookup: a registered manufacturer, or a synthesized one for any
// other slug. Never returns null — the site's no-dead-end rule (§3 Flow B).
export function getManufacturer(slug) {
  const key = mfrSlug(slug);
  const known = registry.get(key);
  if (known) return { ...known, known: true };
  return { ...decorate({ name: nameFromSlug(key), slug: key }), known: false };
}

// Exact-name lookup for the header search's Manufacturer scope.
export function findManufacturer(name) {
  return registry.get(mfrSlug(name)) ?? null;
}
