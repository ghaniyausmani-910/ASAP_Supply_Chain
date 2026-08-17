// Homepage content (§6 Homepage). Preserves live copy + representative part data.

export const hero = {
  eyebrow: "Aviation · Aerospace · Defense parts distributor",
  heading: "Proudly Supporting the USA and Its Allies",
  sub: "Over 2 billion new, obsolete, and hard-to-find components. U.S.-shipped, export-compliant, and fully traceable to source. Submit an RFQ for an instant online quote.",
  patrioticLine: "Proudly supporting the USA and her allies.",
  // Fulfillment photograph — right column. Self-hosted from /public (no runtime
  // external dependency). Source: Unsplash photo-1553413077-190dd305871c.
  image: {
    src: "/images/hero-fulfillment.jpg",
    srcSmall: "/images/hero-fulfillment-900.jpg",
    width: 1600,
    height: 2133,
    alt: "Aircraft components inspected and shelved for U.S.-based fulfillment.",
  },
  imageCaption: {
    lead: "U.S.-based fulfillment",
    meta: "AS9120B · ISO 9001 · FAA AC 00-56B",
  },
  // Lands on the catalog hub, not /search — `/search` with no `q` matches
  // nothing and renders the no-match card with an empty quoted string.
  catalogCta: { label: "Browse the catalog", href: "/catalog" },
};

// Browse-by-category carousel. Six categories, each with a licensed photograph
// chosen to match the category's own subject. Every `image` is a 1600x1000
// (16:10, the card's aspect) center crop written into /public/images/categories
// from the full-resolution originals in /public/images/{AeroSpace,
// Electrochemicals,Hardware&Fastneres} — the `Source:` comment names the
// original file, so a re-crop is always traceable. Only non-editorial stock is
// used here; the `shutterstock_editorial_*` files in those folders are
// editorial-licence and must not ship on a commercial page.
export const categories = [
  {
    title: "Connectors & Backshells",
    blurb: "Circular, rectangular, and RF interconnect for airframe and avionics.",
    href: "/category/connectors-backshells",
    // Source: /public/images/Hardware&Fastneres/02.jpg.
    image: "/images/categories/connectors-backshells-airframe.jpg",
    alt: "Technician mating a connector bundle to a receptacle on an aircraft fuselage.",
  },
  {
    title: "Fasteners & Hardware",
    blurb: "Bolts, screws, rivets, and washers to AN, MS, and NAS standards.",
    href: "/category/fasteners-hardware",
    // Source: /public/images/AeroSpace/shutterstock_2124833105.jpg.
    image: "/images/categories/fasteners-hardware-macro.jpg",
    alt: "Macro view of a zinc-plated hex nut and threaded bolts over a bed of washers.",
  },
  {
    title: "Bearings & Bushings",
    blurb: "Airframe control bearings, rod ends, and sleeve bushings.",
    href: "/category/bearings-bushings",
    // Source: /public/images/Hardware&Fastneres/shutterstock_1771779329.jpg.
    image: "/images/categories/bearings-bushings-rod-ends.jpg",
    alt: "Rod ends, a universal-joint cross bearing, and retaining rings laid out on a bench.",
  },
  {
    title: "Circuit Breakers & Switches",
    blurb: "Thermal breakers, relays, and cockpit switch panels.",
    href: "/category/circuit-breakers-switches",
    // Source: /public/images/AeroSpace/shutterstock_2707361515.jpg.
    image: "/images/categories/circuit-breakers-panel.jpg",
    alt: "Row of breakers and terminals on a rail inside an aircraft electrical panel.",
  },
  {
    title: "Avionics & Instruments",
    blurb: "Displays, sensors, and flight-instrument line-replaceable units.",
    href: "/category/avionics-instruments",
    // Source: /public/images/AeroSpace/shutterstock_2609582359.jpg.
    image: "/images/categories/avionics-instruments-cockpit.jpg",
    alt: "Cockpit instrument panel with altimeter, attitude indicator, and avionics display.",
  },
  {
    title: "NSN & Standard Parts",
    blurb: "National-stock-number and mil-spec components across FSC classes.",
    href: "/category/nsn-standard-parts",
    // Source: /public/images/Electrochemicals/shutterstock_660278335.jpg.
    image: "/images/categories/nsn-standard-parts-bins.jpg",
    alt: "Stockroom bins holding sorted standard bolts, screws, and small hardware.",
  },
];

