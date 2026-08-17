import Reveal from "@/components/ui/Reveal";

// Inner-page hero — the asymmetric split (DESIGN.md §5.1 "left-aligned, not
// centered" + §5.2 move 2). A display headline holds the left column alone; the
// lede and the actions sit in a narrower right column that starts on the same
// baseline. The imbalance is the point: a 50/50 split with centred text is the
// generic marketing hero this system exists to avoid.
//
// Composition adapted from holocene.eu/raw-material-inventory; every token,
// weight, and colour is ours.
//
// Both columns ship visible — <Reveal> only enhances the entrance when JS runs
// and motion is allowed, so crawlers and restricted networks see the headline.

export default function SplitHero({
  eyebrow,
  title,
  lede,
  actions,
  // A short definition list under the actions — SLA, hours, location. Kept as
  // real key/value pairs rather than decorative chips.
  meta,
  tone = "cream",
  as: Heading = "h1",
}) {
  const isDark = tone === "forest";
  return (
    <section data-theme={isDark ? "dark" : undefined} className="bg-bg py-section">
      <div className="container-max">
        <div className="grid gap-x-[var(--gutter)] gap-y-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-y-0">
          {/* LEFT — the headline carries the column by itself. */}
          <div>
            {eyebrow ? (
              <Reveal variant="up">
                <p className="eyebrow">{eyebrow}</p>
              </Reveal>
            ) : null}
            {/* --fs-h1, not --fs-display. The display step (4.75rem) is the
                site's loudest voice and belongs to the HOME hero alone; an
                inner page is a page title one rung below it. At 76px in this
                ~640px column the headline was getting ~13 characters a line
                and stacking to four — past the measure where a display line
                still reads as a line rather than a wall. 52px lands it at
                ~24ch and three lines, and keeps a 1.44 ratio over the h2
                section headings below. */}
            <Reveal variant="up" delay={eyebrow ? 60 : 0}>
              <Heading className={`${eyebrow ? "mt-5" : ""} text-balance text-h1 font-medium text-ink`}>
                {title}
              </Heading>
            </Reveal>
          </div>

          {/* RIGHT — lede + actions, top-aligned with the headline on desktop
              and pushed down slightly so the two columns don't read as a table
              row. Below lg it simply stacks underneath. */}
          <div className="lg:pt-3">
            {lede ? (
              <Reveal variant="up" delay={120}>
                <div className="max-w-measure text-pretty text-body-lg text-muted [&>p+p]:mt-4">
                  {lede}
                </div>
              </Reveal>
            ) : null}

            {actions ? (
              <Reveal variant="up" delay={200} className="mt-8 flex flex-wrap items-center gap-3">
                {actions}
              </Reveal>
            ) : null}
          </div>
        </div>

        {/* FULL WIDTH — the spec strip closes the hero across both columns.
            It used to sit inside the right column, which made that column far
            taller than the headline beside it and left a void under the title.
            Run across the whole container it balances the band instead, and
            reads as the same hairline-cell language as the sections below. */}
        {meta?.length ? (
          <Reveal variant="up" delay={260}>
            <dl className="mt-14 grid gap-px border-t border-border bg-border sm:grid-cols-3 lg:mt-16">
              {meta.map((m) => (
                // No left padding on the first cell so the row's type aligns
                // with the headline above it; the rest clear the hairline that
                // now sits to their left.
                <div key={m.label} className="bg-bg pr-4 pt-5 sm:[&:not(:first-child)]:pl-6">
                  <dt className="text-micro uppercase tracking-label text-muted">{m.label}</dt>
                  <dd className="mt-2 text-subhead font-medium text-ink">{m.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
