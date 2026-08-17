import Link from "next/link";
import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import CertBadges from "@/components/chrome/CertBadges";
import Icon from "@/components/ui/Icon";
import RfqForm from "@/components/rfq/RfqForm";
import AddToCartButton from "@/components/rfq/AddToCartButton";
import { site } from "@/lib/data/site";

// Target leaf (§3 Flow A/C — <PartDetail>): identity + specs + trust + dual CTA
// (Add-to-cart + compact in-page RFQ). Every browse path terminates here.
export default function PartDetail({ part }) {
  const prefill = { partNumber: part.partNumber, manufacturer: part.manufacturer };
  return (
    <>
      <Breadcrumbs items={[{ label: "Parts", href: "/top-aircraft-parts" }, { label: part.partNumber }]} />

      {/* Same breadcrumb-adjacent padding as <InnerPage> — see the note there. */}
      <div className="container-max grid gap-10 pb-10 pt-7 sm:pb-12 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
        {/* Identity + specs */}
        <div className="min-w-0">
          <p className="eyebrow">{part.description}</p>
          <h1 className="mt-2 break-words font-mono text-h1 font-medium text-ink">{part.partNumber}</h1>
          <p className="mt-3 text-body-lg text-muted">Manufacturer: <span className="text-ink">{part.manufacturer}</span></p>

          {/* Identity codes */}
          <dl className="mt-6 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3">
            {[
              { label: "NSN", value: part.nsn },
              { label: "NIIN", value: part.niin },
              { label: "CAGE", value: part.cage },
            ].map((d) => (
              <div key={d.label} className="bg-bg p-4">
                <dt className="text-micro uppercase tracking-label text-muted">{d.label}</dt>
                <dd className="mt-1 font-mono text-body-sm text-ink">{d.value}</dd>
              </div>
            ))}
          </dl>

          {/* Specs */}
          <h2 className="mt-10 text-h3 font-medium text-ink">Specifications</h2>
          <dl className="mt-4 border-t border-border">
            {part.specs.map((s) => (
              <div key={s.label} className="grid grid-cols-1 gap-1 border-b border-border py-3 sm:grid-cols-[220px_1fr] sm:gap-4">
                <dt className="text-body-sm uppercase tracking-wide text-muted">{s.label}</dt>
                <dd className="text-body text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>

          {/* Trust cues */}
          <div data-theme="dark" className="mt-8 grid gap-3 bg-bg p-5 sm:grid-cols-3">
            {["AS9120B · ISO 9001:2015", "Traceable sourcing", "Quote in 15 minutes"].map((t) => (
              <p key={t} className="flex items-center gap-2 text-body-sm text-ink">
                <Icon name="shield" size={16} className="shrink-0 text-accent" /> {t}
              </p>
            ))}
          </div>
        </div>

        {/* Conversion card */}
        <aside className="lg:sticky lg:top-[168px] lg:self-start">
          <div className="border border-border-strong">
            <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-4">
              <div>
                <p className="eyebrow">Availability</p>
                <p className="mt-1 flex items-center gap-1.5 text-subhead font-medium text-ink">
                  <span aria-hidden className="h-2 w-2 bg-accent" /> In stock — ready to quote
                </p>
              </div>
            </div>
            <div className="grid gap-4 p-5">
              <AddToCartButton part={prefill} full />
              <div className="flex items-center gap-3 text-body-sm text-muted">
                <span className="h-px flex-1 bg-border" /> or request a quote <span className="h-px flex-1 bg-border" />
              </div>
              <RfqForm variant="compact" prefill={prefill} method="rfq" />
              <p className="text-body-sm text-muted">
                Prefer to talk? Call <a href={site.phoneHref} className="text-accent hover:underline">{site.phone}</a>.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Related parts */}
      {part.related?.length > 0 && (
        <section className="border-t border-border bg-surface py-section" aria-labelledby="related">
          <div className="container-max">
            <h2 id="related" className="text-h2 font-medium text-ink">Related & alternate parts</h2>
            <ul className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
              {part.related.map((r) => (
                <li key={r.partNumber} className="bg-bg">
                  {/* Whole cell is the hit target — the part number alone was too
                      small a tap area for a 4-up grid. Affordance follows
                      <ManufacturerGrid>: hover raises the cell, arrow slides in. */}
                  <Link
                    href={`/part/${encodeURIComponent(r.partNumber)}`}
                    className="group flex h-full flex-col p-5 transition-colors duration-fast ease-out hover:bg-surface-raised"
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-mono text-body-sm font-medium text-ink transition-colors group-hover:text-accent">{r.partNumber}</span>
                      <Icon
                        name="arrow"
                        size={14}
                        className="mt-0.5 shrink-0 text-muted transition-[transform,opacity,color] duration-[var(--dur-fast)] ease-[var(--ease-out)] lg:-translate-x-2 lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:text-accent lg:group-hover:opacity-100"
                      />
                    </span>
                    <span className="mt-1 block text-body-sm text-muted">{r.manufacturer}</span>
                    <span className="mt-0.5 block text-body-sm text-muted">{r.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CertBadges />
    </>
  );
}
