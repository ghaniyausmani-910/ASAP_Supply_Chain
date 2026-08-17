import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("aviation/bac-standard-parts");

export default function Page() {
  return <CatalogPage slug="aviation/bac-standard-parts" />;
}
