import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("nsn/manufacturer");

export default function Page() {
  return <DirectoryPage slug="nsn/manufacturer" />;
}
