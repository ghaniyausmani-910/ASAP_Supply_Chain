// PARKED 2026-08-18: the Quality page is pulled from the site for now. The
// underscore makes this a Next.js private folder, so it is not routed — the
// page is kept intact rather than deleted. To bring it back: rename the folder
// to `app/quality`, then restore the /quality links in lib/data/nav.js,
// lib/data/site.js (footer), lib/data/parts.js (pagesIndex),
// app/sitemap/page.jsx, and the two blog cross-links in lib/data/blog.js.
import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import Band from "@/components/sections/Band";
import SplitHero from "@/components/sections/SplitHero";
import PhotoBand from "@/components/sections/PhotoBand";
import { qualityPage as data } from "@/lib/data/pages";

export const metadata = {
  title: "Our Quality Assurance Policies",
  description:
    "AS9120B, ISO 9001:2015, and FAA AC 00-56B, with a 32-point inspection, counterfeit-prevention compliance, and full supply-chain traceability.",
};

export default function Page() {
  return (
    <>
      <Breadcrumbs items={data.breadcrumb} />

      <SplitHero
        title={data.hero.title}
        lede={data.hero.lede.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      />

      {/* Eager: this sits at or just below the fold on common viewports, so it
          is the LCP candidate — lazy-loading it would delay the paint. */}
      {/* Focus low: the subject is the carton and the hands sealing it, which
          sit in the bottom third of the frame. */}
      <PhotoBand {...data.inspection} priority objectPosition="50% 68%" />

      <Band tone="cream" aria-labelledby="standards">
        <div className="grid gap-x-[var(--gutter)] gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <Reveal variant="up">
              <h2 id="standards" className="text-balance text-h2 font-medium text-ink">
                {data.standards.title}
              </h2>
            </Reveal>
            <Reveal variant="up" delay={80}>
              <p className="mt-5 max-w-measure text-pretty text-body text-muted">
                Each accreditation below is current and independently audited. Certificates are
                available on request with any quote.
              </p>
            </Reveal>
            <Reveal variant="up" delay={140} className="mt-8">
              <Button href="/contact-us" variant="ghost">
                Request certificates
              </Button>
            </Reveal>
          </div>

          {/* A definition list, not a badge wall — every credential carries its
              own sentence explaining what it actually guarantees
              (PRODUCT.md anti-reference: "badge walls with no substance"). */}
          <dl className="hairline-cells sm:grid-cols-2">
            {data.standards.items.map((s, i) => (
              <Reveal
                key={s.name}
                variant="up"
                delay={Math.min(i, 4) * 60}
                className="bg-bg p-6"
              >
                <dt className="flex items-start gap-2.5 text-subhead font-medium text-ink">
                  <Icon name="shield" size={18} className="mt-0.5 shrink-0 text-ink" />
                  {s.name}
                </dt>
                <dd className="mt-2 pl-[1.8rem] text-body-sm text-muted">{s.body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </Band>
    </>
  );
}
