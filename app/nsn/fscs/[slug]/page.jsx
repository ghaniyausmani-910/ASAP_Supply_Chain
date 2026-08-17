import InnerPage, { PageIntro } from "@/components/templates/InnerPage";
import CatalogTable from "@/components/catalog/CatalogTable";
import { fscGroups } from "@/lib/data/taxonomy";

// Per-FSC parts listing — the drill-down leaf from the FSC taxonomy (§6 FSC).
function findClass(slug) {
  const code = slug.split("-")[0];
  for (const g of fscGroups) {
    const cls = g.classes.find((c) => c.code === code);
    if (cls) return { ...cls, fsg: g.fsg };
  }
  return null;
}

function buildRows(code) {
  const mfrs = ["Amphenol", "TE Connectivity", "Glenair", "Eaton", "Moog Inc", "Meggitt"];
  return Array.from({ length: 18 }, (_, i) => ({
    partNumber: `${code}-${String(1000 + i * 53).padStart(4, "0")}${["A", "B", "C", "N"][i % 4]}`,
    manufacturer: mfrs[i % mfrs.length],
    description: "Class-catalogued component",
    qty: "Avl",
  }));
}

const COLUMNS = [
  { key: "partNumber", label: "Part No.", mono: true, primary: true },
  { key: "manufacturer", label: "Manufacturer" },
  { key: "description", label: "Description" },
  { key: "qty", label: "QTY", align: "center" },
];

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cls = findClass(slug);
  if (!cls) return { title: "FSC Parts Listing" };
  return { title: `FSC ${cls.code} — ${cls.description}`, description: `Browse parts in Federal Supply Class ${cls.code} (${cls.description}). Request a quote in 15 minutes.` };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const cls = findClass(slug);
  const code = slug.split("-")[0];
  const title = cls ? `FSC ${cls.code} — ${cls.description}` : `FSC ${code} Parts`;
  return (
    <InnerPage breadcrumb={[{ label: "NSN", href: "/nsn/fscs" }, { label: "Parts by FSC", href: "/nsn/fscs" }, { label: code }]}>
      <PageIntro eyebrow="FSC listing" title={title}>
        <p>{cls ? `Parts catalogued under ${cls.fsg}. ` : ""}Every row offers both conversion paths — request a quote or add to your RFQ cart. Quotes back within 15 minutes.</p>
      </PageIntro>
      <CatalogTable columns={COLUMNS} rows={buildRows(code)} totalPages={cls ? Math.ceil(cls.count / 18) : 10} />
    </InnerPage>
  );
}
