// Full-bleed section band — the page's unit of rhythm (DESIGN.md §5.1).
//
// The whole inner-page system is bands, not cards: an edge-to-edge colour field
// with a centred content column inside it. Alternating the tone (cream → sand →
// forest → cream) is what gives a long page cadence, so sections never need to
// be boxed to read as separate.
//
// `tone="forest"` sets data-theme="dark", which flips every semantic token at
// once — ink, muted, border, and the accent (forest+cream on light becomes
// solid lime on dark). Nothing inside a band needs a per-theme variant.
//
// Rule inherited from §5.3: a forest band must never be the LAST section on a
// page. The footer is already a forest band making the conversion ask, and two
// stacked dark bands read as one undifferentiated slab.

const TONES = {
  cream: { className: "bg-bg", theme: undefined },
  sand: { className: "bg-surface", theme: undefined },
  forest: { className: "bg-bg", theme: "dark" },
};

const CONTAINERS = {
  max: "container-max",
  text: "container-text",
  wide: "container-wide",
};

export default function Band({
  tone = "cream",
  container = "max",
  as: Tag = "section",
  // `divide` draws the hairline that separates two same-tone bands, so the
  // rhythm survives when the composition needs two cream sections in a row.
  divide = false,
  // Bands default to the full section rhythm; `tight` halves the top so a band
  // that continues the thought above it doesn't read as a new chapter.
  tight = false,
  className = "",
  innerClassName = "",
  children,
  ...rest
}) {
  const t = TONES[tone] || TONES.cream;
  return (
    <Tag
      data-theme={t.theme}
      className={[
        t.className,
        tight ? "pb-section pt-[calc(var(--section-py)*0.55)]" : "py-section",
        divide && "border-t border-border",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...rest}
    >
      <div className={[CONTAINERS[container] || CONTAINERS.max, innerClassName].filter(Boolean).join(" ")}>
        {children}
      </div>
    </Tag>
  );
}
