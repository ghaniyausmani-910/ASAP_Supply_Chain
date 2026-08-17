"use client";

// About → "What we hold ourselves to".
//
// A ruled list of commitments beside one large photograph of the Anaheim floor,
// where the photograph changes as the pointer moves down the list. Composition
// adapted from vooma.com's agents section; the arrows are deliberately gone,
// because these rows don't lead anywhere — the photograph IS the whole response.
//
// ART DIRECTION, NOT CONTENT. The photographs are `alt=""` and the desktop panel
// is aria-hidden: the label and body carry 100% of the claim, so a keyboard or
// screen-reader user loses nothing to a pointer-only affordance. That is the only
// honest way to ship hover-driven imagery — the alternative, four focusable rows
// that navigate nowhere, buys tab stops and gives back nothing.
//
// The active row's hairline fills with ink left-to-right, and the photograph
// wipes in on the same axis over the same duration — one gesture reading in two
// places. The rule is the data-viz bar motif (DESIGN.md §6) doing interaction
// work, and it keeps the lime accent out of this section entirely: lime means
// "submit an RFQ" and nothing else. Inactive rows are never dimmed to signal
// state — muted body copy is already at its AA floor and has nothing to give, so
// the active row gains contrast instead (muted → ink).
//
// Below `lg` there is no hover, so the section becomes four stacked pairs and
// each photograph sits with the claim it illustrates.
//
// WHY <picture> RATHER THAN TWO PLAIN <img> TAGS. The stacked layout and the
// panel need the photograph in two different places in the DOM, so there are two
// elements per frame and only one of them is ever displayed. Hiding the other
// with `display:none` is NOT enough to stop it downloading: an image with no
// layout box has no distance-to-viewport for the lazy-load heuristic to measure,
// and Chrome resolves that by fetching it immediately. Measured on this section
// at 390px wide: all four 1000px panel crops were requested (~410KB a phone can
// never see) while the four visible 640px ones were still deferred — exactly
// backwards. Source selection, unlike lazy-loading, is decided purely by the
// media query, so gating each frame on `media` and pointing the bare <img> at a
// 1x1 GIF means the set that isn't laid out costs nothing.

import { useState } from "react";
import Reveal from "@/components/ui/Reveal";

// Panel width is 1fr of a 0.85fr/1fr split inside container-max, which works out
// to ~48vw at every viewport from 1024 up — so a 1x display takes the 1000px
// crop and only a 2x display pays for the 1400.
const PANEL_MEDIA = "(min-width: 1024px)";
const PANEL_SIZES = "48vw";
const STACK_MEDIA = "(max-width: 1023.98px)";

// Transparent 1x1 GIF. The <img> that no <source> matches falls back to this, so
// the hidden half of each pair resolves to zero bytes over the network.
const BLANK =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export default function ValuePanel({ title, lede, cells, id = "values" }) {
  // Never null: the section has to read correctly before the pointer arrives,
  // and it keeps the last row on pointer-leave rather than snapping back, which
  // reads as the panel having been reset by something the user didn't do.
  //
  // `under` is the frame the wipe uncovers. Without it the entering photograph
  // would wipe across the empty forest field instead of across the photograph it
  // replaces — a dark gap flashing between two frames on every hover.
  const [{ active, under }, setFrame] = useState({ active: 0, under: 0 });

  const show = (i) => setFrame((f) => (i === f.active ? f : { active: i, under: f.active }));

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-x-gutter">
      <div className="flex flex-col">
        <Reveal variant="up">
          <h2 id={id} className="max-w-[20ch] text-balance text-h2 font-medium text-ink">
            {title}
          </h2>
        </Reveal>
        <Reveal variant="up" delay={60}>
          <p className="mt-5 max-w-measure text-pretty text-body-lg text-muted">{lede}</p>
        </Reveal>

        {/* mt-auto is what bottom-aligns the list with the foot of the photo
            panel on wide screens; on narrow ones there is no second column to
            align to, so the fixed top margin does the work. */}
        <ul className="mt-9 border-b border-border lg:mt-auto lg:pt-11">
          {cells.map((cell, i) => (
            <Reveal
              as="li"
              key={cell.label}
              variant="up"
              delay={Math.min(i, 4) * 70}
              className="values-row border-t border-border"
              data-active={i === active ? "" : undefined}
              onMouseEnter={() => show(i)}
            >
              <picture className="mb-6 block lg:hidden">
                <source media={STACK_MEDIA} srcSet={cell.photo.srcSmall} />
                <img
                  src={BLANK}
                  width={640}
                  height={640}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="aspect-[3/2] w-full object-cover"
                />
              </picture>
              <h3 className="text-subhead font-medium text-ink">{cell.label}</h3>
              <p className="values-row-body mt-2.5 text-body-sm text-muted">{cell.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>

      {/* Forest, not cream, behind the stack — the same field PhotoBand sits a
          photograph on. Nothing should ever show it (the wipe always uncovers
          another frame), so it exists for the one case that would otherwise be a
          bright cream flash: the very first frame arriving over an empty panel. */}
      <Reveal
        variant="fade"
        aria-hidden
        className="relative hidden min-h-[520px] overflow-hidden bg-[var(--forest-900)] lg:block"
      >
        {/* display:contents on the <picture> — it is an inline box by default,
            and four of them wrapping absolutely-positioned frames would leave a
            stray line box in the panel. Source selection is DOM-based, so
            removing the box changes nothing about which crop is chosen. */}
        {cells.map((cell, i) => (
          <picture key={cell.label} className="contents">
            <source
              media={PANEL_MEDIA}
              srcSet={`${cell.photo.src} 1000w, ${cell.photo.srcLarge} 1400w`}
              sizes={PANEL_SIZES}
            />
            <img
              src={BLANK}
              width={1000}
              height={1000}
              alt=""
              loading="lazy"
              decoding="async"
              data-state={i === active ? "in" : i === under ? "under" : undefined}
              className="values-photo"
            />
          </picture>
        ))}
      </Reveal>
    </div>
  );
}
