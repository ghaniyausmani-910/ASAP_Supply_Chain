// Catalog / listing datasets (§6 catalog pages). The <CatalogTable> takes a
// configurable `columns` schema; each catalog supplies its own columns + rows.
// Real audit samples are seeded first, then deterministically extended so the
// tables feel like production inventory without hand-authoring thousands of rows.

import { getPartType } from "./part-types";

const PART_TYPE_PREFIX = "part-type/";

const MANUFACTURERS = [
  "Boeing", "Daniels", "Glenair", "TE Connectivity", "Amphenol", "Eaton",
  "Honeywell Aerospace", "Parker Hannifin", "Beta Technics", "Rustech",
  "Moog Inc", "Meggitt", "Safran", "Collins Aerospace", "GE Aviation",
];

// Must NOT be the same length as MANUFACTURERS. The two are picked from
// adjacent seeds (`s` and `s + 1`), so equal lengths lock each manufacturer to a
// single description forever — invisible while rows are scattered across
// catalogs, glaring on /manufacturer/[slug] where they're grouped by OEM.
const DESC_WORDS = [
  "Adapter", "Bracket", "Bearing Assembly", "Connector Plug", "Retaining Ring",
  "Valve Assembly", "Sensor Module", "Gasket Seal", "Bushing", "Terminal Lug",
  "Clamp Loop", "Spacer Sleeve", "Fitting Union", "Washer Flat", "Pin Spring",
  "Cover Plate",
];

// index-based deterministic pseudo-random in [0, n)
const pick = (arr, seed) => arr[seed % arr.length];

function extendPartRows(seedRows, targetCount, { manufacturer = true } = {}) {
  const rows = [...seedRows];
  let i = 0;
  while (rows.length < targetCount) {
    const s = rows.length + i * 7;
    const pn = `${pick(["MS", "NAS", "AN", "BACB", "M85049", "D38999"], s)}${(1000 + s * 37) % 9999}-${(s * 3) % 99}`;
    const row = {
      partNumber: pn,
      description: `${pick(DESC_WORDS, s)} ${pick(["Type I", "Class B", "Series 3", "Rev C", ""], s + 2)}`.trim(),
      qty: "Avl",
    };
    if (manufacturer) row.manufacturer = pick(MANUFACTURERS, s + 1);
    rows.push(row);
    i += 1;
  }
  return rows;
}

const PART_COLUMNS = [
  { key: "partNumber", label: "Part No.", mono: true, primary: true },
  { key: "manufacturer", label: "Manufacturer" },
  { key: "description", label: "Description" },
  { key: "qty", label: "QTY", align: "center" },
];

const PART_COLUMNS_NO_MFR = [
  { key: "partNumber", label: "Part No.", mono: true, primary: true },
  { key: "description", label: "Description" },
  { key: "qty", label: "QTY", align: "center" },
];

const MILITARY_COLUMNS = [
  { key: "model", label: "Aircraft Model", primary: true },
  { key: "type", label: "Aircraft Type" },
  { key: "category", label: "Category" },
  { key: "qty", label: "QTY", align: "center" },
];

// Category listings hang off the homepage carousel, so their crumb walks back
// to that section rather than to a nav axis.
const CATEGORY_CRUMB = (label) => [{ label: "Categories", href: "/#categories" }, { label }];

const TRUST_INTRO =
  "Every request is answered within 15 minutes by a dedicated account manager. We are AS9120B and ISO 9001:2015 certified, FAA AC 00-56B accredited, and fulfill every order in the U.S.A. under a strict supplier-vetting pledge.";

