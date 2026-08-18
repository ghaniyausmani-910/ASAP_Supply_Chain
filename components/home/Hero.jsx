import Link from "next/link";
import MiniRfqBar from "@/components/rfq/MiniRfqBar";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/ui/Icon";
import { hero } from "@/lib/data/home";

// Home hero (§6.2) — split composition: content + mini-RFQ left, a full-height
// fulfillment photograph right. Forest band, sharp corners, the lime accent
// owns the RFQ alone (solid lime button on this dark band). Layout mechanics
// adapted from RockFi; every token is ours.
export default function Hero() {
  return (
    <section data-theme="dark" className="relative overflow-hidden bg-bg">
      <div className="container-max relative py-section">
        <div className="grid items-start gap-10 lg:min-h-[600px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-x-[var(--gutter)] lg:gap-y-0">
          {/* LEFT — headline, rotator, lead, RFQ */}
          <div className="flex max-w-2xl flex-col lg:max-w-none">
            <Reveal variant="up">
              <p className="eyebrow text-accent">{hero.eyebrow}</p>
            </Reveal>
            <Reveal variant="up" delay={80}>
              <h1 className="mt-5 text-balance text-display font-medium text-ink">
                {hero.heading}
              </h1>
            </Reveal>
            <Reveal variant="up" delay={160}>
              <p className="mt-6 max-w-measure text-pretty text-body-lg text-muted">
                {hero.sub}
              </p>
            </Reveal>

            <Reveal variant="up" delay={240}>
              <div className="mt-8 bg-surface p-5 shadow-sm">
                <p className="mb-4 flex items-center gap-2 text-subhead font-medium text-ink">
                  <Icon name="bars" size={18} className="shrink-0 text-accent" />
                  Submit an RFQ and get an interactive online quote
                </p>
                <MiniRfqBar theme="dark" layout="panel" compactLabel="Request Quote" />
                <p className="mt-3 flex items-center gap-2 whitespace-nowrap text-body-sm text-muted">
                  <Icon name="shield" size={15} className="shrink-0 text-accent" />
                  <span>Quotes back in 15 min, 24/7 · No account required</span>
                </p>
              </div>
            </Reveal>
          </div>

          {/* RIGHT — fulfillment photograph with overlaid caption + catalog pill */}
          <Reveal
            variant="fade"
            delay={200}
            className="relative h-[360px] sm:h-[440px] lg:h-auto lg:self-stretch"
          >
            <figure className="relative h-full w-full overflow-hidden bg-[var(--pine-700)] lg:absolute lg:left-0 lg:-right-[var(--gutter)] lg:-top-section lg:-bottom-section lg:h-auto lg:w-auto">
              <img
                src={hero.image.src}
                srcSet={`${hero.image.srcSmall} 900w, ${hero.image.src} 1600w`}
                sizes="(min-width: 1024px) 52vw, 100vw"
                alt={hero.image.alt}
                width={hero.image.width}
                height={hero.image.height}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
              {/* Subtle bottom scrim — legibility floor for the caption/pill
                  without hiding the photo. Fades out by ~45% up. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-[rgba(7,44,44,0.8)] via-[rgba(7,44,44,0.32)] to-transparent"
              />
              {/* Bottom bar — caption + catalog pill share the row; flex-wrap
                  keeps them from ever overlapping on a narrow image column. */}
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 p-5 sm:p-6">
                <figcaption className="min-w-0">
                  <p className="text-subhead font-medium text-ink">
                    {hero.imageCaption.lead}
                  </p>
                  <p className="mt-1 font-mono text-body-sm text-muted">
                    {hero.imageCaption.meta}
                  </p>
                </figcaption>
                {/* catalog pill — secondary; forest chip, never the lime accent */}
                <Link
                  href={hero.catalogCta.href}
                  className="btn btn-sm shrink-0 border border-[var(--color-border-control)] bg-[rgba(7,44,44,0.72)] text-ink backdrop-blur-sm transition-colors hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--forest-900)]"
                >
                  {hero.catalogCta.label}
                  <Icon name="arrowUpRight" size={15} />
                </Link>
              </div>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
