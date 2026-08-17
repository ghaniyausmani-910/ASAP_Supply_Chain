import Link from "next/link";
import InnerPage from "@/components/templates/InnerPage";
import CatalogTable from "@/components/catalog/CatalogTable";
import Icon from "@/components/ui/Icon";
import {
  getManufacturer,
  manufacturerSlugs,
  manufacturerRfqHref,
  mfrSlug,
} from "@/lib/data/manufacturers";
import { partsIndex } from "@/lib/data/parts";

// Per-manufacturer parts listing — the drill-down leaf every manufacturer name
// on the site now points at (§7.4 "per-manufacturer child listings"). Same
// catalog-child shape as nsn/fscs/[slug]: identity band → intro → <CatalogTable>.
// Catch-all: any slug renders, so no manufacturer link can ever dead-end.

const ROWS = 18;

// The Manufacturer column is dropped — every row on this page is the same
// manufacturer, so the space goes to Description instead.
const COLUMNS = [
  { key: "partNumber", label: "Part No.", mono: true, primary: true },
  { key: "description", label: "Description" },
  { key: "qty", label: "QTY", align: "center" },
];

const DESC_WORDS = [
  "Adapter", "Bracket", "Bearing Assembly", "Connector Plug", "Retaining Ring",
  "Valve Assembly", "Sensor Module", "Gasket Seal", "Bushing", "Terminal Lug",
  "Clamp Loop", "Spacer Sleeve", "Fitting Union", "Washer Flat", "Pin Spring",
];
const PREFIXES = ["MS", "NAS", "AN", "BACB", "M85049", "D38999", "CH", "BT"];
const VARIANTS = ["Type I", "Class B", "Series 3", "Rev C", ""];

const pick = (arr, seed) => arr[seed % arr.length];

// Genuine catalog parts attributed to this manufacturer first — so Boeing's page
// really does list BACB30LN5K12 — then deterministically extended to a full
// table, the same technique catalogs.js and nsn/fscs/[slug] use. Seeded on the
// manufacturer so the rows never shift between renders or builds.
function buildRows(m) {
  const rows = partsIndex
    .filter((p) => mfrSlug(p.manufacturer) === m.slug)
    .map((p) => ({ partNumber: p.partNumber, description: p.description, qty: "Avl" }));

  const seen = new Set(rows.map((r) => r.partNumber));
  for (let i = 0; rows.length < ROWS; i += 1) {
    const s = m.seed + i * 7;
    const partNumber = `${pick(PREFIXES, s)}${(1000 + s * 37) % 9999}-${(s * 3) % 99}`;
    if (seen.has(partNumber)) continue;
    seen.add(partNumber);
    rows.push({
      partNumber,
      description: `${pick(DESC_WORDS, s)} ${pick(VARIANTS, s + 2)}`.trim(),
      qty: "Avl",
    });
  }
  return rows;
}

// Prerender every manufacturer the site links to. Anything else still resolves
// on demand (catch-all), it just isn't built ahead of time.
export function generateStaticParams() {
  return manufacturerSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const m = getManufacturer(slug);
  return {
    title: `${m.name} Parts — ${m.availability}`,
    description: `Browse ${m.name} aircraft and aerospace parts in stock at ASAP Supply Chain. ${m.availability}, U.S.-fulfilled and export-compliant, quoted within 15 minutes.`,
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const m = getManufacturer(slug);
  const rows = buildRows(m);
  const rfqHref = manufacturerRfqHref(m);

  return (
    <InnerPage
      sidebarCredentials={false}
      breadcrumb={[
        { label: "Manufacturers", href: "/aviation/manufacturer" },
        { label: m.name },
      ]}
    >
      <header className="mb-8">
        {/* Identity band is typographic only — the name carries the page. Logos
            stay on the homepage marquee, where the mark is the thing being
            recognized; here it competed with the H1 and only existed for 19 of
            the ~170 manufacturers, so the header read inconsistently. */}
        {/* Name and description sit side by side, split by a hairline — the same
            pairing the marquee card uses. The rule turns horizontal when the two
            stack, so the split survives the mobile reflow. */}
        {/* 60px is off the design-system spacing scale (which steps 48 → 64), so
            it's an explicit value rather than a scale token. */}
        <div className="flex flex-col gap-5 border-b border-border pb-6 md:flex-row md:items-center md:gap-[60px]">
          {/* max-w, not w — the column hugs the name so the flex gap reads as
              the same space on both sides of the rule. A long name still wraps
              inside the 40% cap rather than crowding the description. */}
          <div className="min-w-0 md:max-w-[40%]">
            <p className="eyebrow">Manufacturer</p>
            <h1 className="mt-2 break-words text-h1 font-medium text-ink">{m.name}</h1>
          </div>
          <span aria-hidden className="hidden w-px self-stretch bg-border md:block" />
          {/* Fixed 660px measure on desktop (~71ch). max-w, not w, so a long
              manufacturer name — whose column takes the 40% cap — narrows this
              to fit rather than overflowing the band. The stacked layout keeps
              the default measure, where the column is full width. */}
          <p className="max-w-measure border-t border-border pt-5 text-body text-muted md:max-w-[660px] md:flex-1 md:border-t-0 md:pt-0">
            New, obsolete, and aftermarket {m.name} components, sourced across a vetted
            global network. Every row offers both conversion paths — request a quote or
            add it to your RFQ cart — and every order is U.S.-fulfilled, export-compliant,
            and traceable to source.
          </p>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3">
          <div className="bg-bg p-4">
            <dt className="text-micro uppercase tracking-label text-muted">Category</dt>
            <dd className="mt-1 text-body-sm text-ink">{m.category}</dd>
          </div>
          <div className="bg-bg p-4">
            <dt className="text-micro uppercase tracking-label text-muted">Inventory</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-body-sm text-ink">
              <span aria-hidden className="h-1.5 w-1.5 bg-accent" /> {m.availability}
            </dd>
          </div>
          <div className="col-span-2 bg-bg p-4 sm:col-span-1">
            <dt className="text-micro uppercase tracking-label text-muted">Quote time</dt>
            <dd className="mt-1 text-body-sm text-ink">Within 15 minutes</dd>
          </div>
        </dl>
      </header>

      <CatalogTable columns={COLUMNS} rows={rows} totalPages={Math.ceil(m.partCount / ROWS)} />

      {/* The manufacturer-scoped quote this page replaced as a destination —
          kept as the escape hatch for a part the table doesn't list. */}
      <div className="mt-6 flex flex-col gap-3 border border-border-control bg-surface-raised p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body text-muted">
          Don’t see the {m.name} part you need? We source from{" "}
          {m.availability.replace("+ parts available", "+ line items")} and beyond.
        </p>
        <Link href={rfqHref} className="btn btn-primary shrink-0">
          Request a quote for {m.name} <Icon name="arrow" size={16} />
        </Link>
      </div>
    </InnerPage>
  );
}
