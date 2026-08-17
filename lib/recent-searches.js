// Recent-searches store for the ⌘K palette's left column (§3 Flow B).
//
// localStorage-backed, capped, and deduped on label. Only REAL queries are
// recorded — a part the visitor opened from the typeahead, or a term they ran
// through the resolver. Navigating to a page from Quick Actions is not a
// search and never lands here.
//
// First-time visitors have no history, so the column falls back to
// `popularSearches` — a curated set drawn from the same "Popular searches"
// data the homepage uses (lib/data/home → linkColumns), so every row resolves
// to a page that exists. Nothing here is invented.

import { linkColumns } from "./data/home";
import { partsIndex } from "./data/parts";
// mfr-slug, not manufacturers — this module is client-side, and the registry
// module drags catalogs + taxonomy in just to build a link (see mfr-slug.js).
import { manufacturerHref } from "./data/mfr-slug";
import { partTypeHref } from "./data/part-types";

const KEY = "asap-recent-searches";
const CAP = 7;

function known(pn) {
  return partsIndex.some((p) => p.partNumber.toLowerCase() === pn.toLowerCase());
}

// A popular part number goes straight to its detail leaf when the catalog has
// it; anything else falls through to the pre-filled quote (the no-dead-end rule).
function partHref(pn) {
  return known(pn) ? `/part/${encodeURIComponent(pn)}` : `/rfq/search?partno=${encodeURIComponent(pn)}`;
}

const COLUMN_HREF = {
  manufacturer: manufacturerHref,
  partType: partTypeHref,
  rfq: partHref,
};

// Evenly spaced picks so the fallback isn't just the top of each list.
function pick(items, n) {
  const step = Math.max(1, Math.floor(items.length / n));
  const out = [];
  for (let i = 0; out.length < n && i < items.length; i += step) out.push(items[i]);
  return out;
}

const COLUMN_META = { rfq: "Part number", manufacturer: "Manufacturer", partType: "Part type" };
const PER_COLUMN = { rfq: 3, manufacturer: 2, partType: 2 };

export const popularSearches = linkColumns.columns.flatMap((col) =>
  pick(col.items, PER_COLUMN[col.linkTo] ?? 2).map((item) => ({
    label: item,
    href: (COLUMN_HREF[col.linkTo] ?? partHref)(item),
    meta: COLUMN_META[col.linkTo] ?? "Search",
    mono: col.linkTo === "rfq",
  })),
);

export function readRecentSearches() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((e) => e && e.label && e.href).slice(0, CAP) : [];
  } catch {
    return [];
  }
}

// Newest first, one row per label — re-running an old search promotes it
// rather than duplicating it.
export function recordSearch(entry) {
  if (typeof window === "undefined") return [];
  const label = String(entry?.label || "").trim();
  if (!label || !entry?.href) return readRecentSearches();
  const next = [
    { label, href: entry.href, meta: entry.meta || "", mono: !!entry.mono },
    ...readRecentSearches().filter((e) => e.label.toLowerCase() !== label.toLowerCase()),
  ].slice(0, CAP);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode / quota — recents are a convenience, never a blocker */
  }
  return next;
}

export function clearRecentSearches() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}
