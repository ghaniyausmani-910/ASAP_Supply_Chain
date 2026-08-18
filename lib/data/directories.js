// Directory-index datasets (§6 directory pages). <DirectoryIndex> renders an
// A–Z (alpha) or 0–9 (numeric) jump-nav + per-group link blocks + in-page search.

import {
  MFR_SEEDS,
  CONNECTOR_MFR_SEEDS,
  aviationMfrFallback,
  nsnMfrFallback,
  connectorMfrFallback,
  manufacturerHref,
} from "./manufacturers";
import { partTypeHref } from "./part-types";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const DIGITS = "0123456789".split("");

// Deterministic sample entries per letter so every group has content. `hrefFor`
// builds each entry's destination from its name — manufacturer directories send
// it to that manufacturer's own parts page, everything else to a pre-filled quote.
function alphaEntries(letter, seeds, hrefFor) {
  return seeds.map((name) => ({ label: name, href: hrefFor(name) }));
}

// Prefix-style destination, for the directories whose entries are search terms
// rather than manufacturers.
const quoteHref = (prefix) => (name) => `${prefix}${encodeURIComponent(name)}`;

const PART_TYPE_SEEDS = {
  A: ["Adapter", "Actuator", "Antenna", "Adhesive"],
  B: ["Bearing", "Bracket", "Bushing", "Bolt"],
  C: ["Connector", "Compressor", "Clamp", "Controller"],
  F: ["Fastener", "Fitting", "Filter", "Flange"],
  G: ["Gasket", "Gyroscope", "Grommet"],
  P: ["Pressure Switch", "Pitot Tube", "Pin", "Primer"],
  R: ["Relay", "Regulator", "Retaining Ring"],
  S: ["Sensor", "Switch", "Spacer", "Seal"],
  T: ["Transducer", "Terminal", "Timer", "Transmitter"],
  V: ["Valve", "Vent"],
};

function buildAlpha({ letters = LETTERS, seedMap, hrefFor, perLetterFallback }) {
  return letters.map((letter) => {
    const seeds = seedMap[letter] || perLetterFallback(letter);
    return { key: letter, items: alphaEntries(letter, seeds, hrefFor) };
  });
}

function numericGroups({ digits = DIGITS, formatter, hrefPrefix, label }) {
  return digits.map((d) => ({
    key: d,
    label: `${label} start by ${d}`,
    items: Array.from({ length: 6 }, (_, i) => {
      const raw = formatter(d, i);
      return { label: raw.display, href: `${hrefPrefix}${encodeURIComponent(raw.value)}` };
    }),
  }));
}

