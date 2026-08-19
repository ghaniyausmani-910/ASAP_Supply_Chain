"use client";

// Canonical RFQ landing (§3 Flow A/B). Powers /instant-rfq (hero + mini-form
// hand-off) and /rfq/search (no-match / pre-filled quote). Reads query params
// so the user never retypes; offers a single-part form and a BOM tab.
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import RfqForm from "./RfqForm";
import BomUpload, { BomProvider, BomSubmitPanel } from "@/components/bom/BomUpload";
import Icon from "@/components/ui/Icon";
import { site } from "@/lib/data/site";

export default function RfqPage({ mode = "instant" }) {
  const params = useSearchParams();
  // Memoized so the identity is stable — RfqForm syncs on the prefill object,
  // and a fresh literal every render would re-sync on every render.
  const prefill = useMemo(
    () => ({
      partno: params.get("partno") || "",
      manufacturer: params.get("manufacturer") || "",
      nsn: params.get("nsn") || "",
      cage: params.get("cage") || "",
      qty: params.get("qty") || "",
      email: params.get("email") || "",
      type: params.get("type") || "",
      // ?aog=1 — set by the header's AOG Services CTA. Pre-ticks the AOG box,
      // which in turn forces need-by to Immediately.
      aog: params.get("aog") === "1",
    }),
    [params]
  );
  const isSearch = mode === "search";
  const isAog = prefill.aog && !isSearch;
  const [tab, setTab] = useState("single");

  // Deep-link to the BOM tab via #bom or ?tab=bom.
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash === "#bom") setTab("bom");
  }, []);
  useEffect(() => {
    if (params.get("tab") === "bom") setTab("bom");
  }, [params]);

  return (
    <div className="container-max pb-10 pt-7 sm:pb-12 sm:pt-8">
      {/* BomProvider wraps BOTH columns: the upload renders in the main column
          while its contact fields render in the rail below, so the two halves
          have to read the same state. */}
      <BomProvider>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)] lg:gap-14">
          <div className="min-w-0">
            <header className="mb-6">
              <p className={`eyebrow ${isAog ? "text-emergency" : "text-accent"}`}>
                {isSearch ? "Source it for me" : isAog ? "AOG Services · 24/7" : "Instant RFQ"}
              </p>
              <h1 className="mt-2 text-h1 font-medium text-ink">
                {isSearch
                  ? `Let's source ${prefill.partno ? `“${prefill.partno}”` : "your part"}.`
                  : isAog
                    ? "Aircraft on ground. Let's move."
                    : "Submit a quote request."}
              </h1>
              <p className="mt-3 max-w-measure text-body text-muted">
                {isSearch
                  ? "We couldn't find an exact catalog match, but that's what we do. Confirm the details below and a specialist will track it down and quote within 15 minutes."
                  : isAog
                    ? "Your request is already flagged AOG and set to need-by Immediately. Give us the part details and a specialist picks it up ahead of the queue. Call for the fastest route."
                    : "Enter your part details or upload a BOM. One dedicated account manager quotes every line within 15 minutes."}
              </p>
              {isAog && (
                <p className="mt-4 border-l-2 border-emergency pl-4 text-body-sm text-ink">
                  Grounded right now? Call{" "}
                  <a href={site.phoneHref} className="font-medium text-emergency hover:underline">{site.phone}</a>. The
                  AOG desk is staffed 24/7 x 365.
                </p>
              )}
            </header>

            {/* Tabs */}
            <div className="mb-6 flex border-b border-border">
              {[["single", "Single part"], ["bom", "Upload BOM"]].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`-mb-px border-b-2 px-4 py-2.5 text-body-sm font-medium transition-colors ${tab === key ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
                  aria-current={tab === key ? "true" : undefined}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === "single" ? (
              <RfqForm variant="full" prefill={prefill} method="rfq" hideBomToggle />
            ) : (
              <BomUpload />
            )}
          </div>

          {/* Reassurance rail. On the BOM tab the submit panel sits at the top of
              it, ahead of the reassurance card. */}
          <aside className="grid gap-6 lg:sticky lg:top-[168px] lg:self-start">
            {tab === "bom" && <BomSubmitPanel />}
            <div data-theme="dark" className="bg-bg p-6">
              <h2 className="text-subhead font-medium text-ink">Why teams quote with ASAP</h2>
              <ul className="mt-4 grid gap-3">
                {[
                  "Quotes back within 15 minutes, 24/7 x 365",
                  "AS9120B · ISO 9001:2015 · FAA AC 00-56B",
                  "U.S. fulfillment · vetted suppliers",
                  "One account manager from quote to delivery",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2 text-body-sm text-muted">
                    <Icon name="check" size={16} className="mt-0.5 shrink-0 text-accent" /> {t}
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border pt-4 text-body-sm text-muted">
                Prefer to talk? Call <a href={site.phoneHref} className="text-accent hover:underline">{site.phone}</a>.
              </p>
            </div>
          </aside>
        </div>
      </BomProvider>
    </div>
  );
}
