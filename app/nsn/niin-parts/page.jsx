import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("nsn/niin-parts");

export default function Page() {
  return <DirectoryPage slug="nsn/niin-parts" />;
}
