import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("aviation/manufacturer");

export default function Page() {
  return <DirectoryPage slug="aviation/manufacturer" />;
}
