import InnerPage, { PageIntro } from "@/components/templates/InnerPage";
import GroupedCodeTable from "@/components/nsn/GroupedCodeTable";

export const metadata = {
  title: "Federal Supply Groups (FSG) and Classes (FSC) Lookup",
  description: "Browse the NSN taxonomy by Federal Supply Group and Class, with code, description, and part count, then drill into a class listing.",
};

export default function Page() {
  return (
    <InnerPage breadcrumb={[{ label: "NSN", href: "/nsn/fscs" }, { label: "Parts by FSC" }]} sidebar={false}>
      <PageIntro eyebrow="NSN taxonomy" title="Federal Supply Group (FSG) and Class (FSC) codes catalog">
        <p>Browse ASAP Supply Chain&apos;s FSG and FSC catalog across an extensive inventory of aviation hardware, with quick lead-times and U.S., Canada, and UK shipping. Each class links to a per-class parts listing.</p>
      </PageIntro>
      <GroupedCodeTable />
    </InnerPage>
  );
}
