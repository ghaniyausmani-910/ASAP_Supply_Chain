"use client";

// Catalog search results (§3 Flow B — /search?q=). Never a dead end: a query
// with no matches routes the user to a pre-filled quote instead.
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import RfqButton from "@/components/rfq/RfqButton";
import AddToCartButton from "@/components/rfq/AddToCartButton";
import { searchParts } from "@/lib/data/parts";

export default function SearchResults() {
  const params = useSearchParams();
  const q = params.get("q") || "";

  // No term at all — /search reached without a `q`. searchParts("") returns []
  // by design, so the no-match card below would otherwise offer to quote “”.
  // This is a browse prompt, not a failure: send them to the catalog hub.
  if (!q.trim()) {
    return (
      <div className="container-max pb-10 pt-7 sm:pb-12 sm:pt-8">
        <header className="mb-8">
          <p className="eyebrow">Search</p>
          <h1 className="mt-2 text-h1 font-medium text-ink">Search the catalog</h1>
        </header>
        <div data-theme="dark" className="bg-bg p-8">
          <h2 className="text-h3 font-medium text-ink">Enter a part number to begin.</h2>
          <p className="mt-3 max-w-measure text-body text-muted">
            Search by part number, NSN, CAGE code, or manufacturer using the bar above — or browse the
            catalog by category, directory, or standard.
          </p>
          <Link href="/catalog" className="btn btn-primary mt-6">
            Browse the catalog <Icon name="arrow" size={16} />
          </Link>
        </div>
      </div>
    );
  }

  const results = searchParts(q, 40);

  return (
    <div className="container-max pb-10 pt-7 sm:pb-12 sm:pt-8">
      <header className="mb-8">
        <p className="eyebrow">Search results</p>
        <h1 className="mt-2 text-h1 font-medium text-ink">
          {results.length} result{results.length === 1 ? "" : "s"} for <span className="font-mono text-accent">“{q}”</span>
        </h1>
      </header>

      {results.length > 0 ? (
        <div className="overflow-x-auto border border-border">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-border-strong bg-surface">
                <th scope="col" className="px-4 py-3 text-label font-medium uppercase tracking-label text-muted">Part No.</th>
                <th scope="col" className="px-4 py-3 text-label font-medium uppercase tracking-label text-muted">Manufacturer</th>
                <th scope="col" className="px-4 py-3 text-label font-medium uppercase tracking-label text-muted">Description</th>
                <th scope="col" className="px-4 py-3 text-right text-label font-medium uppercase tracking-label text-muted">Action</th>
              </tr>
            </thead>
            <tbody>
              {results.map((p) => (
                <tr key={p.partNumber} className="border-b border-border last:border-b-0 hover:bg-surface/60">
                  <td className="px-4 py-3"><Link href={`/part/${encodeURIComponent(p.partNumber)}`} className="font-mono text-body-sm font-medium text-ink hover:text-accent">{p.partNumber}</Link></td>
                  <td className="px-4 py-3 text-body-sm text-muted">{p.manufacturer}</td>
                  <td className="px-4 py-3 text-body-sm text-muted">{p.description}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <AddToCartButton part={p} />
                      <RfqButton part={p} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div data-theme="dark" className="bg-bg p-8">
          <h2 className="text-h3 font-medium text-ink">No catalog match — but never a dead end.</h2>
          <p className="mt-3 max-w-measure text-body text-muted">We couldn&apos;t find “{q}” in the catalog, but we can still source it. Request a quote and a specialist will track it down within 15 minutes.</p>
          <Link href={`/rfq/search?partno=${encodeURIComponent(q)}`} className="btn btn-primary mt-6">Request a quote for “{q}” <Icon name="arrow" size={16} /></Link>
        </div>
      )}

      <p className="mt-6 text-body-sm text-muted">
        Can&apos;t find it? <Link href={`/rfq/search?partno=${encodeURIComponent(q)}`} className="text-accent underline">Request a quote</Link> and we&apos;ll source it for you.
      </p>
    </div>
  );
}
