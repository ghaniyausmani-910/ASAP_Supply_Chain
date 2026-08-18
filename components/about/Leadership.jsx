"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";

// Leadership row for About ASAP.
//
// The section answers one question — WHO IS ACCOUNTABLE — so each cell is built
// as a record rather than a bio card: role first (the stable fact), then the
// name, then the remit, then the list of things that stop with this person. The
// role leads because it is what a buyer verifying a supplier is actually
// checking, and because it stays true while the roster is still being filled in.
//
// The headshot is a SQUARE at the head of the record, with the whole record —
// role, name, remit, remit list — set beside it in one column.
//
// The frame is always drawn. Until a `photo` is set on an entry (see
// lib/data/pages.js) it is a plain surface square: the photography is coming, so
// the layout holds its place rather than reflowing around it later, and the row
// stays aligned whether one person is photographed or all of them.
// It carries no initials and no icon — an empty square reads as a photo pending;
// a monogram set inside it reads as a decision, which is what made the earlier
// "FN" version look wrong.
//
// Structure is still the hairline-cell move (DESIGN.md §5.2) laid out as a
// scroll track, not a wrapping grid: the roster fills the row two-up, and
// anyone beyond that scrolls behind the arrows (same control as the home
// Categories carousel). The arrows stay on the page even when both ends are
// disabled, so the row announces that it holds more than what is in view.
//
// Motion: one accent hairline per cell, drawn left-to-right as the cell arrives
// — the same gesture as the filled rule under an active values row (§6), and
// the only place lime appears in this band. It decorates an already-visible
// cell; nothing here is gated on it.

function NavButton({ label, onClick, disabled, flip = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="group flex h-[44px] w-[44px] items-center justify-center border border-border-control text-ink transition-colors hover:bg-ink hover:text-bg disabled:pointer-events-none disabled:opacity-35"
    >
      {/* The nudge is composed with the flip, so `translate-x` moves each arrow
          along its own direction of travel without a second class. */}
      <Icon
        name="arrow"
        size={18}
        className={`motion-safe:transition-transform motion-safe:duration-fast motion-safe:ease-out motion-safe:group-hover:translate-x-[3px] ${
          flip ? "rotate-180" : ""
        }`}
      />
    </button>
  );
}

