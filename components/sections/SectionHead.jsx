import Reveal from "@/components/ui/Reveal";

// Asymmetric section header (DESIGN.md §5.2 move 2) — a narrow label column
// beside a wide content column, rather than a centred heading stack.
//
// The `label` is the structural device that replaces a stamped-on eyebrow: it
// sits in its own column doing navigational work, so it isn't a kicker repeated
// above every heading. Sections that don't need one simply omit it and let the
// h2 start the column.

export default function SectionHead({ label, title, children, id, className = "" }) {
  return (
    // Without a label there is no left column to fill, and holding the grid
    // open would indent the heading past an empty third of the page — which
    // reads as a mistake, not as composition.
    <div
      className={`grid gap-x-[var(--gutter)] gap-y-5 ${
        label ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]" : ""
      } ${className}`}
    >
      {label ? (
        <div>
          <Reveal variant="up">
            <p className="eyebrow lg:sticky lg:top-[160px]">{label}</p>
          </Reveal>
        </div>
      ) : null}
      <div>
        <Reveal variant="up" delay={60}>
          {/* One rung under the page title (--fs-h1). Same ramp everywhere on
              these pages, so no section heading ever competes with the hero. */}
          <h2 id={id} className="max-w-[24ch] text-balance text-h2 font-medium text-ink">
            {title}
          </h2>
        </Reveal>
        {children ? (
          <Reveal variant="up" delay={140}>
            <div className="mt-5 max-w-measure text-pretty text-body-lg text-muted [&>p+p]:mt-4">
              {children}
            </div>
          </Reveal>
        ) : null}
      </div>
    </div>
  );
}
