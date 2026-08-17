import DirectoryPage, { directoryMetadata } from "@/components/templates/DirectoryPage";

export const metadata = directoryMetadata("nsn/part-type");

export default function Page() {
  return <DirectoryPage slug="nsn/part-type" />;
}
