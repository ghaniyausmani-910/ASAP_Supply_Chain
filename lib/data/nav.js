// Primary navigation + mega-menu taxonomy (§2 MainNav).
// Simple links render as anchors; items with `columns` open a mega-menu.

export const mainNav = [
  { label: "Home", href: "/" },
  { label: "About ASAP", href: "/about-us" },
  { label: "Quality", href: "/quality" },
  {
    label: "Aviation",
    href: "/aviation/manufacturer",
    blurb: "Source AS, BAC, MS and NAS standard parts, bearings, and fasteners from vetted aviation manufacturers.",
    columns: [
      {
        title: "Browse Aviation",
        links: [
          { label: "Manufacturers", href: "/aviation/manufacturer" },
          { label: "Hardware / Part Types", href: "/aviation/part-type" },
          { label: "Bearings", href: "/aviation/bearings" },
          { label: "Fasteners", href: "/aviation/fasteners" },
        ],
      },
      {
        title: "Standard Parts",
        links: [
          { label: "AS Standard Parts", href: "/aviation/as-standard-parts" },
          { label: "BAC Standard Parts", href: "/aviation/bac-standard-parts" },
          { label: "MS Standard Parts", href: "/aviation/ms-standard-parts" },
          { label: "NAS Standard Parts", href: "/aviation/nas-standard-parts" },
        ],
      },
    ],
  },
  {
    label: "Connector",
    href: "/connector/manufacturer",
    blurb: "Browse connector manufacturers and part types across military and commercial series.",
    columns: [
      {
        title: "Connectors",
        links: [
          { label: "Manufacturers", href: "/connector/manufacturer" },
          { label: "Part Types", href: "/connector/part-type" },
        ],
      },
    ],
  },
  {
    label: "NSN",
    href: "/nsn/fscs",
    blurb: "Look up NIINs, FSCs and CAGE codes, and browse the federal supply catalog by part or manufacturer.",
    columns: [
      {
        title: "Lookup & Browse",
        links: [
          { label: "NIIN Lookup", href: "/niin-lookup" },
          { label: "Parts by FSC", href: "/nsn/fscs" },
          { label: "CAGE Codes", href: "/nsn/cage-codes" },
        ],
      },
      {
        title: "Directories",
        links: [
          { label: "Manufacturers", href: "/nsn/manufacturer" },
          { label: "Part Types", href: "/nsn/part-type" },
          { label: "Parts by NIIN", href: "/nsn/niin-parts" },
          { label: "Parts by NSN", href: "/nsn/nsn-parts" },
        ],
      },
    ],
  },
  {
    label: "Featured Parts",
    href: "/aircraft-backshell-adapter-parts",
    blurb: "Fast-moving part families we stock and ship — backshell adapters, refueler and rubstrip parts.",
    columns: [
      {
        title: "Featured Families",
        links: [
          { label: "Backshell Adapter Parts", href: "/aircraft-backshell-adapter-parts" },
          { label: "Refueler Parts", href: "/aircraft-refueler-parts" },
          { label: "Rubstrip Parts", href: "/aircraft-rubstrip-parts" },
        ],
      },
    ],
  },
  { label: "Military Aviation", href: "/military-aviation" },
  { label: "Hot Stock", href: "/top-aircraft-parts" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact-us" },
];

// Scoped search type selector (§3 Flow B). The input's placeholder is not a
// static string — it types out real examples of the selected type
// (see lib/data/search-samples.js + components/ui/useTypewriter.js).
export const searchScopes = [
  { value: "part", label: "Part Number" },
  { value: "nsn", label: "NSN" },
  { value: "cage", label: "CAGE Code" },
  { value: "manufacturer", label: "Manufacturer" },
];
