import { Suspense } from "react";
import RfqPage from "@/components/rfq/RfqPage";

export const metadata = {
  title: "Instant RFQ — Submit a Quote Request",
  description: "Submit a single-part RFQ or upload a BOM. Quotes back within 15 minutes from a dedicated account manager.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="container-max pb-10 pt-7 text-body text-muted sm:pb-12 sm:pt-8">Loading…</div>}>
      <RfqPage mode="instant" />
    </Suspense>
  );
}
