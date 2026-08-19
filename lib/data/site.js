// Site-wide constants: brand, contact, certifications, legal.
// Content preserved from SITE-AUDIT.md §1–§2.

export const site = {
  name: "ASAP Supply Chain",
  parentBrand: "ASAP Semiconductor",
  // The single source for the parent-brand endorsement. Rendered uppercase by
  // the logo's subline; four divergent wordings previously existed across the
  // codebase (SITE-AUDIT.md §1566 flagged the inconsistency).
  tagline: "An ASAP Semiconductor Website",
  phone: "+1-714-705-4780",
  phoneHref: "tel:+17147054780",
  email: "sales@asap-supplychain.com",
  emailHref: "mailto:sales@asap-supplychain.com",
  address: {
    street: "1341 South Sunkist Street",
    city: "Anaheim",
    state: "CA",
    zip: "92806",
    country: "USA",
  },
  sla: "Guaranteed quotes back within 15 minutes, 24/7 x 365",
  slaShort: "Quotes back within 15 minutes",
};

// Headline scale / positioning claims (§1).
export const stats = [
  { value: "2+", unit: "Billion", label: "Parts available for aviation aftermarket & board-level components" },
  { value: "150+", unit: "Million", label: "Parts sold to date across civil and defense programs" },
  { value: "60+", unit: "Thousand", label: "Happy customers: procurement, MRO, government & OEM buyers" },
];

// Outcomes band shown right after the hero — a centered claim over a
// horizontal track of scale metrics. Figures grounded in §1–§2 claims.
export const statsSection = {
  heading: "Bigger inventory. Faster answers.",
  items: [
    { value: "2+", unit: "Billion", label: "parts available across aviation aftermarket & board-level components" },
    { value: "150+", unit: "Million", label: "parts sold to date across civil & defense programs" },
    { value: "60+", unit: "Thousand", label: "buyers served: procurement, MRO, government & OEM" },
    { value: "15", unit: "min", label: "guaranteed quote turnaround, 24/7 × 365" },
    { value: "100%", unit: null, label: "orders fulfilled in the U.S.A. & export-compliant" },
  ],
};

// Certification + membership seals (§2 CertBadges). Text-labelled (a11y §8.2).
export const certifications = [
  { code: "AS9120B", label: "AS9120B" },
  { code: "ISO 9001:2015", label: "ISO 9001:2015" },
  { code: "FAA AC 00-56B", label: "FAA AC 00-56B Accredited" },
  { code: "AS6081:2012", label: "AS6081:2012" },
  { code: "ESD S20.20", label: "ESD S20.20-2014" },
  { code: "NIST 800-171", label: "NIST 800-171 Compliant" },
  { code: "ITAR", label: "ITAR Registered" },
  { code: "BBB A", label: "BBB A Rating" },
];

export const memberships = [
  "Inc. 5000",
  "ASA (Aviation Suppliers Association)",
  "NBAA",
  "Visual Compliance",
  "AS9100",
  "2024 / 2025 Awards",
];

// Accreditation / membership / award seals as logo cards for the <CertBadges>
// marquee. `alt` is the accessible label for each mark (the card carries no
// visible text). Ordered to alternate round seals with wordmarks so the drifting
// row reads with rhythm instead of a run of identical circles. `h` is a per-logo
// max-height (px) hand-tuned in the browser so every mark lands at a comparable
// OPTICAL size despite differing source aspect ratios and baked-in whitespace —
// a flat cap makes the bold wordmarks (nist) tower and the padded seals (inc500)
// shrink. Keep the certifications visually at least as prominent as the awards.
export const certLogos = [
  { file: "as9120b.png",         name: "AS9120B · ISO 9001:2015", alt: "AS9120B and ISO 9001:2015 certified", h: 84 },
  { file: "asa.png",             name: "ASA Member", alt: "Member of the Aviation Suppliers Association (ASA)", h: 86 },
  { file: "faa.png",             name: "FAA AC 00-56B", alt: "FAA AC 00-56B certified", h: 84 },
  { file: "nbaa.png",            name: "NBAA Member", alt: "Member of the National Business Aviation Association (NBAA)", h: 96 },
  { file: "as6081.png",          name: "AS6081 Certified", alt: "AS6081 certified supplier, authenticity assured", h: 86 },
  { file: "nist.png",            name: "NIST 800-171", alt: "NIST 800-171 compliant", h: 72 },
  { file: "itar.png",            name: "ITAR Registered", alt: "ITAR registered under the International Traffic in Arms Regulations", h: 78 },
  { file: "inc500.png",          name: "Inc. 500", alt: "Inc. 500 list of America's fastest-growing private companies", h: 90 },
  { file: "esd.png",             name: "ANSI/ESD S20.20", alt: "ANSI/ESD S20.20, ESD Association", h: 82 },
  { file: "dla-cage.png",        name: "CAGE Code 6RE77", alt: "Defense Logistics Agency CAGE Code 6RE77", h: 100 },
  { file: "visual-compliance.png", name: "Visual Compliance", alt: "Visual Compliance (eCustoms) export screening", h: 80 },
  { file: "duns.png",            name: "D-U-N-S Registered", alt: "D-U-N-S registered with Dun & Bradstreet", h: 90 },
  { file: "scc-2026.png",        name: "Top Distributor 2026", alt: "Supply Chain Connect Top Distributors 2026", h: 92 },
  { file: "source-esb-2020.png", name: "Top Distributor 2020", alt: "SourceToday / SourceESB Top Distributors 2020", h: 92 },
  { file: "scc-2025.png",        name: "Top Distributor 2025", alt: "Supply Chain Connect Top Distributors 2025", h: 92 },
  { file: "source-esb-2018.png", name: "Top Distributor 2018", alt: "SourceToday / SourceESB Top Distributors 2018", h: 92 },
];

