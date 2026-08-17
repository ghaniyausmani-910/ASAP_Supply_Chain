import Reveal from "@/components/ui/Reveal";

// The signature grid (DESIGN.md §5.2 move 1): cells divided by a single 1px
// rule, drawn by putting a 1px gap on a grid whose background IS the border
// colour. This is the system's answer to the card grid — same information
// density, none of the gap-and-shadow boxes, and it holds the zero-radius
// identity because there are no corners to round.
//
// Cells inherit their own band's theme, so the same component reads correctly
// on cream, sand, and forest without a variant.

export default function HairlineCells({
  items,
  // Cells are as wide as the content needs; auto-fit means no breakpoints.
  min = "260px",
  // `numbered` is used only where the list is a genuine ordered sequence (an
  // inspection flow), never as decorative section scaffolding.
  numbered = false,
  className = "",
}) {
  return (
    <ul
      // .hairline-cells, not the bg-border trick: auto-fit means the last row
      // is often partial, and empty tracks would paint as grey blocks.
      className={`hairline-cells ${className}`}
      style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}, 1fr))` }}
    >
      {items.map((item, i) => (
        <Reveal
          as="li"
          key={item.label}
          variant="up"
          delay={Math.min(i, 4) * 70}
          className="flex flex-col bg-bg p-6 sm:p-7"
        >
          {numbered ? (
            <span className="font-mono text-body-sm text-muted" aria-hidden>
              {String(i + 1).padStart(2, "0")}
            </span>
          ) : null}
          <h3 className={`text-subhead font-medium text-ink ${numbered ? "mt-4" : ""}`}>
            {numbered ? <span className="sr-only">{`Step ${i + 1}: `}</span> : null}
            {item.label}
          </h3>
          <p className="mt-2.5 text-body-sm text-muted">{item.body}</p>
        </Reveal>
      ))}
    </ul>
  );
}