export const catalogs = {
  "military-aviation": {
    title: "Military Aircraft Parts and Components Catalog",
    breadcrumb: [{ label: "Military Aviation" }],
    intro:
      "Sourcing parts and components for military aircraft? ASAP Supply Chain carries new, used, and obsolete components for fixed- and rotary-wing platforms across combat and non-combat roles. " +
      TRUST_INTRO,
    columns: MILITARY_COLUMNS,
    rowType: "model",
    rows: [
      { model: "A-10 Thunderbolt II", type: "Attack / Fighter", category: "Air Force", qty: "Avl" },
      { model: "EP-3 Aries II", type: "Special Mission", category: "Navy", qty: "Avl" },
      { model: "RC-135V/W Rivet Joint", type: "Reconnaissance", category: "Air Force", qty: "Avl" },
      { model: "T-38 Talon", type: "Trainer", category: "Air Force", qty: "Avl" },
      { model: "QF-4 Aerial Target", type: "Drone", category: "Air Force", qty: "Avl" },
      { model: "NU-1B Otter", type: "Utility", category: "Navy", qty: "Avl" },
      { model: "KC-10 Extender", type: "Transport / Tanker", category: "Air Force", qty: "Avl" },
      { model: "E-3 Sentry (AWACS)", type: "Airborne Early Warning", category: "Air Force", qty: "Avl" },
      { model: "C-5 Galaxy", type: "Transport", category: "Air Force", qty: "Avl" },
      { model: "U-2 Dragon Lady", type: "Reconnaissance", category: "Air Force", qty: "Avl" },
      { model: "F-15 Eagle", type: "Fighter", category: "Air Force", qty: "Avl" },
      { model: "F/A-18 Hornet", type: "Multirole Fighter", category: "Navy", qty: "Avl" },
      { model: "AH-64 Apache", type: "Attack Helicopter", category: "Army", qty: "Avl" },
      { model: "CH-47 Chinook", type: "Transport Helicopter", category: "Army", qty: "Avl" },
      { model: "P-8 Poseidon", type: "Maritime Patrol", category: "Navy", qty: "Avl" },
      { model: "B-52 Stratofortress", type: "Strategic Bomber", category: "Air Force", qty: "Avl" },
      { model: "V-22 Osprey", type: "Tiltrotor", category: "Marines", qty: "Avl" },
      { model: "C-130 Hercules", type: "Transport", category: "Air Force", qty: "Avl" },
      { model: "F-16 Fighting Falcon", type: "Multirole Fighter", category: "Air Force", qty: "Avl" },
      { model: "UH-60 Black Hawk", type: "Utility Helicopter", category: "Army", qty: "Avl" },
    ],
    totalPages: 2,
  },

  "top-aircraft-parts": {
    title: "Hot Stock Aircraft Parts: Ready to Ship",
    breadcrumb: [{ label: "Hot Stock Parts" }],
    intro:
      "Our most-requested, immediately available aircraft parts. These part numbers move fast and ship from U.S. stock. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "MS21042-3", manufacturer: "SPS Technologies", description: "Nut, Self-Locking", qty: "Avl" },
        { partNumber: "NAS1149F0332P", manufacturer: "Boeing", description: "Washer, Flat", qty: "Avl" },
        { partNumber: "AN3-5A", manufacturer: "SPS Technologies", description: "Bolt, Machine", qty: "Avl" },
        { partNumber: "3100-30U9999LN", manufacturer: "TE Connectivity", description: "Circular Connector", qty: "Avl" },
        { partNumber: "BACB30LN5K12", manufacturer: "Boeing", description: "Bolt, Shear", qty: "Avl" },
      ],
      40,
    ),
    totalPages: 37,
  },

  "aviation/as-standard-parts": {
    title: "AS Standard Parts Catalog",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "AS Standard Parts" }],
    intro: "Browse AS (Aerospace Standard) hardware. " + TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "AS3208-4", manufacturer: "SAE", description: "Hose Assembly, PTFE", qty: "Avl" },
        { partNumber: "AS4842-06", manufacturer: "Parker Hannifin", description: "Fitting, Flareless", qty: "Avl" },
      ],
      48,
    ),
    totalPages: 925,
  },

  "aviation/bac-standard-parts": {
    title: "BAC Standard Parts Catalog",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "BAC Standard Parts" }],
    intro: "Browse BAC (Boeing Aircraft) standard hardware. " + TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "BACB30LN5K12", manufacturer: "Boeing", description: "Bolt, Shear Head", qty: "Avl" },
        { partNumber: "BACC13Y3A65", manufacturer: "Boeing", description: "Connector Backshell", qty: "Avl" },
      ],
      48,
    ),
    totalPages: 1679,
  },

  "aviation/ms-standard-parts": {
    title: "MS Standard Parts Catalog",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "MS Standard Parts" }],
    intro: "Browse MS (Military Standard) hardware. " + TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "MS27473T10B35S", manufacturer: "Amphenol", description: "Circular Connector, Receptacle", qty: "Avl" },
        { partNumber: "MS14101-4", manufacturer: "New Hampshire Ball", description: "Bearing, Airframe Control", qty: "Avl" },
      ],
      48,
    ),
    totalPages: 7319,
  },

  "aviation/nas-standard-parts": {
    title: "NAS Standard Parts Catalog",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "NAS Standard Parts" }],
    intro: "Browse NAS (National Aerospace Standard) hardware. " + TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "NAS1352N08-16", manufacturer: "Boeing", description: "Screw, Socket Cap", qty: "Avl" },
        { partNumber: "NAS1149F0332P", manufacturer: "Boeing", description: "Washer, Flat", qty: "Avl" },
      ],
      48,
    ),
    totalPages: 2808,
  },

  "aircraft-backshell-adapter-parts": {
    title: "Aircraft Backshell Adapter Parts Listing",
    breadcrumb: [{ label: "Aircraft Backshell Adapter Parts" }],
    intro:
      "Explore our aircraft backshell adapter parts catalog, with accessories such as CH637-10A, BT-5415L, CH3898-03, CH637-14B, and CH3893-14. " +
      TRUST_INTRO,
    featured: true,
    columns: PART_COLUMNS,
    rows: [
      { partNumber: "CH637-10A", manufacturer: "Daniels", description: "Aluminum Adapter Tool", qty: "Avl" },
      { partNumber: "BT-5415L", manufacturer: "Beta Technics", description: "Adapter Set for HAC-81011 Series I & II Plugs", qty: "Avl" },
      { partNumber: "CH3898-03", manufacturer: "Daniels", description: "Aluminum Adapter Tool", qty: "Avl" },
      { partNumber: "CH3893-14", manufacturer: "Daniels", description: "Aluminum Adapter Tool", qty: "Avl" },
      { partNumber: "BFJ-102", manufacturer: "Daniels", description: "Jam Nut Socket", qty: "Avl" },
      { partNumber: "CH637-14B", manufacturer: "Daniels", description: "Aluminum Adapter Tool", qty: "Avl" },
      { partNumber: "G357-10", manufacturer: "Glenair", description: "Backshell Adapter, Strain Relief", qty: "Avl" },
      { partNumber: "M85049/38-25W", manufacturer: "Glenair", description: "Connector Backshell Adapter", qty: "Avl" },
    ],
    totalPages: 2,
  },

  "aircraft-refueler-parts": {
    title: "Aircraft Refueler Parts and Components List",
    breadcrumb: [{ label: "Aircraft Refueler Parts" }],
    intro:
      "Aircraft refueling is constrained by aircraft-to-transport fuel logistics. Explore refueler part numbers such as T8DO-3A, T8DO4, SS63PSU-8, SHODO60125, and RTOO2445HH. " +
      TRUST_INTRO,
    featured: true,
    columns: PART_COLUMNS_NO_MFR,
    rows: [
      { partNumber: "4202105", description: "Spool", qty: "Avl" },
      { partNumber: "RH3212RMLA", description: "Fluid Regulator", qty: "Avl" },
      { partNumber: "100643A", description: "Large Number Remote Display", qty: "Avl" },
      { partNumber: "HGX2", description: "60 GPM Meter Register", qty: "Avl" },
      { partNumber: "99RU6312", description: '1.5" Reel Swivel Joint', qty: "Avl" },
      { partNumber: "1015029", description: "Interlock Hook", qty: "Avl" },
      { partNumber: "DECAL-026", description: "NFPA #1 Decal", qty: "Avl" },
      { partNumber: "SS63PSU-8", description: "Pressure Sensing Unit", qty: "Avl" },
    ],
    totalPages: 2,
  },

  "aircraft-rubstrip-parts": {
    title: "Aircraft Rubstrip Parts Inventory",
    breadcrumb: [{ label: "Aircraft Rubstrip Parts" }],
    intro:
      "Top-selling aircraft rubstrip parts including 1021685-140 and 1002293-07 stocked by ASAP Supply Chain. " +
      TRUST_INTRO,
    featured: true,
    columns: PART_COLUMNS_NO_MFR,
    rows: extendPartRows(
      [
        { partNumber: "1021685-140", description: "Hatch Aft Rubstrip E/G RH", qty: "Avl" },
        { partNumber: "1002293-07", description: "Rubstrip Assy, Armrest", qty: "Avl" },
        { partNumber: "1013368-306", description: "Front Rubstrip", qty: "Avl" },
        { partNumber: "4512000806060", description: "Rubstrip Endbay", qty: "Avl" },
      ],
      36,
      { manufacturer: false },
    ),
    totalPages: 9,
  },
  // ---------------------------------------------------------------------
  // Homepage "Browse by part category" destinations (§6.3). Each card in
  // <Categories> drills into its own parts listing here, keyed `category/<slug>`
  // and served by app/category/[slug]. Same <CatalogTable> as every other
  // listing, so the row-level RFQ / add-to-cart paths come along unchanged.
  // ---------------------------------------------------------------------

  "category/connectors-backshells": {
    title: "Connectors & Backshells Parts Listing",
    breadcrumb: CATEGORY_CRUMB("Connectors & Backshells"),
    intro:
      "Circular, rectangular, and RF interconnect for airframe and avionics: D38999 and M85049 series shells, backshell adapters, strain reliefs, and contacts. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "D38999/26WB35PN", manufacturer: "Amphenol", description: "Connector, Plug, Circular", qty: "Avl" },
        { partNumber: "M85049/38-25W", manufacturer: "Glenair", description: "Connector Backshell Adapter", qty: "Avl" },
        { partNumber: "3100-30U9999LN", manufacturer: "TE Connectivity", description: "Circular Connector", qty: "Avl" },
        { partNumber: "G357-10", manufacturer: "Glenair", description: "Backshell Adapter, Strain Relief", qty: "Avl" },
        { partNumber: "MS27467T15B35S", manufacturer: "Amphenol", description: "Connector, Receptacle, Wall Mount", qty: "Avl" },
        { partNumber: "M39029/58-360", manufacturer: "TE Connectivity", description: "Contact, Socket, Crimp", qty: "Avl" },
      ],
      42,
    ),
    totalPages: 24,
  },

  "category/fasteners-hardware": {
    title: "Fasteners & Hardware Parts Listing",
    breadcrumb: CATEGORY_CRUMB("Fasteners & Hardware"),
    intro:
      "Bolts, screws, rivets, nuts, and washers to AN, MS, NAS, and BAC standards, stocked for airframe and structural repair. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "MS21042-3", manufacturer: "SPS Technologies", description: "Nut, Self-Locking", qty: "Avl" },
        { partNumber: "NAS1149F0332P", manufacturer: "Boeing", description: "Washer, Flat", qty: "Avl" },
        { partNumber: "AN3-5A", manufacturer: "SPS Technologies", description: "Bolt, Machine", qty: "Avl" },
        { partNumber: "BACB30LN5K12", manufacturer: "Boeing", description: "Bolt, Shear", qty: "Avl" },
        { partNumber: "MS20470AD4-6", manufacturer: "Cherry Aerospace", description: "Rivet, Solid, Universal Head", qty: "Avl" },
        { partNumber: "NAS1352-3-8P", manufacturer: "SPS Technologies", description: "Screw, Socket Head Cap", qty: "Avl" },
      ],
      42,
    ),
    totalPages: 61,
  },

  "category/bearings-bushings": {
    title: "Bearings & Bushings Parts Listing",
    breadcrumb: CATEGORY_CRUMB("Bearings & Bushings"),
    intro:
      "Airframe control bearings, rod ends, spherical and antifriction bearings, and sleeve bushings to MS, NAS, and AS standards. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "MS14103-4", manufacturer: "RBC Bearings", description: "Bearing, Airframe Control, Self-Aligning", qty: "Avl" },
        { partNumber: "NAS537-1", manufacturer: "Moog Inc", description: "Rod End, Adjustable", qty: "Avl" },
        { partNumber: "MS21240-4", manufacturer: "Kaydon", description: "Bearing, Sleeve, Plain", qty: "Avl" },
        { partNumber: "AS81820-4-6", manufacturer: "New Hampshire Ball Bearings", description: "Bearing, Spherical, Plain", qty: "Avl" },
        { partNumber: "MS21438-1", manufacturer: "Parker Hannifin", description: "Bushing, Sleeve, Flanged", qty: "Avl" },
        { partNumber: "KP4A", manufacturer: "RBC Bearings", description: "Bearing, Ball, Rod End", qty: "Avl" },
      ],
      42,
    ),
    totalPages: 18,
  },

  "category/circuit-breakers-switches": {
    title: "Circuit Breakers & Switches Parts Listing",
    breadcrumb: CATEGORY_CRUMB("Circuit Breakers & Switches"),
    intro:
      "Thermal circuit breakers, relays, contactors, and cockpit switch panels for aircraft electrical and power-distribution systems. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "MS3320-5", manufacturer: "Eaton", description: "Circuit Breaker, Thermal, 5 Amp", qty: "Avl" },
        { partNumber: "7274-2-5", manufacturer: "Eaton", description: "Circuit Breaker, Trip-Free", qty: "Avl" },
        { partNumber: "MS24523-22", manufacturer: "Honeywell Aerospace", description: "Switch, Toggle, Two-Position", qty: "Avl" },
        { partNumber: "M83536/5-001M", manufacturer: "Leach International", description: "Relay, Electromagnetic", qty: "Avl" },
        { partNumber: "MS25244-1", manufacturer: "Collins Aerospace", description: "Switch, Pressure", qty: "Avl" },
        { partNumber: "AN3021-1", manufacturer: "Eaton", description: "Switch, Push-Button, Panel Mount", qty: "Avl" },
      ],
      42,
    ),
    totalPages: 15,
  },

  "category/avionics-instruments": {
    title: "Avionics & Instruments Parts Listing",
    breadcrumb: CATEGORY_CRUMB("Avionics & Instruments"),
    intro:
      "Displays, sensors, transducers, and flight-instrument line-replaceable units for cockpit and navigation systems. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "622-9352-001", manufacturer: "Collins Aerospace", description: "Indicator, Attitude Director", qty: "Avl" },
        { partNumber: "HG1075D01", manufacturer: "Honeywell Aerospace", description: "Inertial Reference Unit", qty: "Avl" },
        { partNumber: "MS28005-1", manufacturer: "Meggitt", description: "Transducer, Pressure", qty: "Avl" },
        { partNumber: "10-62055-1", manufacturer: "Collins Aerospace", description: "Altimeter, Encoding", qty: "Avl" },
        { partNumber: "EA-100A", manufacturer: "Safran", description: "Sensor, Air Data", qty: "Avl" },
        { partNumber: "4030952-903", manufacturer: "GE Aviation", description: "Display Unit, Multifunction", qty: "Avl" },
      ],
      42,
    ),
    totalPages: 12,
  },

  "category/nsn-standard-parts": {
    title: "NSN & Standard Parts Listing",
    breadcrumb: CATEGORY_CRUMB("NSN & Standard Parts"),
    intro:
      "National-stock-number and mil-spec components across FSC classes, with full NSN, NIIN, and CAGE traceability on every line. " +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows: extendPartRows(
      [
        { partNumber: "MS35338-137", manufacturer: "Various", description: "Washer, Lock, Spring", qty: "Avl" },
        { partNumber: "MS51957-30", manufacturer: "Various", description: "Screw, Machine, Pan Head", qty: "Avl" },
        { partNumber: "MS24665-153", manufacturer: "Various", description: "Pin, Cotter", qty: "Avl" },
        { partNumber: "M83248/1-014", manufacturer: "Parker Hannifin", description: "Packing, Preformed, O-Ring", qty: "Avl" },
        { partNumber: "MS9245-06", manufacturer: "SPS Technologies", description: "Bolt, Shear, Hex Head", qty: "Avl" },
        { partNumber: "MS27183-10", manufacturer: "Various", description: "Washer, Flat, Wide Series", qty: "Avl" },
      ],
      42,
    ),
    totalPages: 96,
  },
};

