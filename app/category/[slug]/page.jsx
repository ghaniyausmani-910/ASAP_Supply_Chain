import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";
import { categorySlugs } from "@/lib/data/catalogs";

// Parts listing for one homepage "Browse by part category" card (§6.3).
// Same catalog template as every other listing — the dataset lives in
// lib/data/catalogs.js under the `category/` key prefix.
export function generateStaticParams() {
  return categorySlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return catalogMetadata(`category/${slug}`);
}

export default async function Page({ params }) {
  const { slug } = await params;
  return <CatalogPage slug={`category/${slug}`} />;
}