// Best-Selling Aircraft & NSN Parts (§6.4). `image` stands in for the part
// itself — we hold no per-part photography, so each entry points at the closest
// available subject: a 1200x900 (4:3, the plate's aspect) crop in
// /public/images/parts, taken from the licensed originals in
// /public/images/{AeroSpace,Electrochemicals,Hardware&Fastneres} and named after
// the part it stands for. The `Source:` comment names the original.
// Every part now has its OWN plate, and none is reused from the category
// carousel — this list and `categories` above draw from the same three folders
// but never land on the same photograph, so scrolling from one section to the
// next never shows the same image twice. Keep it that way when swapping any of
// them. Only non-editorial stock is used; the `shutterstock_editorial_*` files
// in those folders are editorial-licence and must not ship here.
// Written out per part rather than derived from `type` so swapping in a real
// photograph later is a one-string edit. `alt` describes the PART, not the stock
// photo, because that is the role the image plays here.
// NOTE: `type` is load-bearing — lib/data/parts.js reads it as the fallback
// `description` for partsIndex (search, command palette, /part/[partno]).
export const bestSelling = [
  {
    partNumber: "DYNC 10202-000-0-24",
    manufacturer: "GE Aviation",
    type: "Engine Control Module",
    // Source: /public/images/Electrochemicals/shutterstock_2487909167.jpg.
    image: "/images/parts/engine-control-module.jpg",
    alt: "GE Aviation engine control module — avionics line-replaceable unit.",
  },
  {
    partNumber: "BACC13Y3A65",
    manufacturer: "Boeing",
    type: "Connector Backshell",
    // Source: /public/images/Electrochemicals/shutterstock_2768825109.jpg.
    image: "/images/parts/connector-backshell.jpg",
    alt: "Boeing connector backshell — airframe interconnect hardware.",
  },
  {
    partNumber: "3100-30U9999LN",
    manufacturer: "TE Connectivity",
    type: "Circular Connector",
    // Source: /public/images/Electrochemicals/shutterstock_2782685237.jpg.
    image: "/images/parts/circular-connector-te.jpg",
    alt: "TE Connectivity circular connector for airframe wiring.",
  },
  {
    partNumber: "22081-018",
    manufacturer: "Bell Helicopter",
    type: "Rotor Assembly",
    // Source: /public/images/Hardware&Fastneres/shutterstock_684712720.jpg.
    image: "/images/parts/rotor-assembly.jpg",
    alt: "Bell Helicopter rotor assembly — precision-machined rotating hardware.",
  },
  {
    partNumber: "GRM155R71C104KA88D",
    manufacturer: "Murata",
    type: "Ceramic Capacitor",
    // Source: /public/images/Electrochemicals/shutterstock_2548255755.jpg.
    image: "/images/parts/ceramic-capacitor.jpg",
    alt: "Murata ceramic capacitor — avionics electrical component.",
  },
  {
    partNumber: "MS27473T10B35S",
    manufacturer: "Amphenol",
    type: "Circular Connector",
    // Source: /public/images/Electrochemicals/01.jpg.
    image: "/images/parts/circular-connector-ms.jpg",
    alt: "Amphenol MS-series circular connector.",
  },
  {
    partNumber: "NAS1352N08-16",
    manufacturer: "Boeing",
    type: "Socket Cap Screw",
    // Source: /public/images/AeroSpace/shutterstock_2461228321.jpg.
    image: "/images/parts/socket-cap-screw.jpg",
    alt: "NAS-standard socket cap screw — aerospace fastener.",
  },
  {
    partNumber: "AN960-10L",
    manufacturer: "SPS Technologies",
    type: "Flat Washer",
    // Source: /public/images/Hardware&Fastneres/shutterstock_2756479961.jpg.
    image: "/images/parts/flat-washer.jpg",
    alt: "AN-standard flat washer — aerospace hardware.",
  },
];

export const introCopy = {
  heading: "An unmatched supply chain for aviation and aircraft parts.",
  paragraphs: [
    "ASAP Supply Chain is an independent distributor of new, obsolete, and long-lead-time components for the civil and defense aviation markets. We combine an information-logistics catalog with a vetted supplier network so procurement teams source the exact part number, NSN, or manufacturer — fast.",
    "Every order is fulfilled in the U.S.A. under a strict supplier-vetting policy, with full traceability and export-regulation compliance. Parts ship per ATA 100 standards from top manufacturers and verified PMA sources.",
    "We are AS9120B and ISO 9001:2015 certified and FAA AC 00-56B accredited — quality assurance that goes beyond meeting statutory requirements to consistently exceeding them.",
  ],
};

export const valueProps = [
  { title: "Guaranteed On-Time Delivery", body: "Traceable fulfillment against your need-by window, including AOG turnarounds." },
  { title: "Over 5,100 Manufacturers", body: "New, obsolete, and aftermarket components sourced from a vetted global network." },
  { title: "Customized, User-Friendly Database", body: "Cross-reference by CAGE, NSN, NIIN, FSC, part type, aircraft, and mil-spec." },
  { title: "Complete Purchasing Solutions", body: "One RFQ, one account manager, from first quote through delivered part." },
];

