import InnerPage, { PageIntro } from "./InnerPage";
import CatalogTable from "@/components/catalog/CatalogTable";
import { getCatalog } from "@/lib/data/catalogs";
import { notFound } from "next/navigation";

// Catalog / listing template (Military, Hot Stock, Standard Parts, Featured).
export default function CatalogPage({ slug }) {
  const c = getCatalog(slug);
  if (!c) notFound();
  return (
    <InnerPage breadcrumb={c.breadcrumb}>
      <PageIntro eyebrow={c.featured ? "Featured parts" : "Catalog"} title={c.title}>
        <p>{c.intro}</p>
      </PageIntro>
      <CatalogTable columns={c.columns} rows={c.rows} rowType={c.rowType} totalPages={c.totalPages} />
    </InnerPage>
  );
}

export function catalogMetadata(slug) {
  const c = getCatalog(slug);
  if (!c) return {};
  return { title: c.title, description: c.intro.slice(0, 155) };
}
