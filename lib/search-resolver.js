// Shared routing brain (§3 Flow B — <SearchResolver>). One rule decides the
// destination: a real catalog match → /search?q=, anything with no match →
// /rfq/search?partno= (a pre-filled quote). A search NEVER ends on an empty page.

import { searchParts } from "./data/parts";
import { findManufacturer } from "./data/manufacturers";

export function resolveSearch(query, scope = "part") {
  const q = (query || "").trim();
  if (!q) return { type: "empty", href: null };

  // Manufacturer scope follows the same rule as parts: a name we actually have
  // a page for goes to that page, anything else falls through to a quote.
  if (scope === "manufacturer") {
    const m = findManufacturer(q);
    if (m) return { type: "manufacturer", href: m.href };
  }

  // Remaining non-part scopes (NSN / CAGE) always route to a pre-filled quote.
  if (scope && scope !== "part") {
    const typeMap = { nsn: "NSN", cage: "CAGE Code", manufacturer: "Manufacturer" };
    return {
      type: "quote",
      href: `/rfq/search?partno=${encodeURIComponent(q)}&type=${encodeURIComponent(typeMap[scope] || scope)}`,
    };
  }

  const matches = searchParts(q, 1);
  if (matches.length > 0) {
    return { type: "results", href: `/search?q=${encodeURIComponent(q)}` };
  }
  return { type: "quote", href: `/rfq/search?partno=${encodeURIComponent(q)}` };
}