// "Why ASAP" — the dark-forest section (ValueProps.jsx). Four pillars; when the
// section pins, each card is scroll-scrubbed over the one before it and the tab
// underline tracks progress. Data-driven: add a pillar without touching the
// component.
//
// Every pillar photograph is ASAP's own 2024 shoot — the section makes claims
// about how ASAP operates, so it is carried by our facility and our people
// rather than stock. Each is a 1800x1200 (3:2, the sources' native ratio and
// .wa-visual's aspect, so nothing is cropped) export written into
// /public/images/why-asap from the full-resolution original in
// /public/images/Team; the `Source:` comment names that original.
export const whyAsap = {
  eyebrow: "Why ASAP",
  heading: "Built for procurement teams who can’t afford a dead end.",
  intro:
    "How ASAP keeps critical parts moving — from the first RFQ to a traceable, export-compliant part on your dock.",
  cta: { label: "See how ASAP sources", href: "/about-us" },
  pillars: [
    {
      id: "delivery",
      tab: "On-time delivery",
      title: "Guaranteed on-time delivery",
      description:
        "Every order is tracked against your need-by window, with traceable fulfillment built for AOG turnarounds.",
      points: [
        "Traceable fulfillment against your need-by date",
        "AOG-priority handling when aircraft are grounded",
        "U.S.-shipped and export-compliant on every order",
      ],
      closing: "Fewer scrambles, no missed delivery windows.",
      image: {
        // Source: /public/images/Team/ASAP-Semiconductor-TNK-Photo-2024-119.jpg.
        src: "/images/why-asap/delivery-shipping-bench.jpg",
        alt: "Two ASAP staff sealing and labeling outbound parcels at the shipping bench.",
      },
    },
    {
      id: "network",
      tab: "5,100+ manufacturers",
      title: "Over 5,100 manufacturers",
      description:
        "New, obsolete, and aftermarket components from a vetted global network — so a discontinued line never becomes a dead end.",
      points: [
        "New, obsolete, and hard-to-find in one catalog",
        "Vetted suppliers across 5,100+ manufacturers",
        "Cross-referenced alternates when a part goes end-of-life",
      ],
      closing: "One search reaches 2 billion+ components.",
      image: {
        // Source: /public/images/Team/ASAP-Semiconductor-TNK-Photo-2024-102.jpg.
        src: "/images/why-asap/network-inventory-racks.jpg",
        alt: "Aisles of numbered warehouse racking filled with ASAP's parts bins.",
      },
    },
    {
      id: "database",
      tab: "Unified database",
      title: "Database that covers everything",
      description:
        "Cross-reference by CAGE, NSN, NIIN, FSC, part type, aircraft, and mil-spec — and land on the exact line item you need.",
      points: [
        "Search across CAGE, NSN, NIIN, and FSC",
        "Filter by aircraft, part type, and mil-spec",
        "Every result mapped to a quotable line item",
      ],
      closing: "The right part, identified on the first try.",
      image: {
        // Source: /public/images/Team/ASAP-Semiconductor-TNK-Photo-2024-35.jpg.
        src: "/images/why-asap/database-workstation.jpg",
        alt: "An ASAP team member running a part search at a workstation on the floor.",
      },
    },
    {
      id: "purchasing",
      tab: "Complete purchasing",
      title: "Complete purchasing solutions",
      description:
        "One RFQ, one account manager — from first quote through the delivered, documented part, with the paperwork handled.",
      points: [
        "One RFQ and one dedicated account manager",
        "Quote, PO, and delivery tracked end to end",
        "Full cert and traceability paperwork included",
      ],
      closing: "From first quote to a part on your dock.",
      image: {
        // Source: /public/images/Team/ASAP-Semiconductor-TNK-Photo-2024-76.jpg.
        src: "/images/why-asap/purchasing-account-review.jpg",
        alt: "An ASAP account manager walking a customer through order paperwork on the warehouse floor.",
      },
    },
  ],
};

export const manufacturerLogos = [
  "3M", "Airbus", "Allen-Bradley", "Goodrich", "Honeywell Aerospace",
  "Eaton", "Linear Technology", "Littelfuse", "TE Connectivity", "GE Aviation",
  "Amphenol", "Parker Hannifin",
];

// The manufacturers band (§6.7) is fed by the shared manufacturer registry —
// see lib/data/manufacturers.js, which also powers /manufacturer/[slug] and every
// manufacturer link in the directories, sidebar, and CAGE table.

