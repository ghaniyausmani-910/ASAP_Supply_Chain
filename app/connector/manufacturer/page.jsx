import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("connector/manufacturer");

export default function Page() {
  return <DirectoryPage slug="connector/manufacturer" />;
}
