import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("nsn/nsn-parts");

export default function Page() {
  return <DirectoryPage slug="nsn/nsn-parts" />;
}
