// The three composed surfaces that ride the LinkColumns filmstrip — one per
// column, matched to that column's kind of data:
//
//   quote-card     a part record, as it appears on a real part page
//   mfr-cluster    the supplier network, drawn with real logo artwork
//   hardware-plate the catalog index, as a board of part types
//
// Each floats on a dark, treated photo field, so the tiles use the RAW cream/
// forest palette rather than semantic tokens: they are light objects on a dark
// field no matter what theme the surrounding section is in.
//
// NOTHING HERE IS INVENTED. Part detail comes from getPart(), the same source
// the /part/[partno] pages render; logos come from the real registry. The site
// publishes no prices or stock counts and these compositions do not either —
// a plausible-looking "$4,280 · 12 in stock" would be a claim we can't stand
// behind. Keep it that way.

import { getPart } from "@/lib/data/parts";
import { findManufacturer } from "@/lib/data/manufacturers";
import ManufacturerLogo from "@/components/manufacturer/ManufacturerLogo";

// Shared tile look: cream surface, hairline forest rule, zero radius.
// Deliberately FLAT — DESIGN.md §5.1 keeps the two shadow tokens for genuinely
// floating chrome (menus, the sticky RFQ bar). These tiles sit on a field; the
// dark backdrop already separates them, so a drop shadow is decoration.
const TILE = "bg-cream-100 border border-forest-900/12";

function Row({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-forest-900/10 py-2">
      <span className="text-micro uppercase tracking-label text-olive-600">{label}</span>
      <span className="text-right font-mono text-[0.8125rem] text-forest-900">{value}</span>
    </div>
  );
}

// ---- 1. Part record ------------------------------------------------------
// A quoted part as the catalog actually holds it, with a second record peeking
// out behind to imply the list continues.
function QuoteCard({ column }) {
  const part = getPart(column.feature ?? column.items[0]);
  const spec = (label) => part.specs.find((s) => s.label === label)?.value;

  // One card, not a fake stack. A dimmed second card behind was decoration, and
  // DESIGN.md §5.2 keeps cards a last resort and never nests them.
  return (
    <div className="relative w-full max-w-[min(600px,52%)]">
      <div className={`${TILE} relative px-5 py-5`}>
        <p className="text-micro uppercase tracking-label text-olive-600">Quoted part</p>
        <p className="mt-2 break-all font-mono text-[1.375rem] leading-tight text-forest-900">
          {part.partNumber}
        </p>
        <p className="mt-1.5 text-body-sm leading-snug text-olive-600">{part.description}</p>

        <div className="mt-4">
          <Row label="NSN" value={part.nsn} />
          <Row label="CAGE" value={part.cage} />
          <Row label="Condition" value={spec("Condition")} />
          <Row label="Lead time" value={spec("Lead Time")} />
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-forest-900/10 pt-3">
          <span className="text-micro uppercase tracking-label text-olive-600">
            {spec("Availability")}
          </span>
          <span className="bg-forest-900 px-3 py-1.5 text-micro uppercase tracking-label text-cream-100">
            Add to RFQ
          </span>
        </div>
      </div>
    </div>
  );
}

// ---- 2. Supplier network -------------------------------------------------
// One anchor mark with satellites scattered around it. Percentage positions so
// the cluster keeps its shape as the frame resizes.
// Four corners, deliberately clear of the anchor's vertical band. Two
// constraints, both learned the hard way: the widest logoBox is 134px against a
// 150px tile, so any negative offset clips real artwork; and the anchor is
// centred and drawn last, so a satellite sharing its vertical band gets covered.
const SATELLITES = [
  { top: "0%", left: "0%" },
  { top: "6%", right: "0%" },
  { bottom: "0%", left: "6%" },
  { bottom: "8%", right: "0%" },
];

// Height-driven, not width-driven: the frame is wide and short once the section
// spans the page container, so sizing off width would overflow it vertically.
function MfrCluster({ column }) {
  const records = (column.logos ?? []).map(findManufacturer).filter(Boolean);
  if (!records.length) return null;
  const [anchor, ...rest] = records;

  return (
    <div className="relative aspect-[8/7] h-full max-h-[560px] w-auto max-w-full">
      {rest.slice(0, SATELLITES.length).map((m, i) => (
        <div
          key={m.slug}
          className={`${TILE} absolute flex h-[52px] w-[150px] items-center justify-center px-2 opacity-90`}
          style={SATELLITES[i]}
        >
          <ManufacturerLogo m={m} className="max-w-full" />
        </div>
      ))}

      {/* Anchor — larger, named, sits above the satellites. */}
      <div
        className={`${TILE} absolute left-1/2 top-1/2 w-[210px] -translate-x-1/2 -translate-y-1/2 px-4 py-4`}
      >
        <ManufacturerLogo m={anchor} />
        <p className="mt-3 border-t border-forest-900/10 pt-2 text-body-sm font-medium text-forest-900">
          {anchor.name}
        </p>
        <p className="text-micro uppercase tracking-label text-olive-600">{anchor.category}</p>
      </div>
    </div>
  );
}

// ---- 3. Catalog index ----------------------------------------------------
// The column's hardware types as a board of tiles, one on stage. A hairline
// grid, same trick the rest of the site uses: gap-px over a ruled background.
function HardwarePlate({ column }) {
  const feature = column.feature ?? column.items[0];
  const part = getPart(feature);

  return (
    <div className="w-full max-w-[min(640px,55%)]">
      <div className={`${TILE} px-5 py-4`}>
        <p className="text-micro uppercase tracking-label text-olive-600">Part type</p>
        <p className="mt-1.5 text-h3 font-medium text-forest-900">{feature}</p>
        <div className="mt-3">
          <Row label="Condition" value={part.specs.find((s) => s.label === "Condition")?.value} />
          <Row
            label="Certification"
            value={part.specs.find((s) => s.label === "Certification")?.value}
          />
        </div>
      </div>

      <div className="mt-px grid grid-cols-2 gap-px bg-forest-900/12">
        {column.items.slice(0, 6).map((item) => (
          <div
            key={item}
            className={`px-3 py-2.5 text-[0.8125rem] ${
              item === feature ? "bg-lime-300 text-forest-900" : "bg-cream-100/90 text-olive-600"
            }`}
          >
            <span className="block truncate">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const VISUALS = {
  "quote-card": QuoteCard,
  "mfr-cluster": MfrCluster,
  "hardware-plate": HardwarePlate,
};

// Renders a column's composition, or nothing if the id is unknown.
export default function LinkColumnVisual({ column, className = "" }) {
  const Composition = VISUALS[column.visual];
  if (!Composition) return null;
  return (
    // Padding is axis-split on purpose: a percentage resolves against WIDTH on
    // both axes, so `p-[6%]` on a wide frame would eat most of its height.
    <div
      className={`flex h-full w-full items-center justify-center px-[6%] py-[clamp(1rem,4vh,2.5rem)] ${className}`}
    >
      <Composition column={column} />
    </div>
  );
}
