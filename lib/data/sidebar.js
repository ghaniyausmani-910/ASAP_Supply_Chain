// Global inner-page sidebar link lists (§2 PageSidebar — confirmed site-wide).
// Manufacturer names route to their own parts page; part types route to that
// type's listing across manufacturers (/part-type/[slug]), or to a pre-filled
// quote if the name isn't registered in ./part-types.

import { SIDEBAR_MFRS, manufacturerHref } from "./manufacturers";
import { partTypeHref } from "./part-types";

export const sidebarLists = [
  {
    title: "Top Aerospace Industry Manufacturers",
    items: SIDEBAR_MFRS.map((label) => ({ label, href: manufacturerHref(label) })),
  },
  {
    title: "Popular Aircraft Part Types",
    items: [
      "Smoke Detector", "Charger Battery", "Hilok", "Compressor", "Adhesive",
      "Gyroscope Displacement", "Pressure Switch", "Transmitter", "Relay",
      "Jumper Assy", "Inertial Reference Unit", "Stud Bonded", "Primer",
      "Cushion Seat", "Timer", "Controller", "Pitot Tube", "Ignition System",
    ].map((label) => ({ label, href: partTypeHref(label) })),
  },
];

// Credential list rendered as a compact trust block in the sidebar.
export const sidebarCredentials = {
  title: "Complete Aerospace & NSN Parts Purchasing Platform",
  items: [
    "AS9120B & ISO 9001:2015",
    "Aviation Suppliers Association Member",
    "FAA AC 00-56B Accredited",
    "AS6081:2012",
    "ESD S20.20-2014",
  ],
};
