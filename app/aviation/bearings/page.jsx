import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("aviation/bearings");

export default function Page() {
  return <DirectoryPage slug="aviation/bearings" />;
}
