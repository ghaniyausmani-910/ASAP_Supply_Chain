import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("aviation/as-standard-parts");

export default function Page() {
  return <CatalogPage slug="aviation/as-standard-parts" />;
}
