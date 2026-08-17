"use client";

// Best-Selling Aircraft & NSN Parts (§6.4). A bands-and-tables answer rather
// than a card grid: all eight parts sit in one hairline-ruled list on the left,
// and a single large plate on the right crossfades to whichever row the pointer
// or keyboard is on. One plate at a time instead of eight per-card thumbnails is
// what buys the row spacing.
//
// Below lg the split collapses: the plate is dropped and each row carries its
// own 72px thumbnail plus its own cart CTA (the desktop CTAs live on the plate).
import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import AddToCartButton from "@/components/rfq/AddToCartButton";
import { bestSelling } from "@/lib/data/home";
import { getPart } from "@/lib/data/parts";

// getPart() is pure and deterministic, so the NSN/CAGE the plate shows can be
// resolved once at module load rather than per render.
const rows = bestSelling.map((p) => ({ ...p, detail: getPart(p.partNumber) }));

// One layer per DISTINCT plate. Each of the eight parts now carries its own
// photograph, so this is eight layers — but the dedupe stays: two parts sharing a
// plate must share a layer, or the crossfade would run between two identical
// images. Every layer is in the DOM at once (opacity swaps the visible one), so
// the count is also the plate's load cost: keep the exports in
// /public/images/parts lean, ~100KB each.
const layers = [...new Set(rows.map((p) => p.image))];

export default function BestSelling() {
  const [activeIndex, setActiveIndex] = useState(0);
  // The active row persists after the pointer leaves the list, so the plate never
  // blanks out. That would otherwise leave a row lit while the closing CTA is
  // hovered — two things reading as active at once — so the CTA suppresses the
  // row treatment without disturbing what the plate is showing.
  const [ctaHovered, setCtaHovered] = useState(false);
  const active = rows[activeIndex];
  // Which stacked layer is showing. Two parts sharing a plate means no crossfade
  // fires between them, which is correct — the image genuinely did not change.
  const activeLayer = useMemo(() => layers.indexOf(active.image), [active.image]);

  return (
    <section className="bg-bg py-section" aria-labelledby="best-selling">
      <div className="container-max">
        <Reveal>
          <p className="eyebrow">In demand</p>
          <h2 id="best-selling" className="mt-2 text-h1 font-medium text-ink">
            Best-selling aircraft &amp; NSN parts
          </h2>
        </Reveal>

        <div className="mt-10 lg:mt-14 lg:grid lg:grid-cols-12 lg:items-start lg:gap-0">
          {/* ---- Part list ---------------------------------------------- */}
          <div className="lg:col-span-7 lg:pr-10 xl:pr-16">
            <ul className="border-b border-border">
              {rows.map((p, i) => {
                const isActive = i === activeIndex && !ctaHovered;
                return (
                  <Reveal
                    as="li"
                    key={p.partNumber}
                    delay={Math.min(i * 50, 250)}
                    className="border-t border-border"
                    onMouseEnter={() => setActiveIndex(i)}
                  >
                    {/* Active cue = sand fill + a left accent rule. It deliberately does
                        not lean on a text-colour change: on a cream band --color-accent
                        resolves to forest, indistinguishable from --color-ink black. */}
                    <div>
                      <Link
                        href={`/part/${encodeURIComponent(p.partNumber)}`}
                        onFocus={() => setActiveIndex(i)}
                        className={`group flex items-center gap-4 border-l-2 pb-3 pt-4 transition-colors duration-fast ease-out lg:gap-6 lg:py-5 lg:pb-5 lg:pl-4 lg:pr-5 ${
                          isActive
                            ? "border-transparent lg:border-accent lg:bg-surface"
                            : "border-transparent"
                        }`}
                      >
                        {/* Thumbnail carries the imagery below lg, where the plate is gone. */}
                        <img
                          src={p.image}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          decoding="async"
                          className="h-[72px] w-[72px] shrink-0 border border-border object-cover lg:hidden"
                        />

                        <span className="min-w-0 flex-1">
                          <span className="block text-micro uppercase tracking-label text-muted">
                            {p.type}
                          </span>
                          <span className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <span className="font-mono text-subhead font-medium text-ink">
                              {p.partNumber}
                            </span>
                            <span className="text-body-sm text-muted">{p.manufacturer}</span>
                          </span>
                        </span>

                        <Icon
                          name="arrow"
                          size={16}
                          className={`hidden shrink-0 text-accent transition-opacity duration-fast ease-out lg:block ${
                            isActive ? "opacity-100" : "opacity-0"
                          }`}
                        />
                      </Link>

                      {/* Sibling of the link, never inside it — a button may not nest in an anchor.
                          Sits on its own line so a long mono part number keeps its width. */}
                      <div className="pb-4 pl-[88px] lg:hidden">
                        <AddToCartButton part={p} />
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </ul>

            {/* Closing CTA. Carried on the list's own hairline rhythm rather than
                floated below it, so it reads as the row after the last row — and
                stays quieter than the plate's primary RFQ button. */}
            <Reveal delay={300} className="border-b border-border">
              <Link
                href="/search"
                onMouseEnter={() => setCtaHovered(true)}
                onMouseLeave={() => setCtaHovered(false)}
                onFocus={() => setCtaHovered(true)}
                onBlur={() => setCtaHovered(false)}
                className="group flex items-center justify-between gap-4 border-l-2 border-transparent py-5 pr-5 text-label uppercase tracking-label text-ink transition-colors duration-fast ease-out hover:bg-surface lg:pl-4"
              >
                Browse all parts
                <Icon
                  name="arrow"
                  size={16}
                  className="shrink-0 transition-transform duration-fast ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </Link>
            </Reveal>
          </div>

          {/* ---- Plate --------------------------------------------------- */}
          <Reveal
            variant="fade"
            delay={120}
            className="hidden border-l border-border pl-10 lg:col-span-5 lg:block lg:sticky lg:top-24 lg:self-start xl:pl-16"
          >
            <div
              aria-hidden="true"
              className="relative aspect-[4/3] w-full overflow-hidden border border-border bg-surface"
            >
              {layers.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-slow ease-out motion-reduce:transition-none ${
                    i === activeLayer ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
                  }`}
                />
              ))}
            </div>

            <div aria-live="polite" className="mt-6">
              <p className="eyebrow">{active.type}</p>
              <p className="mt-2 font-mono text-h3 font-medium text-ink">{active.partNumber}</p>
              <p className="mt-1 text-body-sm text-muted">{active.manufacturer}</p>
              <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-4 text-body-sm">
                <div className="flex gap-2">
                  <dt className="text-muted">NSN</dt>
                  <dd className="font-mono text-ink">{active.detail.nsn}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-muted">CAGE</dt>
                  <dd className="font-mono text-ink">{active.detail.cage}</dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/part/${encodeURIComponent(active.partNumber)}`}
                className="btn btn-primary"
              >
                RFQ <Icon name="arrow" size={15} />
              </Link>
              <AddToCartButton part={active} size="md" />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
