import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("aviation/part-type");

export default function Page() {
  return <DirectoryPage slug="aviation/part-type" />;
}
