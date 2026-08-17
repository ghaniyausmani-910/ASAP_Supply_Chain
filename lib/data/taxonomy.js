// Grouped taxonomy (FSC), CAGE reference table, and NIIN lookup landing (§6).

// Parts by FSC — the best-structured browse: FSG headers → FSC rows (code + desc + count).
export const fscGroups = [
  {
    fsg: "FSG 12 — Fire Control Equipment",
    classes: [
      { code: "1210", description: "Fire Control Directors", count: 2655 },
      { code: "1220", description: "Fire Control Computing Sights & Devices", count: 8140 },
      { code: "1240", description: "Optical Sighting & Ranging Equipment", count: 12903 },
    ],
  },
  {
    fsg: "FSG 15 — Aircraft & Airframe Structural Components",
    classes: [
      { code: "1560", description: "Airframe Structural Components", count: 189422 },
      { code: "1620", description: "Aircraft Landing Gear Components", count: 24448 },
      { code: "1650", description: "Aircraft Hydraulic, Vacuum & De-icing Components", count: 54380 },
      { code: "1680", description: "Miscellaneous Aircraft Accessories & Components", count: 96551 },
    ],
  },
  {
    fsg: "FSG 16 — Aircraft Components & Accessories",
    classes: [
      { code: "1615", description: "Helicopter Rotor Blades, Drive Mechanisms & Components", count: 33210 },
      { code: "1630", description: "Aircraft Wheel & Brake Systems", count: 41770 },
      { code: "1660", description: "Aircraft Air Conditioning, Heating & Pressurizing", count: 28904 },
    ],
  },
  {
    fsg: "FSG 28 — Engines, Turbines & Components",
    classes: [
      { code: "2840", description: "Gas Turbines & Jet Engines, Aircraft & Components", count: 75677 },
      { code: "2895", description: "Miscellaneous Aircraft Engines & Components", count: 19320 },
    ],
  },
  {
    fsg: "FSG 31 — Bearings",
    classes: [
      { code: "3110", description: "Bearings, Antifriction, Unmounted", count: 225065 },
      { code: "3120", description: "Bearings, Plain, Unmounted", count: 98212 },
    ],
  },
  {
    fsg: "FSG 47 — Pipe, Tubing, Hose & Fittings",
    classes: [
      { code: "4730", description: "Hose, Pipe, Tube, Lubrication & Railing Fittings", count: 437873 },
    ],
  },
  {
    fsg: "FSG 59 — Electrical & Electronic Equipment Components",
    classes: [
      { code: "5935", description: "Connectors, Electrical", count: 656332 },
      { code: "5962", description: "Microcircuits, Electronic", count: 355988 },
      { code: "5985", description: "Antennas, Waveguides & Related Equipment", count: 84120 },
    ],
  },
];

export function fscHref(code, description) {
  const slug = description.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return `/nsn/fscs/${code}-${slug}`;
}

// CAGE Codes — paginated reference table (CAGE → manufacturer).
export const cageCodes = [
  { cage: "04044", manufacturer: "Mustet W E Co" },
  { cage: "3L8H6", manufacturer: "J and P Klumb Industries Inc" },
  { cage: "32163", manufacturer: "Great Plains Industries Inc" },
  { cage: "63112", manufacturer: "Viking Refrigerators Inc" },
  { cage: "06324", manufacturer: "Amphenol Aerospace" },
  { cage: "77820", manufacturer: "Bendix Corp" },
  { cage: "81349", manufacturer: "Military Specifications" },
  { cage: "96906", manufacturer: "Military Standards" },
  { cage: "0FTC7", manufacturer: "Glenair Inc" },
  { cage: "71468", manufacturer: "ITT Cannon" },
  { cage: "06090", manufacturer: "Raytheon Company" },
  { cage: "0JHF8", manufacturer: "Collins Aerospace" },
  { cage: "1CKB4", manufacturer: "Moog Inc" },
  { cage: "24617", manufacturer: "Parker Hannifin Corp" },
  { cage: "99251", manufacturer: "TE Connectivity Ltd" },
  { cage: "07707", manufacturer: "Honeywell International Inc" },
  { cage: "0V3H8", manufacturer: "Meggitt Aircraft Braking Systems" },
  { cage: "5K363", manufacturer: "Safran Electronics & Defense" },
  { cage: "80205", manufacturer: "National Aerospace Standards" },
  { cage: "12697", manufacturer: "Eaton Aerospace LLC" },
];

// NIIN Lookup landing — educational copy + search + flat code grid.
export const niinLookup = {
  title: "NIIN Lookup",
  intro:
    "A National Item Identification Number (NIIN) is the 9-digit portion of an NSN that uniquely identifies an item of supply. Decode a NIIN below, or enter one in the header search to jump straight to a quote.",
  codes: Array.from({ length: 24 }, (_, i) => {
    const raw = String(100000045 + i * 733).slice(0, 9).padStart(9, "0");
    return {
      display: `${raw.slice(0, 2)}-${raw.slice(2, 5)}-${raw.slice(5)}`,
      value: raw,
      href: `/rfq/search?type=NSN&partno=${raw}`,
    };
  }),
};