export const recentlyOrdered = [
  { name: "Radios Altimeter Antenna", partNumber: "622-5135-002" },
  { name: "Adapter, Backshell", partNumber: "M85049/38-25W" },
  { name: "Staking Tool Roller", partNumber: "DAK-225-16" },
  { name: "Transducer, Pressure Strain Gauge", partNumber: "PT100GA-5-350" },
  { name: "Valve, Safety Relief", partNumber: "AV-90-M12" },
  { name: "Strap Assembly, Main Rotor", partNumber: "204-011-121-005" },
  { name: "Tape, Insulation Electrical", partNumber: "MIL-I-15126-79" },
  { name: "Bearing, Airframe Control", partNumber: "MS14101-4" },
];

// Browse-depth section (LinkColumns.jsx). Three columns of SEO links that, when
// the section pins, become three paired frames: the column's photograph on the
// left, its link list on the right, advanced by scroll.
//
// `image` is that photograph, shown plainly — the same treatment every other
// section gives an image. It renders decorative (alt="") because the heading and
// the link list carry all the meaning. There is no composed overlay on it: the
// quote card / logo cluster / hardware plate that used to sit on top are gone,
// and with them the `visual`, `feature`, and `logos` keys they were fed by.
//
// Each `image` is a 1600x1067 crop in /public/images/popular-searches, taken
// from the licensed originals in /public/images/{AeroSpace,Electrochemicals,
// Hardware&Fastneres}; the `Source:` comment names the original. No photograph
// here is reused from `categories` or `bestSelling` above — the homepage never
// shows the same image twice. Keep it that way when swapping one.
//
// The three `title` strings carry SEO weight — do not reword them casually.
//
// `linkTo` says where a column's items go, because they are not the same kind of
// thing. A part NUMBER is a search term, so it opens the pre-filled quote search.
// A manufacturer NAME is an entity the site already has a page for, so it goes to
// that manufacturer's parts listing (/manufacturer/[slug]) — the same destination
// the marquee, the A–Z directories, and the CAGE table use. A hardware name is a
// part TYPE, so it goes to that type's listing across manufacturers
// (/part-type/[slug]). See LinkColumns.hrefFor().
export const linkColumns = {
  // Distinct from BestSelling's "In demand" and the hero's "Browse the catalog"
  // CTA — the part-number items link into /rfq/search, so the label says so.
  eyebrow: "Popular searches",
  heading: "Three ways into two billion components.",
  columns: [
    {
      id: "parts",
      linkTo: "rfq",
      title: "Mostly Quoted Aircraft Part Numbers",
      items: [
        "10-60765-3", "MS21042-3", "NAS1149F0332P", "AN3-5A", "S9013-1", "3100-30U9999LN",
        "BACB30LN5K12", "MS27488-20-2", "MS24665-153", "NAS1352-3-8", "AN960-10L", "M83248/1-014",
      ],
      // Source: /public/images/AeroSpace/shutterstock_2005613729.jpg.
      image: "/images/popular-searches/quoted-part-numbers.jpg",
      cta: { label: "See all quoted parts", href: "/top-aircraft-parts" },
    },
    {
      id: "manufacturers",
      linkTo: "manufacturer",
      title: "Top Aircraft Parts Manufacturers",
      items: [
        "Tripp Lite", "Eurocopter France", "Hydraflow", "Grinnell Corp", "Lipe Corp", "Axis Systems Inc",
        "Hosler Inc", "Freightliner Corp", "Amphenol Corp", "TE Connectivity", "Curtiss Wright Corp", "Meggitt Aerospace",
      ],
      // Source: /public/images/AeroSpace/shutterstock_2748761053.jpg.
      image: "/images/popular-searches/manufacturers.jpg",
      cta: { label: "Browse manufacturers", href: "/aviation/manufacturer" },
    },
    {
      id: "hardware",
      // Every item here must stay registered in lib/data/part-types.js — that
      // registry is what gives each one a listing page. An unregistered name
      // still links, but falls back to a pre-filled quote instead.
      linkTo: "partType",
      title: "Top Selling Aviation Hardware",
      items: [
        "Compressor", "Stud Bonded", "Jumper Assy", "Pressure Switch", "Relay", "Dipstick",
        "Ignition System", "Bearing Ball", "Valve Assembly", "Circuit Breaker", "Actuator Rotary", "Seal Ring",
      ],
      // Source: /public/images/Electrochemicals/shutterstock_2435011731.jpg.
      image: "/images/popular-searches/aviation-hardware.jpg",
      cta: { label: "Browse by part type", href: "/aviation/part-type" },
    },
  ],
};
