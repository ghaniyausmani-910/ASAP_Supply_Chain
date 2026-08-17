import { Suspense } from "react";
import RfqPage from "@/components/rfq/RfqPage";

export const metadata = {
  title: "Request a Quote",
  description: "We'll source it. Confirm your part details and a specialist quotes within 15 minutes — a search never ends on a dead end.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="container-max pb-10 pt-7 text-body text-muted sm:pb-12 sm:pt-8">Loading…</div>}>
      <RfqPage mode="search" />
    </Suspense>
  );
}
