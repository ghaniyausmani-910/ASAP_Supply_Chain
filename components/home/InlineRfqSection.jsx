import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import MiniRfqBar from "@/components/rfq/MiniRfqBar";
import Icon from "@/components/ui/Icon";
import { recentlyOrdered } from "@/lib/data/home";

// Inline RFQ + Recently Ordered (§6.8). Two-column: mini-form hand-off beside a
// live-feeling recently-ordered list.
export default function InlineRfqSection() {
  return (
    <section data-theme="dark" className="bg-bg py-section" aria-labelledby="inline-rfq">
      <div className="container-max grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <p className="eyebrow text-accent">Instant RFQ</p>
          <h2 id="inline-rfq" className="mt-2 text-h1 font-medium text-ink">Submit a quote and we&apos;ll get back to you shortly.</h2>
          <p className="mt-4 max-w-measure text-body text-muted">
            Enter a part number to start. We&apos;ll pre-fill the full form so you never retype — and quote within 15 minutes.
          </p>
          <div className="mt-8 bg-surface p-5">
            <MiniRfqBar theme="dark" compactLabel="Instant RFQ" />
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="border border-border">
            <div className="flex items-center justify-between border-b border-border px-5 py-3">
              <h3 className="text-subhead font-medium text-ink">Recently ordered parts</h3>
              <span className="flex items-center gap-1.5 text-body-sm text-muted">
                <span aria-hidden className="h-1.5 w-1.5 bg-lime-300" /> live
              </span>
            </div>
            <ul className="grid sm:grid-cols-2">
              {recentlyOrdered.map((r, i) => (
                <li key={r.partNumber} className={`flex flex-col gap-0.5 border-border px-5 py-3 ${i % 2 === 0 ? "sm:border-r" : ""} border-b`}>
                  <Link href={`/part/${encodeURIComponent(r.partNumber)}`} className="font-mono text-body-sm text-ink hover:text-accent">{r.partNumber}</Link>
                  <span className="text-body-sm text-muted">{r.name}</span>
                </li>
              ))}
            </ul>
            <Link href="/top-aircraft-parts" className="flex items-center justify-between px-5 py-3 text-body-sm text-accent hover:underline">
              View hot-stock parts <Icon name="arrow" size={15} />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
