// Flat parts index — powers global search, the command palette, and the
// <PartDetail> leaf. Aggregated from catalogs + best-sellers, with synthesized
// specs for the detail page (the target leaf supersedes the live quote page).

import { catalogs } from "./catalogs";
import { bestSelling } from "./home";

function collect() {
  const map = new Map();
  // pn(lowercase) → Set of every manufacturer any dataset lists that part under.
  // Kept alongside the deduped index because the index keeps only the FIRST row
  // per part number, and the cart needs all of a part's sources, not just one.
  const sources = new Map();
  const add = (p) => {
    if (!p.partNumber) return;
    const key = p.partNumber.toLowerCase();
    if (!sources.has(key)) sources.set(key, new Set());
    if (p.manufacturer) sources.get(key).add(p.manufacturer);
    if (map.has(p.partNumber)) return;
    map.set(p.partNumber, {
      partNumber: p.partNumber,
      manufacturer: p.manufacturer || "Various",
      description: p.description || p.type || "Aviation component",
    });
  };
  bestSelling.forEach(add);
  Object.values(catalogs).forEach((c) => {
    if (c.rowType === "model") return; // military rows aren't part numbers
    (c.rows || []).forEach(add);
  });
  return { parts: Array.from(map.values()), sources };
}

const { parts, sources: partSources } = collect();

export const partsIndex = parts;

// Manufacturer roster used for alternate sources — every real OEM name the
// catalogs already carry, so an alternate is never an invented company.
const MFR_POOL = Array.from(
  new Set(partsIndex.map((p) => p.manufacturer).filter((m) => m && m !== "Various")),
).sort();

// Every manufacturer the catalogs carry — the default roster the cart's empty
// line offers before a part number narrows it to that part's own sources.
export const manufacturerRoster = MFR_POOL;

const seedOf = (s) => s.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

// Who can supply a given part (§3 Flow D) — the cart lets a buyer say WHICH
// manufacturer they want a line quoted from. Catalog matches come first, then
// deterministic alternates from MFR_POOL (same synthesis contract as getPart's
// specs) so a stocked part always offers a real choice. A part number we don't
// carry returns [] — the cart shows "No manufacturer found" and still takes the
// line, because an unrecognized number is a sourcing request, not an error.
export function manufacturersForPart(partNumber, limit = 3) {
  const key = (partNumber || "").trim().toLowerCase();
  if (!key) return [];
  const known = partSources.get(key);
  if (!known) return [];
  const out = Array.from(known);
  const seed = seedOf(key);
  for (let i = 0; out.length < limit && i < MFR_POOL.length; i += 1) {
    const cand = MFR_POOL[(seed + i * 5) % MFR_POOL.length];
    if (!out.includes(cand)) out.push(cand);
  }
  return out;
}

// Pages index — for the command palette "Pages" group and no-dead-end routing.
export const pagesIndex = [
  { label: "Home", href: "/" },
  { label: "Quality", href: "/quality" },
  { label: "About ASAP", href: "/about-us" },
  { label: "Military Aviation", href: "/military-aviation" },
  { label: "Hot Stock Parts", href: "/top-aircraft-parts" },
  { label: "Aviation Manufacturers", href: "/aviation/manufacturer" },
  { label: "Connector Manufacturers", href: "/connector/manufacturer" },
  { label: "Parts by FSC", href: "/nsn/fscs" },
  { label: "CAGE Codes", href: "/nsn/cage-codes" },
  { label: "NIIN Lookup", href: "/niin-lookup" },
  { label: "Blog", href: "/blog" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "RFQ Cart", href: "/cart" },
];

// Deterministic synthesized detail for any part number (real or search-derived).
export function getPart(partNumber) {
  const known = partsIndex.find((p) => p.partNumber.toLowerCase() === partNumber.toLowerCase());
  const seed = partNumber.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const base = known || {
    partNumber,
    manufacturer: "Various — request to confirm",
    description: "Aviation / aerospace component",
  };
  const fsc = 1500 + (seed % 8000);
  const niin = String(100000000 + seed * 271).slice(0, 9);
  return {
    ...base,
    nsn: `${fsc}-${niin.slice(0, 2)}-${niin.slice(2, 5)}-${niin.slice(5)}`,
    niin,
    cage: ["06324", "0FTC7", "77820", "99251"][seed % 4],
    specs: [
      { label: "Availability", value: "In stock — ready to quote" },
      { label: "Condition", value: seed % 3 === 0 ? "Factory New" : "New / Overhauled" },
      { label: "Country of Origin", value: "United States" },
      { label: "Lead Time", value: "Quoted within 15 minutes" },
      { label: "Certification", value: "AS9120B · ISO 9001:2015 · FAA AC 00-56B" },
      { label: "Export Control", value: "ITAR / EAR compliant" },
    ],
    related: partsIndex
      .filter((p) => p.partNumber !== base.partNumber)
      .slice(seed % 5, (seed % 5) + 4),
  };
}

// Simple ranked search: prefix > substring > secondary-field (§3 Flow B).
export function searchParts(query, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const scored = partsIndex
    .map((p) => {
      const pn = p.partNumber.toLowerCase();
      const mfr = p.manufacturer.toLowerCase();
      const desc = p.description.toLowerCase();
      let score = 0;
      if (pn.startsWith(q)) score = 100;
      else if (pn.includes(q)) score = 70;
      else if (mfr.includes(q) || desc.includes(q)) score = 40;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
  return scored;
}
