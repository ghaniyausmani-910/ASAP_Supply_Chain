import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("aircraft-rubstrip-parts");

export default function Page() {
  return <CatalogPage slug="aircraft-rubstrip-parts" />;
}