// ---------------------------------------------------------------------
// Part-type listings — "what do you stock of this KIND of part, and from
// whom?". Served by app/part-type/[slug] under the `part-type/` key prefix,
// and reached from the homepage "Top Selling Aviation Hardware" column and the
// part-type directories. The vocabulary (names + description variants) lives in
// ./part-types, which is the client-safe half — this file is server-only and
// carries the rows.
//
// Unlike every other catalog above these are NOT hand-authored: there is one
// per registered part type (~45), so they are built on demand in getCatalog and
// memoised, rather than all generated at import.
// ---------------------------------------------------------------------

const PT_PREFIXES = ["MS", "NAS", "AN", "BACB", "M85049", "D38999", "M83248", "AS"];

// 36 rows === 3 pages at the table's 12-per-page, enough to show the spread of
// manufacturers without pretending the whole catalog is on one screen.
const PT_ROW_COUNT = 36;

function partTypeRows(name, variants) {
  return Array.from({ length: PT_ROW_COUNT }, (_, i) => {
    // Coprime strides against each list length, so part number, manufacturer
    // and variant advance independently instead of repeating as a block.
    const s = i * 13 + name.length;
    return {
      partNumber: `${pick(PT_PREFIXES, s)}${(1000 + s * 37) % 9999}-${(s * 3) % 99}`,
      manufacturer: pick(MANUFACTURERS, s + 1),
      description: `${name}, ${pick(variants, s + 4)}`,
      qty: "Avl",
    };
  });
}

