import Reveal from "@/components/ui/Reveal";
import { statsSection } from "@/lib/data/site";

// Outcomes band (§6.3) — a centered claim over a slow, continuous marquee of
// scale metrics. Layout mechanics adapted from the Qount stats row; every
// token, color, and figure is ours: sharp corners, hairline-bordered cards,
// deep forest green owns the number. This band is light, so the figure uses
// --forest-900 — 14.2:1 on the sand cards (AAA). The set is duplicated so the -50% loop is seamless;
// per-card right margin (not flex gap) keeps the seam spacing exact.
export default function StatsBanner() {
  const { heading, items } = statsSection;
  const track = [...items, ...items];

  return (
    <section className="bg-bg" aria-label="ASAP by the numbers">
      <div className="py-20">
        {/* Centered claim */}
        <Reveal variant="up" className="container-max mx-auto max-w-measure text-center">
          <h2 className="text-h2 font-medium text-ink">{heading}</h2>
        </Reveal>

        {/* Continuous marquee — slow, seamless left drift; edges soft-faded,
            hover pauses, reduced-motion freezes to a static row. */}
        <div className="marquee-viewport mt-[60px] overflow-hidden">
          <ul className="marquee-track flex w-max">
            {track.map((s, i) => (
              <li
                key={i}
                aria-hidden={i >= items.length || undefined}
                className="mr-[14px] flex min-h-[13.5rem] w-[clamp(17rem,25vw,22rem)] shrink-0 flex-col justify-between border border-border bg-surface p-7"
              >
                <p className="text-h1 font-medium leading-none tracking-heading text-forest-900">
                  {s.value}
                  {s.unit && (
                    <span className="ml-1.5 text-h3 font-medium">{s.unit}</span>
                  )}
                </p>
                <p className="mt-8 text-body text-muted">{s.label}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
