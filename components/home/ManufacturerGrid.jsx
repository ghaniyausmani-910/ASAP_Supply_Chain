import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/ui/Icon";
import ManufacturerLogo from "@/components/manufacturer/ManufacturerLogo";
import { manufacturers } from "@/lib/data/manufacturers";

// Manufacturers band (§6.7) — asymmetric split: a calm left column (headline at
// the top, "View All" CTA at the bottom) beside a column of floating logo cards
// that drift up in a seamless vertical marquee and pass out of the section top
// and bottom. Each card links into a pre-filled RFQ search. The marquee is pure
// CSS (see .marquee-*-y in globals.css): two identical stacks drift up by one
// stack for a seamless loop, pause on hover/focus, and freeze to a natively
// scrollable list under reduced-motion.

// One floating logo card: white, soft shadow, square corners, its own gap below
// (mb) so the stack reads as separate cards and the loop stays seamless. The
// logo is decorative — the visible name is the card's accessible label, so
// alt="" avoids a doubled announcement.
function LogoCard({ m }) {
  return (
    <li className="mb-3">
      <Link
        href={m.href}
        title={`View ${m.name} parts`}
        className="group ml-auto flex h-[120px] w-[560px] max-w-full items-center gap-5 bg-bg px-5 shadow-[0_2px_6px_rgba(7,44,44,0.05),0_10px_28px_rgba(7,44,44,0.06)] transition-[box-shadow,transform] duration-[var(--dur-fast)] ease-[var(--ease-out)] hover:-translate-y-[2px] hover:shadow-[0_6px_14px_rgba(7,44,44,0.08),0_20px_48px_rgba(7,44,44,0.12)] sm:gap-6 sm:px-6"
      >
        {/* Fixed, flush-left logo zone. Each mark is cropped to its real ink
            bounds and sized into one tight band (see MFR_LOGO_BOX in
            lib/data/manufacturers.js) so every wordmark/symbol reads at the same
            size and sits flush-left. */}
        <span className="flex h-[64px] w-[200px] shrink-0 items-center justify-start">
          <ManufacturerLogo m={m} />
        </span>
        {/* Vertical divider between the logo and the content. */}
        <span aria-hidden="true" className="h-[56px] w-px shrink-0 self-center bg-border" />
        {/* Supporting text column: name (demoted from focal element), a muted
            category tag, then the availability line. */}
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-body font-medium text-ink">{m.name}</span>
          <span className="eyebrow truncate">{m.category}</span>
          <span className="truncate text-body-sm text-muted">{m.availability}</span>
        </span>
        {/* Quiet affordance: static muted arrow on touch, sliding accent arrow
            on desktop hover. Name stays ink (bright lime-as-text fails on cream). */}
        <Icon
          name="arrow"
          size={16}
          className="shrink-0 text-muted transition-[transform,opacity,color] duration-[var(--dur-fast)] ease-[var(--ease-out)] lg:-translate-x-2 lg:opacity-0 lg:group-hover:translate-x-0 lg:group-hover:text-accent lg:group-hover:opacity-100"
        />
      </Link>
    </li>
  );
}

// A full stack of every manufacturer. `clone` marks the duplicated copy the
// marquee needs for its seamless loop — inert (no duplicate tab stops or
// screen-reader announcements) and dropped entirely under reduced-motion.
function LogoStack({ clone = false }) {
  return (
    <ul
      className="flex flex-col"
      aria-hidden={clone || undefined}
      inert={clone || undefined}
      data-marquee-clone={clone || undefined}
    >
      {manufacturers.map((m) => (
        <LogoCard key={m.file} m={m} />
      ))}
    </ul>
  );
}

export default function ManufacturerGrid() {
  return (
    <section className="overflow-hidden border-b border-border bg-surface py-section lg:h-[600px] lg:py-0" aria-labelledby="mfrs">
      <div className="container-max grid grid-cols-1 gap-10 lg:h-full lg:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] lg:grid-rows-[minmax(0,1fr)] lg:items-stretch lg:gap-16">
        {/* Left: headline + CTA cluster, vertically centered against the
            scrolling column beside it. */}
        <Reveal className="lg:flex lg:min-h-0 lg:flex-col lg:justify-center">
          <div>
            <p className="eyebrow">Manufacturers</p>
            <h2 id="mfrs" className="mt-3 text-balance text-h1 font-medium text-ink">
              A trending cross-section of 5,100+ sources.
            </h2>
            <p className="mt-4 max-w-measure text-body text-muted">
              New, obsolete, and aftermarket parts from the manufacturers
              procurement teams ask for most — airframers, avionics OEMs, connector,
              semiconductor, and hardware specialists, sourced across a vetted global
              network so a discontinued line isn&rsquo;t a dead end.
            </p>
            <p className="mt-4 max-w-measure text-body text-muted">
              Every part is U.S.-fulfilled, export-compliant, and quoted in 15 minutes
              with full traceability — including numbers marked unavailable elsewhere.
            </p>
          </div>
          <Link href="/aviation/manufacturer" className="btn btn-ghost mt-8 self-start">
            View All Manufacturers <Icon name="arrow" size={16} />
          </Link>
        </Reveal>

        {/* Right: the scrolling cards fill the full section height and hard-clip
            at its top and bottom — cards simply pass out of the section, no fade.
            px-2 gives the card side-shadows room inside the clip. */}
        <Reveal delay={120} variant="fade" className="min-w-0 lg:min-h-0">
          <div className="marquee-viewport-y hidden px-2 lg:block lg:h-full lg:pr-[calc(160px_-_var(--gutter))]">
            <div className="marquee-track-y">
              <LogoStack />
              <LogoStack clone />
            </div>
          </div>

          {/* Mobile / tablet: the same cards, static and in-flow — no auto-motion
              on a tall touch surface. */}
          <div className="px-2 lg:hidden">
            <LogoStack />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
