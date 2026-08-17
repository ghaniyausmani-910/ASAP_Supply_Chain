import InnerPage, { PageIntro } from "@/components/templates/InnerPage";
import CageTable from "@/components/nsn/CageTable";

export const metadata = {
  title: "Explore Inventory of CAGE Codes",
  description: "Cross-reference CAGE codes to manufacturers across the aerospace and defense supply chain. Search-first, not 544 pages of pagination.",
};

export default function Page() {
  return (
    <InnerPage breadcrumb={[{ label: "NSN", href: "/nsn/fscs" }, { label: "CAGE Codes" }]}>
      <PageIntro eyebrow="Reference" title="Explore inventory of CAGE codes">
        <p>Owned and operated by ASAP Semiconductor, ASAP Supply Chain is an industry-leading distributor of new and aftermarket components. Cross-reference CAGE codes to NSN manufacturers below — a lookup, not endless pagination.</p>
      </PageIntro>
      <CageTable />
    </InnerPage>
  );
}
