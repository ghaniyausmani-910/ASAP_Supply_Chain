import Icon from "@/components/ui/Icon";

// Three-way comparison table — the composition borrowed from
// holocene.eu/raw-material-inventory, rebuilt on our own grammar.
//
// It is a REAL <table> with a row-header column, not a grid of divs: the
// content is genuinely tabular (dimension × supplier type), buyers compare
// across the row, and screen readers need the row/column association. This is
// also the site's established pattern — catalog and NSN directories are real
// tables too (DESIGN.md §5.4).
//
// Emphasis on our own column is carried by a lifted surface + a check glyph,
// not by a coloured stripe or the lime accent: colour is never the only signal
// (DESIGN.md §8), and the accent belongs to the RFQ.
//
// Wide content scrolls inside its own container rather than pushing the page
// sideways — the table keeps a readable minimum width and the band never
// overflows the viewport.

export default function ComparisonTable({
  caption,
  columns,
  rows,
  highlightIndex = columns.length - 1,
  // The highlight has to contrast with the BAND it sits on, so the caller
  // picks: `bg-surface` lifts the column on a cream band, `bg-bg` lifts it on
  // a sand one. Defaulting blind would make the emphasis vanish half the time.
  highlightClassName = "bg-surface",
}) {
  return (
    <>
      {/* The table keeps a readable minimum width and scrolls inside its own
          container, so it never pushes the page sideways — but a table cut off
          at the viewport edge gives no sign it can be scrolled. Say so, and
          only where it's true. */}
      <p className="mb-4 flex items-center gap-2 text-body-sm text-muted lg:hidden">
        <span aria-hidden>→</span>
        Scroll the table sideways to compare all three.
      </p>
      <div
        className="-mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)]"
        // Keyboard users need to be able to scroll it too, which means it has
        // to be focusable and announced as a scrollable region.
        tabIndex={0}
        role="region"
        aria-label={caption}
      >
        <table className="w-full min-w-[46rem] border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {/* Empty corner cell — the row headers below label the dimension. */}
              <th scope="col" className="w-[19%] border-b border-border-strong pb-4 pr-6 align-bottom">
                <span className="eyebrow">Dimension</span>
              </th>
              {columns.map((c, i) => (
                <th
                  key={c.label}
                  scope="col"
                  className={`border-b border-border-strong px-5 pb-4 align-bottom sm:px-6 ${
                    i === highlightIndex ? highlightClassName : ""
                  }`}
                >
                  <span className="block text-subhead font-medium text-ink">{c.label}</span>
                  {c.note ? (
                    <span className="mt-1 block text-body-sm font-normal text-muted">{c.note}</span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.dimension}>
                <th
                  scope="row"
                  className="border-b border-border py-5 pr-6 align-top text-body font-medium text-ink"
                >
                  {r.dimension}
                </th>
                {r.cells.map((cell, i) => (
                  <td
                    key={`${r.dimension}-${i}`}
                    className={`border-b border-border px-5 py-5 align-top text-body-sm text-muted sm:px-6 ${
                      i === highlightIndex ? `${highlightClassName} text-ink` : ""
                    }`}
                  >
                    {i === highlightIndex ? (
                      <span className="flex gap-2.5">
                        <Icon name="check" size={17} className="mt-0.5 shrink-0 text-ink" />
                        <span>{cell}</span>
                      </span>
                    ) : (
                      cell
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
