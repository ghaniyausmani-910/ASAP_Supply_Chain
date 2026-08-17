import InnerPage, { PageIntro } from "./InnerPage";
import DirectoryIndex from "@/components/directory/DirectoryIndex";
import { getDirectory } from "@/lib/data/directories";
import { notFound } from "next/navigation";

// Directory-index template (Aviation/Connector/NSN manufacturer + part-type,
// bearings, fasteners, Parts-by-NIIN/NSN).
export default function DirectoryPage({ slug }) {
  const d = getDirectory(slug);
  if (!d) notFound();
  // Manufacturer directories drop the sidebar credential block — same call as
  // the per-manufacturer leaf pages, so the whole manufacturer branch is
  // consistent and the rail is link lists only.
  const isManufacturer = slug.endsWith("manufacturer");
  return (
    <InnerPage
      breadcrumb={d.breadcrumb}
      sidebarCredentials={!isManufacturer}
    >
      <PageIntro eyebrow="Directory" title={d.title}>
        <p>{d.intro}</p>
      </PageIntro>
      <DirectoryIndex mode={d.mode} groups={d.groups} searchPlaceholder={d.searchPlaceholder} />
    </InnerPage>
  );
}

export function directoryMetadata(slug) {
  const d = getDirectory(slug);
  if (!d) return {};
  return { title: d.title, description: d.intro.slice(0, 155) };
}
