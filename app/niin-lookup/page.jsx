import InnerPage, { PageIntro } from "@/components/templates/InnerPage";
import LookupLanding from "@/components/nsn/LookupLanding";

export const metadata = {
  title: "NIIN Lookup",
  description: "Decode a National Item Identification Number (NIIN) or browse the code index — every lookup ends in a quote, never a dead end.",
};

export default function Page() {
  return (
    <InnerPage breadcrumb={[{ label: "NSN", href: "/nsn/fscs" }, { label: "NIIN Lookup" }]}>
      <PageIntro eyebrow="Lookup" title="NIIN Lookup">
        {null}
      </PageIntro>
      <LookupLanding />
    </InnerPage>
  );
}
