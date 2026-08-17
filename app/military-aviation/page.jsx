import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("military-aviation");

export default function Page() {
  return <CatalogPage slug="military-aviation" />;
}
