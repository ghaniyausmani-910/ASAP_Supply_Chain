import Reveal from "@/components/ui/Reveal";

// Hairline-separated figure row (DESIGN.md §5.4 "dark product band").
//
// Deliberately NOT the hero-metric template: there is no single giant decorative
// number with satellite stats, no gradient. Every figure is a real, defensible
// claim from PRODUCT.md carrying its own sentence, and they share equal weight
// across the row — the row is a statement of scale, not a scoreboard.

export default function StatRow({ items, className = "" }) {
  return (
    <ul
      className={`hairline-cells ${className}`}
      style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}
    >
      {items.map((s, i) => (
        <Reveal
          as="li"
          key={s.label}
          variant="up"
          delay={Math.min(i, 4) * 70}
          className="bg-bg p-6 sm:p-7"
        >
          <p className="flex items-baseline gap-1.5">
            {/* The grotesque, not the mono. DESIGN.md scopes --font-mono to
                part numbers, NSNs, and CAGE codes — identifiers that need to
                align in a column. A headline figure is neither, and in a true
                monospace the decimal point takes a full em, which strands
                "99.6" as "99 . 6" at display size. */}
            <span className="text-h1 font-medium leading-none tracking-heading text-ink">
              {s.value}
            </span>
            {/* Hierarchy here comes from size and weight, not colour: the accent
                is the RFQ signal (DESIGN.md §3) and dilutes if it decorates. */}
            {s.unit ? (
              <span className="text-subhead font-medium text-ink">{s.unit}</span>
            ) : null}
          </p>
          <p className="mt-3.5 text-body-sm text-muted">{s.label}</p>
        </Reveal>
      ))}
    </ul>
  );
}