function buildPartTypeCatalog(slug) {
  const pt = getPartType(slug);
  if (!pt) return null;

  const rows = partTypeRows(pt.name, pt.variants);
  // Named in the intro so the page states its own promise up front: this is the
  // part type across suppliers, not one supplier's shelf.
  const named = [...new Set(rows.map((r) => r.manufacturer))].slice(0, 3);

  return {
    title: `${pt.name} Parts by Manufacturer`,
    breadcrumb: [
      { label: "Aviation", href: "/aviation/manufacturer" },
      { label: "Part Types", href: "/aviation/part-type" },
      { label: pt.name },
    ],
    intro:
      `Compare ${pt.name.toLowerCase()} part numbers across the manufacturers we source from, including ` +
      `${named.join(", ")}, and more. Every line is quotable in one click, with full traceability on request. ` +
      TRUST_INTRO,
    columns: PART_COLUMNS,
    rows,
    // A stable, part-type-specific hint at catalog depth — same trick as the
    // hand-authored catalogs, which all quote a page count larger than they show.
    totalPages: 6 + (pt.name.length * 7) % 40,
  };
}

const partTypeCache = new Map();

export const catalogSlugs = Object.keys(catalogs);

// Slugs behind the homepage category cards, without the `category/` prefix —
// app/category/[slug] uses these for generateStaticParams.
export const categorySlugs = catalogSlugs
  .filter((s) => s.startsWith("category/"))
  .map((s) => s.slice("category/".length));

export function getCatalog(slug) {
  if (catalogs[slug]) return catalogs[slug];
  if (slug.startsWith(PART_TYPE_PREFIX)) {
    const key = slug.slice(PART_TYPE_PREFIX.length);
    if (!partTypeCache.has(key)) partTypeCache.set(key, buildPartTypeCatalog(key));
    return partTypeCache.get(key);
  }
  return null;
}
