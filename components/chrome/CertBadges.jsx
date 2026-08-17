import Reveal from "@/components/ui/Reveal";
import { certLogos } from "@/lib/data/site";

// "Accredited, certified, and audited" band (§2). Layout mechanics adapted from
// the Qount integrations row — centered claim over a slow, continuous marquee of
// logo cards — but every token is ours: sharp corners, hairline-bordered cream
// cards on a sand band. The card set is duplicated so the -50% translate loop is
// seamless; per-card right margin (not flex gap) keeps the seam spacing exact.
// Hover/focus pauses; reduced-motion freezes the drift and turns the row into a
// natively scrollable strip (see globals.css).

// One logo card: cream surface, hairline border, square corners, soft lift on
// hover. The mark is object-contained inside a fixed optical box, with a per-logo
// height cap (c.h) so round seals and wide wordmarks read at a comparable size.
function LogoCard({ c, clone = false }) {
  return (
    <li
      aria-hidden={clone || undefined}
      className="mr-[14px] flex h-[12rem] w-[clamp(12.5rem,16vw,15rem)] shrink-0 flex-col items-center justify-center gap-4 border border-border bg-bg px-5 shadow-[0_1px_2px_rgba(7,44,44,0.04),0_8px_24px_rgba(7,44,44,0.06)] transition-[transform,box-shadow] duration-fast ease-out hover:-translate-y-[3px] hover:shadow-[0_4px_10px_rgba(7,44,44,0.08),0_18px_44px_rgba(7,44,44,0.12)]"
    >
      {/* Fixed-height logo box so the per-logo cap (c.h) sets the optical size
          consistently; alt is empty because the visible name carries the label.

          The <img> is deliberately NOT loading="lazy": this band is a
          transform-animated marquee, and Chrome scores native lazy-loading off
          the pre-transform layout box. The track is far taller than its
          overflow-hidden viewport, so every card past the first screenful is
          judged out-of-view and never loads — and the transform that carries it
          into sight does not re-trigger the check, so the badges stayed blank
          for the whole loop. fetchPriority="low" keeps them from competing with
          the hero for bandwidth. */}
      <div className="flex h-[6.25rem] items-center justify-center">
        <img
          src={`/images/certifications/${c.file}`}
          alt=""
          width={170}
          height={100}
          fetchPriority="low"
          decoding="async"
          style={{ maxHeight: c.h }}
          className="max-h-full w-auto max-w-full object-contain"
        />
      </div>
      <span className="max-w-full text-balance text-center text-body-sm font-medium leading-tight text-ink">
        {c.name}
      </span>
    </li>
  );
}

export default function CertBadges() {
  // Two identical passes concatenated: the second is the seamless-loop clone,
  // inert to assistive tech so nothing announces twice.
  const track = [
    ...certLogos.map((c) => ({ c, clone: false })),
    ...certLogos.map((c) => ({ c, clone: true })),
  ];

  return (
    <section aria-labelledby="certs-title" className="overflow-hidden border-y border-border bg-surface">
      <div className="pt-[80px] pb-[60px]">
        {/* Centered claim — eyebrow + headline. Ships visible; Reveal only
            enhances the entrance when JS + motion are on. Full container width
            (no narrow cap) so the headline can sit on one line on desktop. */}
        <Reveal variant="up" className="container-max mx-auto text-center">
          {/* mx-auto: the base `p { max-width: measure }` rule constrains this
              block, so without auto margins it left-aligns and its centered text
              drifts off the section center. */}
          <p className="eyebrow mx-auto w-fit">Quality &amp; Compliance</p>
          {/* Sized to sit on one line across desktops (max 3rem vs the 3.25rem
              h1) now that the width cap is gone; wraps gracefully on tablet /
              mobile via text-balance, and never forces an overflow. */}
          <h2
            id="certs-title"
            className="mt-4 text-balance font-medium text-ink text-[clamp(2rem,1.3rem+2.4vw,3rem)] leading-[1.1] tracking-heading"
          >
            Accredited, certified, and audited
          </h2>
        </Reveal>

        {/* Continuous marquee — slow, seamless left drift; edges soft-faded,
            hover/focus pauses, reduced-motion freezes to a scrollable strip. */}
        <Reveal
          variant="fade"
          delay={120}
          className="marquee-viewport mt-14 overflow-hidden [--marquee-duration:90s]"
        >
          <ul className="marquee-track flex w-max">
            {track.map(({ c, clone }, i) => (
              <LogoCard key={`${c.file}-${i}`} c={c} clone={clone} />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