// A headshot that can fail. Data-driven image paths break in exactly one way —
// the file is renamed or was never deployed — and a broken-image glyph beside a
// person's name is worse than no portrait at all, so a failed load leaves the
// slot empty and the record simply reads without it.
//
// `onError` alone is not enough on a server-rendered page: the browser starts
// (and fails) the request from the HTML, long before React hydrates and attaches
// the handler, so the event is missed and the broken glyph stays. The mount
// check below catches exactly that case — a finished load with no intrinsic
// width is a load that failed.
function Portrait({ photo, name, title }) {
  const img = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = img.current;
    if (el?.complete && el.naturalWidth === 0) setFailed(true);
  }, [photo]);

  if (!photo || failed) return null;
  return (
    <img
      ref={img}
      src={photo}
      alt={`${name}, ${title}`}
      width={400}
      height={400}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      // Taken out of flow inside the square frame. Left in flow, the image's own
      // proportions become the frame's automatic minimum size (a flex item's
      // `min-height: auto` beats `aspect-ratio`), so a portrait-shaped source
      // rendered as a 160×240 "square" while a landscape one rendered 160×160.
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

export default function Leadership({ title, lede, people }) {
  const track = useRef(null);
  const [nav, setNav] = useState({ prev: false, next: false });

  const sync = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    // 1px slack: sub-pixel track widths otherwise leave `next` enabled forever.
    setNav({ prev: el.scrollLeft > 1, next: el.scrollLeft < max - 1 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    sync();
    // Whether there is anything to scroll depends on the container width, not
    // just the entry count, so a resize has to re-run the check — a viewport
    // that fits every card must disable both ends again.
    //
    // Three sources, because a stale answer here means the arrows lie about
    // what is scrollable: the observer for container-size changes, `resize` as
    // the fallback for renderers that defer observer callbacks (a hidden tab
    // never gets a frame), and the font load because FK Grotesk arriving late
    // re-flows every cell and can turn an overflowing track into a fitting one.
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    document.fonts?.ready.then(sync).catch(() => {});
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [sync, people?.length]);

  // Advance a full page — as many cards as are currently visible — so the whole
  // row turns over rather than nudging by one and leaving a half-read card.
  const scroll = (dir) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap) || 0;
    const step = card.offsetWidth + gap;
    const perPage = Math.max(1, Math.round(el.clientWidth / step));
    el.scrollBy({ left: dir * step * perPage, behavior: "smooth" });
  };

  // An empty roster renders nothing rather than a heading over a blank row.
  if (!people?.length) return null;

  // Cell width does NOT change with the roster size. A lone entry keeps the
  // two-up width rather than stretching across the row: a record stretched to
  // 1300px reads as a layout accident, and beside the arrows a single cell in a
  // track reads correctly as one of however many there are.
  const overflows = nav.prev || nav.next;

  return (
    <>
      <div className="flex items-end justify-between gap-6">
        <div className="max-w-measure">
          <Reveal variant="up">
            <h2 id="leadership" className="text-balance text-h2 font-medium text-ink">
              {title}
            </h2>
          </Reveal>
          <Reveal variant="up" delay={80}>
            <p className="mt-5 text-pretty text-body-lg text-muted">{lede}</p>
          </Reveal>
        </div>
        {/* Always present so the row reads as scrollable before anyone drags
            it; both ends simply sit disabled while the roster fits. Hidden
            below sm — the track is a one-card swipe there, and thumbs beat
            44px buttons on a phone. */}
        <div className="hidden shrink-0 gap-2 sm:flex">
          <NavButton
            label="Previous team members"
            onClick={() => scroll(-1)}
            disabled={!nav.prev}
            flip
          />
          <NavButton label="More team members" onClick={() => scroll(1)} disabled={!nav.next} />
        </div>
      </div>

      {/* Hairline cells, laid out as a scroll track. The 1px gap plus the ring
          on each cell is what `hairline-cells` does for a grid; reproduced here
          because the track is a flex row that must not wrap.
          `overflow-x: auto` computes overflow-y to auto as well, so the ring —
          a box-shadow spreading 1px OUTSIDE each cell — was being clipped along
          the top and bottom edges of the track, and with it the accent rule.
          A hairline of vertical padding gives both somewhere to land inside the
          scrollport; it is the width of the rule itself, so the row's rhythm is
          unchanged.
          The track only becomes a tab stop once it actually overflows — a
          focusable region that cannot scroll is a dead stop in the tab order,
          and while it can scroll, arrow keys have to reach it. */}
      <ul
        ref={track}
        tabIndex={overflows ? 0 : undefined}
        aria-label={overflows ? "Leadership team, scrollable" : undefined}
        className="mt-9 flex snap-x snap-mandatory gap-[var(--grid-hairline)] overflow-x-auto py-[var(--border-hairline)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {people.map((p, i) => (
          <Reveal
            as="li"
            // Keyed on title, not name: the placeholder names are identical
            // until real ones are supplied.
            key={p.title}
            variant="up"
            delay={Math.min(i, 4) * 90}
            className="leader-cell flex w-[86%] shrink-0 snap-start flex-col bg-bg shadow-[0_0_0_var(--border-hairline)_var(--color-border)] sm:w-[calc((100%_-_var(--grid-hairline))/2)]"
          >
            {/* Square beside the record. Side by side only from `lg`: two-up
                cells are ~370px wide at tablet, and a 120px square there would
                leave the copy at 160px — five-word lines. Below that the square
                sits above the copy at a fixed 160px rather than stretching to
                the cell, which would turn the top of every cell into a slab. */}
            <div className="flex flex-1 flex-col gap-5 p-6 lg:flex-row lg:gap-6 lg:p-7 2xl:gap-7">
              {/* The frame is always drawn, on every cell, whether or not a
                  headshot exists yet: the surface fill is the placeholder (and
                  the backdrop a lazily-decoded photo lands on), so no branch is
                  needed and the copy column sits on the same left edge across the
                  whole row from the first day to the fully-photographed one.
                  Nothing is labelled inside it — an empty square reads as a photo
                  pending, while initials set in it read as a design decision. */}
              <div className="relative aspect-square w-[160px] shrink-0 overflow-hidden bg-surface lg:w-[150px] xl:w-[180px] 2xl:w-[200px]">
                <Portrait photo={p.photo} name={p.name} title={p.title} />
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                {/* Role above name: `title` is the fact being verified, and it
                    is the line that survives a roster change. On the forest band
                    `ink-soft` collapses onto `muted` (tokens.css), so the cell
                    has exactly two text colours to work with — cream for the
                    substance, sage for the labels around it.
                    `leading` is explicit because the label size ships at
                    line-height 1 for single-line eyebrows, and a job title long
                    enough to wrap ("Executive Vice President, Supplier Quality,
                    Conformance & Counterfeit-Avoidance Programs") puts two lines
                    of caps hard against each other. */}
                <p className="text-label font-medium uppercase leading-[1.45] text-muted">
                  {p.title}
                </p>
                {/* `break-words` + hyphens: a long legal name, a hyphenated
                    double-barrel, or a transliteration must wrap inside the
                    column rather than push the track wider. */}
                <h3 className="mt-3 hyphens-auto text-pretty break-words text-h3 font-medium text-ink">
                  {p.name}
                </h3>

                {p.bio ? (
                  <p className="mt-5 border-t border-border pt-5 text-pretty text-body text-muted">
                    {p.bio}
                  </p>
                ) : null}

                {/* The remit list, pinned to the foot of the column so both
                    cells close on the same line whatever the bio lengths are.
                    Omitted entirely when an entry has no `owns` — an empty
                    labelled block would read as data we failed to load. */}
                {p.owns?.length ? (
                  <div className="mt-auto pt-7">
                    <p className="text-micro font-medium uppercase text-muted">Accountable for</p>
                    <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                      {p.owns.map((item) => (
                        <li
                          key={item}
                          className="text-body-sm text-ink before:mr-2 before:inline-block before:h-1.5 before:w-1.5 before:align-middle before:bg-muted before:content-['']"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </Reveal>
        ))}
      </ul>
    </>
  );
}
