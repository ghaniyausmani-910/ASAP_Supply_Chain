import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";
import { partTypeSlugs } from "@/lib/data/part-types";

// One listing per part type — every part number we carry of that KIND of
// hardware, across manufacturers. Reached from the homepage "Top Selling
// Aviation Hardware" column and the /aviation/part-type + /nsn/part-type
// directories. Same catalog template as every other listing; the rows are built
// in lib/data/catalogs.js under the `part-type/` key prefix.
export function generateStaticParams() {
  return partTypeSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return catalogMetadata(`part-type/${slug}`);
}

export default async function Page({ params }) {
  const { slug } = await params;
  return <CatalogPage slug={`part-type/${slug}`} />;
}
