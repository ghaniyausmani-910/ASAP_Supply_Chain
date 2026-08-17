// Rotating placeholder examples for the header search (§3 Flow B).
//
// Every value here is a REAL entry the site can already resolve: part numbers
// come from the parts index, NSNs from the same deterministic synthesis the
// part detail page shows, manufacturers from the catalog roster, and CAGE codes
// from the reference table. Nothing is invented — a visitor who types a
// placeholder back in lands on a real page.
//
// Sampling is deterministic (evenly spaced, no Math.random) so the server and
// the client render the same first frame.

import { getPart, partsIndex } from "./parts";
import { cageCodes } from "./taxonomy";

const SAMPLES = 8;

function spread(list, n = SAMPLES) {
  const out = [];
  if (!list.length) return out;
  const step = Math.max(1, Math.floor(list.length / n));
  for (let i = 0; out.length < n && i < list.length; i += step) out.push(list[i]);
  return out;
}

// Skip anything too long to sit in the bar without truncating mid-animation.
const partNumbers = partsIndex.map((p) => p.partNumber).filter((pn) => pn.length <= 18);

const mfrNames = Array.from(
  new Set(partsIndex.map((p) => p.manufacturer).filter((m) => m && m !== "Various")),
);

export const searchSamples = {
  part: spread(partNumbers),
  nsn: spread(partNumbers).map((pn) => getPart(pn).nsn),
  cage: spread(cageCodes.map((c) => c.cage)),
  manufacturer: spread(mfrNames),
};
