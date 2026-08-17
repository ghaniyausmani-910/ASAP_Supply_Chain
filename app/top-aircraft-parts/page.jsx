import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("top-aircraft-parts");

export default function Page() {
  return <CatalogPage slug="top-aircraft-parts" />;
}
