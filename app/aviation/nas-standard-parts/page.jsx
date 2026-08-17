import CatalogPage, { catalogMetadata } from "@/components/templates/CatalogPage";

export const metadata = catalogMetadata("aviation/nas-standard-parts");

export default function Page() {
  return <CatalogPage slug="aviation/nas-standard-parts" />;
}