export const trustCallouts = [
  "Fulfilled in the U.S.A. and export-compliant.",
  "Full origin transparency on every part.",
  "Proud supporter of the Fallen Heroes Fund.",
];

// The legal blob, minus the copyright line — <SiteFooter> renders the notice on
// its own meta row with a live year, so keeping "© 2025 …" inside this string
// would both duplicate it and go stale.
export const legalDisclaimer =
  "As an Independent Distributor, ASAP Semiconductor LLC is not affiliated with the manufacturers of the products it sells except as expressly noted otherwise. Any and all trademark rights associated with the manufacturers or products are the property of their respective owners. LINKING, FRAMING, MIRRORING, SCRAPING OR DATA-MINING STRICTLY PROHIBITED.";

export const copyrightHolder = "ASAP Semiconductor LLC";

// Footer link columns. Five even columns (the fifth, Contact, is structural and
// lives in the component). "Browse" and "Popular Lookups" carry the catalog
// taxonomy into the footer — every page then links into the long tail, which is
// both the navigation and the internal-linking story. Hrefs are unique across
// columns on purpose: a repeated destination wastes a slot.
export const footer = {
  columns: [
    {
      title: "Company",
      links: [
        { label: "Home", href: "/" },
        { label: "About ASAP", href: "/about-us" },
        { label: "AOG Services", href: "/aog" },
        { label: "Quality & Compliance", href: "/quality" },
        { label: "Blog", href: "/blog" },
        { label: "Featured Parts", href: "/aircraft-backshell-adapter-parts" },
        { label: "Contact Us", href: "/contact-us" },
        { label: "Sitemap", href: "/sitemap" },
      ],
    },
    {
      title: "Browse",
      links: [
        { label: "Browse the Catalog", href: "/catalog" },
        { label: "Aviation Manufacturers", href: "/aviation/manufacturer" },
        { label: "Connectors", href: "/connector/manufacturer" },
        { label: "NSN Catalog", href: "/nsn/fscs" },
        { label: "Military Aviation", href: "/military-aviation" },
        { label: "Hot Stock", href: "/top-aircraft-parts" },
        { label: "Bearings", href: "/aviation/bearings" },
        { label: "Fasteners", href: "/aviation/fasteners" },
      ],
    },
    {
      title: "Popular Lookups",
      links: [
        { label: "NIIN Lookup", href: "/niin-lookup" },
        { label: "CAGE Codes", href: "/nsn/cage-codes" },
        { label: "Parts by NSN", href: "/nsn/nsn-parts" },
        { label: "Parts by NIIN", href: "/nsn/niin-parts" },
        { label: "NSN Manufacturers", href: "/nsn/manufacturer" },
        { label: "NAS Standard Parts", href: "/aviation/nas-standard-parts" },
        { label: "MS Standard Parts", href: "/aviation/ms-standard-parts" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Cookie Policy", href: "/cookie-policy" },
        { label: "Conflict Minerals Policy", href: "/conflict-minerals-policy" },
        { label: "Combating Human Trafficking", href: "/human-trafficking-policy" },
        { label: "Supplier Terms & Conditions", href: "/supplier-terms" },
        { label: "Customer Terms & Conditions", href: "/customer-terms" },
        { label: "FAR & DFARS Flow Downs", href: "/far-dfars" },
        { label: "Legal Notice", href: "/legal-notice" },
        { label: "Consignment Options", href: "/consignment" },
      ],
    },
  ],
  // TODO: real profile URLs — these are placeholders and currently go nowhere.
  social: [
    { label: "Instagram", href: "#" },
    { label: "Twitter / X", href: "#" },
    { label: "Pinterest", href: "#" },
  ],
  payments: ["Visa", "Mastercard", "American Express"],
};
