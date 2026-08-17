"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";

// Leadership row for About ASAP.
//
// PLACEHOLDER CONTENT: the names, titles, and bios in `lib/data/pages.js`
// (`leadership`) are stand-ins to be replaced with the real team. Each entry
// also accepts a `photo` path; until one is supplied the card renders an
// initials monogram rather than borrowing an unrelated employee photograph,
// because attaching a stand-in name to a real, identifiable person would
// misrepresent them. Drop a headshot into /public/images/company/ and set
// `photo: "/images/company/<file>.jpg"` — the card switches automatically.
//
// Structure is the hairline-cell move (DESIGN.md §5.2), so this stays a row of
// divided cells rather than a floating card grid. The row is a scroll track
// rather than a wrapping grid: four cells fill the container, and any people
// beyond that scroll horizontally behind the arrows (same control as the home
// Categories carousel). The arrows are always on the page so the row announces
// itself as scrollable; with a roster that fits, both ends read as disabled.

function Monogram({ name }) {
  // Letters only, so the bracketed placeholder name ("[ Full Name ]") still
  // yields a sensible monogram instead of punctuation.
  const initials =
    (name.match(/\p{L}+/gu) || [])
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "—";
  return (
    <div
      aria-hidden
      // Capped on mobile: at full width a 4:5 portrait frame is ~280px tall,
      // and four stacked make the section a corridor of empty boxes.
      className="flex aspect-[4/5] w-full max-w-[200px] items-center justify-center bg-surface sm:max-w-none"
    >
      <span className="font-mono text-h1 font-medium tracking-heading text-muted">{initials}</span>
    </div>
  );
}

function NavButton({ label, onClick, disabled, flip = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-[44px] w-[44px] items-center justify-center border border-border-control text-ink transition-colors hover:bg-ink hover:text-bg disabled:pointer-events-none disabled:opacity-35"
    >
      <Icon name="arrow" size={18} className={flip ? "rotate-180" : undefined} />
    </button>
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
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, [sync, people.length]);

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
          because the track is a flex row that must not wrap. */}
      <ul
        ref={track}
        className="mt-9 flex snap-x snap-mandatory gap-[var(--grid-hairline)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {people.map((p, i) => (
          <Reveal
            as="li"
            // Keyed on title, not name: the placeholder names are identical
            // until real ones are supplied.
            key={p.title}
            variant="up"
            delay={Math.min(i, 4) * 70}
            className="w-[78%] shrink-0 snap-start bg-bg p-5 shadow-[0_0_0_var(--border-hairline)_var(--color-border)] sm:w-[calc((100%_-_var(--grid-hairline))/2)] sm:p-6 lg:w-[calc((100%_-_3_*_var(--grid-hairline))/4)]"
          >
            {p.photo ? (
              <img
                src={p.photo}
                alt={`${p.name}, ${p.title}`}
                width={480}
                height={600}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full max-w-[200px] object-cover sm:max-w-none"
              />
            ) : (
              <Monogram name={p.name} />
            )}
            <h3 className="mt-5 text-subhead font-medium text-ink">{p.name}</h3>
            <p className="mt-1 text-body-sm text-muted">{p.title}</p>
            {p.bio ? <p className="mt-3.5 text-body-sm text-muted">{p.bio}</p> : null}
          </Reveal>
        ))}
      </ul>
    </>
  );
}
