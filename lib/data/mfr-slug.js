// Manufacturer URL forms, split out of manufacturers.js as a true leaf.
//
// manufacturers.js builds its registry at module scope from catalogs + taxonomy,
// so importing *anything* from it drags both datasets in. Client components that
// only need to build a link (the homepage LinkColumns list) import this file
// instead and ship none of that. manufacturers.js re-exports both names, so
// every existing import site is unchanged.

// URL form of a manufacturer name. Lossy by design (punctuation is dropped), so
// the registry in manufacturers.js is what recovers the exact display name —
// see mfrName().
export function mfrSlug(name) {
  return String(name)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // strip combining marks so "Thalès" → "thales", not "thale-s"
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// The per-manufacturer parts listing (§7.4). Catch-all: /manufacturer/[slug]
// renders for any slug, registered or not, so this never dead-ends.
export function manufacturerHref(name) {
  return `/manufacturer/${mfrSlug(name)}`;
}
