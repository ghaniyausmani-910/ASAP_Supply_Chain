import { Suspense } from "react";
import SearchResults from "@/components/search/SearchResults";

export const metadata = {
  title: "Search Results",
  description: "Catalog search across 2+ billion aviation, aerospace, and defense parts.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="container-max pb-10 pt-7 text-body text-muted sm:pb-12 sm:pt-8">Loading…</div>}>
      <SearchResults />
    </Suspense>
  );
}
