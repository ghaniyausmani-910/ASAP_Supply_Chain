// Catalog hub (/catalog) — the destination for the hero's "Browse the catalog"
// CTA and the mega-menu's implied "everything" page.
//
// The taxonomy here is the same one carried by lib/data/nav.js (mega-menu) and
// app/sitemap/page.jsx (flat index); this is the merchandised version — grouped,
// blurbed, and ordered by how a buyer actually enters the catalog rather than by
// how the nav bar has to fit on one row. It is authored, not derived: the hub
// leads with the axis a buyer picks first (what kind of part), which is not the
// order the header uses, and each group carries a blurb the nav has no room for.
// Adding a listing means adding it here AND to nav.js / sitemap.
//
// The visual half of the page — the six part-category cards — is NOT duplicated
// here: it reads `categories` straight from lib/data/home.js, so the homepage
// carousel and this page can never disagree about a card's photo or blurb.

export const catalogIndex = {
  eyebrow: "Catalog",
  title: "Browse the catalog",
  intro:
    "Over 2 billion new, obsolete, and hard-to-find components for aviation, aerospace, and defense, all U.S.-shipped, export-compliant, and traceable to source. Start with a part category below, or go straight to a directory: manufacturer, part type, NSN, or standard.",

  // Directory axes. Six groups × 3-up grid.
  groups: [
    {
      title: "Aviation",
      blurb: "Airframe and avionics hardware, browsed by who made it or what it is.",
      links: [
        { label: "Manufacturers", href: "/aviation/manufacturer" },
        { label: "Hardware / Part Types", href: "/aviation/part-type" },
        { label: "Bearings", href: "/aviation/bearings" },
        { label: "Fasteners", href: "/aviation/fasteners" },
      ],
    },
    {
      title: "Standard Parts",
      blurb: "The four standards families we stock to, each a full listing.",
      links: [
        { label: "AS Standard Parts", href: "/aviation/as-standard-parts" },
        { label: "BAC Standard Parts", href: "/aviation/bac-standard-parts" },
        { label: "MS Standard Parts", href: "/aviation/ms-standard-parts" },
        { label: "NAS Standard Parts", href: "/aviation/nas-standard-parts" },
      ],
    },
    {
      title: "Connectors",
      blurb: "Circular, rectangular, and RF interconnect across military and commercial series.",
      links: [
        { label: "Manufacturers", href: "/connector/manufacturer" },
        { label: "Part Types", href: "/connector/part-type" },
        { label: "Connectors & Backshells", href: "/category/connectors-backshells" },
      ],
    },
    {
      title: "NSN & Government",
      blurb: "The federal supply catalog: by FSC, by NIIN, by CAGE code, or by manufacturer.",
      links: [
        { label: "Parts by FSC", href: "/nsn/fscs" },
        { label: "Parts by NSN", href: "/nsn/nsn-parts" },
        { label: "Parts by NIIN", href: "/nsn/niin-parts" },
        { label: "NSN Manufacturers", href: "/nsn/manufacturer" },
        { label: "NSN Part Types", href: "/nsn/part-type" },
      ],
    },
    {
      title: "Featured Catalogs",
      blurb: "Fast-moving part families we hold in stock and ship the same day.",
      links: [
        { label: "Military Aviation", href: "/military-aviation" },
        { label: "Hot Stock Parts", href: "/top-aircraft-parts" },
        { label: "Backshell Adapter Parts", href: "/aircraft-backshell-adapter-parts" },
        { label: "Refueler Parts", href: "/aircraft-refueler-parts" },
        { label: "Rubstrip Parts", href: "/aircraft-rubstrip-parts" },
      ],
    },
    {
      title: "Lookup Tools",
      blurb: "Already have a number? Resolve it here instead of browsing.",
      links: [
        { label: "NIIN Lookup", href: "/niin-lookup" },
        { label: "CAGE Codes", href: "/nsn/cage-codes" },
        { label: "Instant RFQ", href: "/instant-rfq" },
        { label: "Upload a BOM", href: "/instant-rfq#bom" },
      ],
    },
  ],

  // Closing prompt — the same no-dead-end promise every listing carries.
  fallback: {
    heading: "Can't find the part?",
    body: "Not everything we can source is listed. Send the part number and a specialist will track it down. Quotes back within 15 minutes, 24/7 x 365.",
    cta: { label: "Request a quote", href: "/rfq/search" },
  },
};
