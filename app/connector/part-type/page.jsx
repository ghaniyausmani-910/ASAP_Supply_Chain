import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("connector/part-type");

export default function Page() {
  return <DirectoryPage slug="connector/part-type" />;
}