export const directories = {
  "aviation/manufacturer": {
    title: "Aviation Manufacturers Directory",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "Manufacturers" }],
    intro:
      "Browse aviation and aerospace parts by manufacturer. Select a letter to jump to a manufacturer, or search by name. A no-match always routes to a pre-filled quote so you never hit a dead end.",
    mode: "alpha",
    searchPlaceholder: "Search by manufacturer name…",
    groups: buildAlpha({
      seedMap: MFR_SEEDS,
      hrefFor: manufacturerHref,
      perLetterFallback: aviationMfrFallback,
    }),
  },
  "aviation/part-type": {
    title: "Aviation Hardware & Part Types Directory",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "Part Types" }],
    intro: "Browse aviation hardware by part type. Select a letter or search to jump directly to a category.",
    mode: "alpha",
    searchPlaceholder: "Search by part type…",
    groups: buildAlpha({
      seedMap: PART_TYPE_SEEDS,
      // Every seed below is registered in ./part-types, so it opens that type's
      // listing across manufacturers. The per-letter fillers are not, and
      // partTypeHref sends those to a quote instead — no dead ends either way.
      hrefFor: partTypeHref,
      perLetterFallback: (l) => [`${l}-Series Hardware`],
    }),
  },
  "aviation/bearings": {
    title: "Aircraft Bearings Directory",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "Bearings" }],
    intro: "Browse aircraft bearings by type: airframe control, rod-end, spherical, and antifriction.",
    mode: "alpha",
    searchPlaceholder: "Search bearings…",
    groups: buildAlpha({
      seedMap: {
        A: ["Airframe Control Bearing", "Angular Contact Bearing"],
        B: ["Ball Bearing", "Bushing Bearing"],
        R: ["Rod End Bearing", "Roller Bearing"],
        S: ["Spherical Bearing", "Sleeve Bearing"],
      },
      hrefFor: quoteHref("/rfq/search?partno="),
      perLetterFallback: (l) => [`${l}-Type Bearing`],
    }),
  },
  "aviation/fasteners": {
    title: "Aircraft Fasteners Directory",
    breadcrumb: [{ label: "Aviation", href: "/aviation/manufacturer" }, { label: "Fasteners" }],
    intro: "Browse aircraft fasteners: bolts, screws, rivets, nuts, pins, and washers.",
    mode: "alpha",
    searchPlaceholder: "Search fasteners…",
    groups: buildAlpha({
      seedMap: {
        B: ["Bolt", "Blind Rivet"],
        N: ["Nut, Self-Locking", "Nutplate"],
        P: ["Pin, Cotter", "Pin, Clevis"],
        R: ["Rivet", "Retaining Ring"],
        S: ["Screw, Machine", "Screw, Socket"],
        W: ["Washer, Flat", "Washer, Lock"],
      },
      hrefFor: quoteHref("/rfq/search?partno="),
      perLetterFallback: (l) => [`${l}-Series Fastener`],
    }),
  },
  "connector/manufacturer": {
    title: "Connector Manufacturers Directory",
    breadcrumb: [{ label: "Connector", href: "/connector/manufacturer" }, { label: "Manufacturers" }],
    intro: "Browse connector manufacturers A to Z. Search by name or jump by letter.",
    mode: "alpha",
    searchPlaceholder: "Search connector manufacturers…",
    groups: buildAlpha({
      seedMap: CONNECTOR_MFR_SEEDS,
      hrefFor: manufacturerHref,
      perLetterFallback: connectorMfrFallback,
    }),
  },
  "connector/part-type": {
    title: "Connector Part Types Directory",
    breadcrumb: [{ label: "Connector", href: "/connector/manufacturer" }, { label: "Part Types" }],
    intro: "Browse connector part types: circular, rectangular, RF/coax, backshells, and contacts.",
    mode: "alpha",
    searchPlaceholder: "Search connector types…",
    groups: buildAlpha({
      seedMap: {
        B: ["Backshell", "Bulkhead Connector"],
        C: ["Circular Connector", "Coax Connector", "Contact"],
        R: ["Rectangular Connector", "RF Connector"],
        T: ["Terminal Block"],
      },
      hrefFor: quoteHref("/rfq/search?partno="),
      perLetterFallback: (l) => [`${l}-Type Connector`],
    }),
  },
  "nsn/manufacturer": {
    title: "NSN Manufacturers Directory",
    breadcrumb: [{ label: "NSN", href: "/nsn/fscs" }, { label: "Manufacturers" }],
    intro: "Cross-reference NSN parts by manufacturer. Select a letter or search by name.",
    mode: "alpha",
    searchPlaceholder: "Search NSN manufacturers…",
    groups: buildAlpha({
      seedMap: MFR_SEEDS,
      hrefFor: manufacturerHref,
      perLetterFallback: nsnMfrFallback,
    }),
  },
  "nsn/part-type": {
    title: "NSN Part Types Directory",
    breadcrumb: [{ label: "NSN", href: "/nsn/fscs" }, { label: "Part Types" }],
    intro: "Browse NSN-catalogued part types A to Z.",
    mode: "alpha",
    searchPlaceholder: "Search NSN part types…",
    groups: buildAlpha({
      seedMap: PART_TYPE_SEEDS,
      hrefFor: partTypeHref,
      perLetterFallback: (l) => [`${l}-Class Component`],
    }),
  },
  "nsn/niin-parts": {
    title: "National Item Identification Numbers (NIIN) Index",
    breadcrumb: [{ label: "NSN", href: "/nsn/fscs" }, { label: "Parts by NIIN" }],
    intro:
      "Looking for a competitive, personalized quote for NIIN parts? Browse by the leading digit, or use the header search to decode a specific NIIN. Every lookup ends in a quote, never a dead end.",
    mode: "numeric",
    groups: numericGroups({
      label: "NIIN",
      hrefPrefix: "/rfq/search?type=NSN&partno=",
      formatter: (d, i) => {
        const raw = `${d}${String(100000045 + i * 137).slice(0, 8)}`;
        return { display: `${raw.slice(0, 2)}-${raw.slice(2, 5)}-${raw.slice(5)}  (${raw})`, value: raw };
      },
    }),
  },
  "nsn/nsn-parts": {
    title: "National Stock Number (NSN) Catalog",
    breadcrumb: [{ label: "NSN", href: "/nsn/fscs" }, { label: "Parts by NSN" }],
    intro: "Explore the NSN catalog by leading digit. Each 13-digit NSN links to a pre-filled quote.",
    mode: "numeric",
    digits: "123456789".split(""),
    groups: numericGroups({
      digits: "123456789".split(""),
      label: "NSN",
      hrefPrefix: "/rfq/search?type=NSN&partno=",
      formatter: (d, i) => {
        const fsc = `${d}${String(680 + i).slice(0, 3)}`;
        const niin = String(15879504 + i * 211).slice(0, 9).padStart(9, "0");
        const raw = `${fsc}${niin}`;
        return {
          display: `${fsc}-${niin.slice(0, 2)}-${niin.slice(2, 5)}-${niin.slice(5)}  (${raw})`,
          value: raw,
        };
      },
    }),
  },
};

export const directorySlugs = Object.keys(directories);

export function getDirectory(slug) {
  return directories[slug] || null;
}
