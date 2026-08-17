import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("aircraft-refueler-parts");

export default function Page() {
  return <CatalogPage slug="aircraft-refueler-parts" />;
}
