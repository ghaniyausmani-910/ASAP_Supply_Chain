"use client";

// Browse-depth section (§6.9) — three columns of SEO links, paired with a
// composed visual each.
//
// DEFAULT (SSR / reduced-motion / below 1024px): three plain stacked pairs —
// composition, heading, its eight links, CTA — entering with the house Reveal.
// This is what ships in the HTML and what crawlers read, so all 24 links stay
// in document order no matter what the client does.
//
// ENHANCED (motion allowed, >=1024px wide, tall enough): the section PINS and
// becomes a two-column stage. The left frame is a FILMSTRIP — three cells butted
// edge to edge on a belt that travels exactly one cell per pair. The right card
// holds one column's list, and REPOPULATES row by row when the belt crosses the
// midpoint of its travel.
//
// The rhythm is dwell → travel → dwell: each pair sits perfectly still for the
// first 55% of its scroll, then the belt moves over the last 45%, smoothstepped
// so it eases out of stillness instead of snapping into linear motion. Scroll is
// reversible throughout; nothing snaps and nothing is time-driven except the row
// stagger.
//
// The belt does not track scroll position directly — it FOLLOWS it, through a
// critically-damped exponential follower (see TAU). Direct tracking made the
// section read as jerky on a wheel: the belt covers a whole cell over less than
// half a pair's scroll, so it moves ~2x faster than the page, and each discrete
// wheel tick arrived as a visible jump. The follower turns that same stepped
// input into a glide and gives the belt a short, natural settle when scrolling
// stops. It runs a self-terminating rAF loop — one layout read and one transform
// write per frame while in motion, then nothing until the next scroll.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import { linkColumns } from "@/lib/data/home";
// The slug leaf, NOT lib/data/manufacturers — this is a client component, and
// the registry module would drag catalogs + taxonomy into the homepage bundle
// just to build twelve hrefs.
import { manufacturerHref } from "@/lib/data/mfr-slug";
// Same reasoning: lib/data/part-types is the small, client-safe half of the
// part-type dataset — the rows for those listings live in lib/data/catalogs.
import { partTypeHref } from "@/lib/data/part-types";

// useLayoutEffect on the client, a no-op-safe useEffect during SSR.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// We only ever enhance well above the lg breakpoint, so the sticky offset is
// the desktop header height — no matchMedia needed. Mirrors --wa-site-header
// in ValueProps.
const HEADER_H = 116;

// Below either gate the two-column stage has nowhere to live, and the plain
// stack is the better layout anyway. BOTH numbers are measured, not guessed —
// the binding constraint is the reading column, which carries a heading, eight
// rows and a CTA (~420px even with the fluid rhythm at its floor):
//   height — under ~880px of stage the stack runs out of room. This is driven
//            almost entirely by the row count: at 8 rows per column 620 was
//            enough (and a 1366x768 laptop kept the pinned version); at 12 rows
//            the list alone is ~475px and it needs ~858. Trim the lists and this
//            can come back down.
//   width  — under ~1200px the column drops below ~340px, the card heading
//            wraps to two lines, and it overflows even at MIN_USABLE.
// Measured at the corner (1200 wide, stage at MIN_USABLE). This was 700 while
// the header carried a lead paragraph; dropping the lead freed ~72px, which is
// what lets a 1366x768 laptop keep the pinned version.
const MIN_USABLE = 880;
const MIN_WIDTH = 1200;

// Fraction of each pair's scroll spent at rest before the belt moves. Was 0.65:
// that squeezed a full cell of belt travel into 35% of a pair, which is ~2.9x the
// scroll distance and made every wheel tick land as a jump. 0.55 spreads the same
// travel over half again as much scroll — the dwell → travel rhythm still reads,
// but each input pixel moves the belt a third less far.
const DWELL = 0.55;

// Time constant (ms) of the follower that chases the scroll-derived target. This
// is the whole smoothness budget: too low and stepped wheel input shows through,
// too high and the belt visibly lags the page. ~110ms settles in about four
// frames — enough to absorb a wheel tick, short enough that a trackpad flick
// still feels directly connected to the belt.
const TAU = 110;

// Below this the follower has arrived; snap and let the rAF loop stop rather than
// spinning forever on an asymptote. In cells, so ~0.0004 is sub-pixel at any
// realistic cell height.
const EPSILON = 0.0004;

const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

// Where a row goes is a property of its column, not of the string — see the
// `linkTo` note on linkColumns in lib/data/home.js. A manufacturer row lands on
// that manufacturer's parts listing (catch-all, so no name can dead-end); a
// hardware row lands on that part type's listing across manufacturers
// (partTypeHref falls back to a quote for anything unregistered); everything
// else opens the pre-filled quote search.
function hrefFor(col, item) {
  if (col.linkTo === "manufacturer") return manufacturerHref(item);
  if (col.linkTo === "partType") return partTypeHref(item);
  return `/rfq/search?partno=${encodeURIComponent(item)}`;
}

// The treated photo field a composition floats on. Decorative: the composition
// and the link list carry all the meaning, so the image is aria-hidden.
// The column's photograph, shown plainly — the same treatment every other
// section on the page gives an image. It used to be a treated backdrop
// (grayscale, 40% opacity, under a forest-900/60 wash) because a composed
// visual — a quote card, a logo cluster, a hardware plate — sat on top of it and
// needed a dark field to read against. Those compositions are gone, so the
// photograph is the visual now and is shown as one. Still decorative: the
// column's heading and link list carry all the meaning.
//
// `eager` is for the filmstrip cells specifically. On the belt, cells 2 and 3 are
// laid out a full viewport or more BELOW the fold, so lazy loading defers them
// until the belt has already started carrying them into the frame — the panel
// slides in blank and then pops, which reads as the animation stuttering even
// when the transform is perfectly smooth. Three 1600x1067 crops is a cheap
// prefetch next to that. The plain stack keeps lazy: there the images really are
// far down the page and nothing moves them into view early.
function ColumnPhoto({ src, eager = false }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

export default function LinkColumns() {
  const { eyebrow, heading, columns } = linkColumns;
  const N = columns.length;

  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);

  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const beltRef = useRef(null);

  const enhancedRef = useRef(false);
  const activeRef = useRef(0);
  const rafRef = useRef(0);
  const metricsRef = useRef({ L: 0, C: 0, cellH: 0 });

  // Follower state. `pos` is what's on screen, `target` is where scroll says it
  // should be; both are belt offsets measured in CELLS (0..N-1), so the same
  // number drives the transform and the card swap.
  const posRef = useRef(0);
  const lastTsRef = useRef(0);
  const runningRef = useRef(false);

  // ---- Enhancement gate ----------------------------------------------------

  const shouldEnhance = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.innerWidth < MIN_WIDTH) return false;
    return window.innerHeight - HEADER_H >= MIN_USABLE;
  }, []);

  // Measure the stage + size the pin wrapper. Cheap; runs on enhance and resize.
  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!wrap || !stage || !frame) return;

    const stageH = stage.clientHeight; // = calc(100svh - HEADER_H)
    const cellH = frame.clientHeight; // one filmstrip cell === the visible window
    const L = stageH; // ~1 viewport of scroll per pair
    const C = Math.round(stageH * 0.3); // completion stretch after the last pair

    metricsRef.current = { L, C, cellH };
    wrap.style.height = `${stageH + (N - 1) * L + C}px`;
  }, [N]);

  // Scroll position → the belt offset scroll is ASKING for, in cells. Pure read:
  // one getBoundingClientRect, no writes, no state.
  const readTarget = useCallback(() => {
    const wrap = wrapRef.current;
    const { L, C } = metricsRef.current;
    if (!wrap || !L) return 0;

    const travelMax = (N - 1) * L;
    const raw = clamp(HEADER_H - wrap.getBoundingClientRect().top, 0, travelMax + C);
    const p = Math.min(raw / L, N - 1); // float pair index 0..N-1
    const idx = Math.min(Math.floor(p), N - 1);
    const f = p - idx; // 0..1 within this pair

    // DWELL for the first 55%, TRAVEL over the last 45%, smoothstepped at both
    // ends so the belt eases out of rest rather than jumping to linear motion.
    const t = clamp((f - DWELL) / (1 - DWELL), 0, 1);
    return idx + t * t * (3 - 2 * t);
  }, [N]);

  // Paint a belt offset. Pure write: the transform, and the active pair.
  const paint = useCallback(
    (offset) => {
      const belt = beltRef.current;
      const { cellH } = metricsRef.current;
      if (!belt) return;

      // Fractional pixels on purpose — the follower's whole job is to put the
      // belt BETWEEN the positions discrete scroll would snap it to, and the
      // compositor renders sub-pixel translations fine.
      belt.style.transform = `translate3d(0, ${(-offset * cellH).toFixed(2)}px, 0)`;

      // Swap the card at the midpoint of the travel, with a dead band so jogging
      // the wheel on the threshold can't re-fire the row stagger. Driven by the
      // PAINTED offset, not the target, so the list turns over in step with what
      // the eye actually sees the belt doing.
      const idx = Math.min(Math.floor(offset), N - 1);
      const s = offset - idx;
      let a = activeRef.current;
      if (s > 0.55) a = Math.min(idx + 1, N - 1);
      else if (s < 0.45) a = idx;
      if (a !== activeRef.current) {
        activeRef.current = a;
        setActive(a);
      }
    },
    [N],
  );

  // One follower frame. Chases the target with a frame-rate-independent
  // exponential ease — `1 - e^(-dt/TAU)` rather than a fixed per-frame fraction,
  // so the glide is identical at 60Hz and 120Hz instead of running twice as fast
  // on a ProMotion display. Self-terminating: once it arrives, the loop stops and
  // the next scroll event restarts it.
  const tick = useCallback(
    (ts) => {
      const last = lastTsRef.current;
      // Clamp dt so a background tab or a long task resumes with a normal step
      // instead of one huge catch-up jump.
      const dt = last ? Math.min(ts - last, 64) : 16.7;
      lastTsRef.current = ts;

      const target = readTarget();
      const next = posRef.current + (target - posRef.current) * (1 - Math.exp(-dt / TAU));
      const arrived = Math.abs(target - next) < EPSILON;

      posRef.current = arrived ? target : next;
      paint(posRef.current);

      if (arrived) {
        runningRef.current = false;
        lastTsRef.current = 0;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    },
    [readTarget, paint],
  );

  const start = useCallback(() => {
    if (runningRef.current) return;
    runningRef.current = true;
    lastTsRef.current = 0;
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const stop = useCallback(() => {
    runningRef.current = false;
    lastTsRef.current = 0;
    cancelAnimationFrame(rafRef.current);
  }, []);

  // Jump straight to where scroll says we are, no easing. For mount, resize and
  // font settle — there is no motion to smooth there, and easing in from a stale
  // offset would look like the section animating on its own.
  const sync = useCallback(() => {
    posRef.current = readTarget();
    paint(posRef.current);
  }, [readTarget, paint]);

  // Decide enhancement at mount and keep it in sync on resize.
  useIsoLayoutEffect(() => {
    setEnhanced(shouldEnhance());
  }, [shouldEnhance]);

  useEffect(() => {
    let t;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => {
        setEnhanced(shouldEnhance());
        if (enhancedRef.current) {
          measure();
          sync();
        }
      }, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
  }, [shouldEnhance, measure, sync]);

  // Wire / tear down the scroll loop as `enhanced` flips.
  useIsoLayoutEffect(() => {
    enhancedRef.current = enhanced;
    if (!enhanced) {
      // Return the DOM to plain-stack flow.
      stop();
      if (wrapRef.current) wrapRef.current.style.height = "";
      if (beltRef.current) beltRef.current.style.transform = "";
      posRef.current = 0;
      activeRef.current = 0;
      setActive(0);
      return;
    }
    measure();
    sync();
    // The listener only ever kicks the follower — all the work happens in the
    // rAF loop, so a burst of scroll events can never queue more than one frame.
    window.addEventListener("scroll", start, { passive: true });
    return () => {
      window.removeEventListener("scroll", start);
      stop();
    };
  }, [enhanced, measure, sync, start, stop]);

  // Fonts can reflow the header block after mount, changing how much height is
  // left for the stage; re-measure once they settle.
  useEffect(() => {
    if (!enhanced || !document.fonts?.ready) return;
    document.fonts.ready
      .then(() => {
        if (enhancedRef.current) {
          measure();
          sync();
        }
      })
      .catch(() => {});
  }, [enhanced, measure, sync]);

  const current = columns[active] ?? columns[0];

  return (
    <section className={`lc-section bg-bg ${enhanced ? "lc-enhanced" : "py-section"}`} aria-labelledby="link-columns">
      <div ref={wrapRef} className={enhanced ? "lc-pin" : undefined}>
        <div ref={stageRef} className={enhanced ? "lc-stage" : undefined}>
          <div className={`container-max ${enhanced ? "lc-stage-inner" : ""}`}>
            {/* Header — eyebrow, then the headline. No lead paragraph and no
                width cap on the headline: across the whole pinned range (>=1200px)
                --fs-h1 fits the full container on one line. */}
            <p className="eyebrow mb-3">{eyebrow}</p>
            <h2 id="link-columns" className="lc-heading text-h1 font-medium text-ink">
              {heading}
            </h2>

            {enhanced ? (
              /* ---- Pinned stage: filmstrip + repopulating card ---- */
              <div className="lc-body">
                <div ref={frameRef} className="lc-frame">
                  <div ref={beltRef} className="lc-belt">
                    {columns.map((col) => (
                      <div key={col.id} className="lc-cell">
                        <ColumnPhoto src={col.image} eager />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lc-card">
                  {/* Keyed on the active pair so the stagger replays on swap. */}
                  <div key={current.id} className="lc-swap flex flex-col">
                    {/* Rhythm is fluid, not fixed: heading + 8 rows + CTA have
                        to fit the pinned stage, which is only as tall as the
                        viewport minus the site header and this section's own
                        header block. See .lc-link / .lc-body in the style block —
                        they open up on tall viewports and close down on short
                        ones rather than clipping. */}
                    <h3
                      className="lc-row border-b border-border-strong pb-3 text-h3 font-medium text-ink"
                      style={{ "--row-delay": "0ms" }}
                    >
                      {current.title}
                    </h3>
                    <ul className="lc-list mt-1 min-h-0">
                      {current.items.map((item, i) => (
                        <li key={item} className="lc-row" style={{ "--row-delay": `${(i + 1) * 80}ms` }}>
                          {/* Fluid row padding as a utility, NOT a styled-jsx
                              rule: styled-jsx only stamps its scoping class onto
                              DOM elements, so a `.lc-link` rule silently never
                              matches a next/link component and the rows collapse
                              to zero padding. Padding lives on the anchor so the
                              whole row stays the hit target. */}
                          <Link
                            href={hrefFor(current, item)}
                            className="block border-b border-border py-[clamp(0.5rem,1.05vh,1rem)] font-mono text-body-sm text-muted transition-colors duration-fast ease-out hover:text-accent"
                          >
                            {item}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="lc-row lc-cta" style={{ "--row-delay": `${(current.items.length + 1) * 80}ms` }}>
                      <Button href={current.cta.href} variant="ghost" size="sm" withArrow>
                        {current.cta.label}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* ---- Plain stack: the SSR / mobile / reduced-motion baseline ---- */
              <div className="mt-8 flex flex-col gap-[72px] sm:gap-[96px]">
                {columns.map((col, i) => (
                  <Reveal key={col.id} delay={i * 80} className="grid gap-6 md:grid-cols-2 md:items-center md:gap-10">
                    {/* Unlike the pinned cell, this box has no stage height to
                        fill, so it carries its own aspect (see .lc-plain-visual)
                        rather than growing to its content. */}
                    <div className="lc-plain-visual relative overflow-hidden bg-forest-900">
                      <ColumnPhoto src={col.image} />
                    </div>
                    <div>
                      <h3 className="border-b border-border-strong pb-3 text-h3 font-medium text-ink">{col.title}</h3>
                      <ul className="mt-1">
                        {col.items.map((item) => (
                          <li key={item}>
                            <Link
                              href={hrefFor(col, item)}
                              className="block border-b border-border py-2 font-mono text-body-sm text-muted transition-colors duration-fast ease-out hover:text-accent"
                            >
                              {item}
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Button href={col.cta.href} variant="ghost" size="sm" withArrow className="mt-6">
                        {col.cta.label}
                      </Button>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        /* ---- Plain-stack visual ----
           The photograph is the content now, and an absolutely-positioned image
           contributes no height — so the box has to carry its own. 3:2 matches
           the sources and the plain-mode frames in ValueProps, with a floor so a
           narrow column still reads as a panel rather than a stripe. */
        .lc-plain-visual {
          aspect-ratio: 3 / 2;
          min-height: 320px;
        }

        /* ---- Pinned stage ---- */
        .lc-enhanced {
          padding-block: 0;
        }
        /* 116px === HEADER_H above. Kept literal so styled-jsx emits one static
           rule rather than a dynamic per-value class. */
        .lc-stage {
          position: sticky;
          top: 116px;
          height: calc(100svh - 116px);
          overflow: hidden;
        }
        /* The stage's own frame padding is a fixed 60px block, symmetric — the
           rest of the vertical values in here stay fluid against viewport
           height, so on a short screen the section gives space back from the
           body gap rather than clipping the list. */
        /* The gutter the body grid is built around. Fluid, because a fixed
           7.5rem eats too much of a narrow container and squeezes the reading
           column until the card heading wraps and overflows the stage. */
        .lc-section {
          --lc-gap: clamp(2.5rem, 6vw, 7.5rem);
        }
        .lc-stage-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
          padding-block: 60px;
          /* No max-width override: the section keeps .container-max and the
             standard --gutter, so its left/right edges line up with every other
             section on the page. Sprawl is handled on .lc-body instead, by
             sizing the reading column to its measure rather than a share of the
             width. */
        }
        /* Short stage: buy back header height so the frame and the reading
           column keep theirs. Scoped to .lc-enhanced because only the pinned
           stage is height-constrained — the plain stack can be as tall as it
           likes. The lead is the real driver here (it wraps to more lines than
           the headline does), so it gets stepped down too.
           1040px, not 860: the stage only enhances at >=996px of viewport, so a
           threshold below that never fired. With the frame padding now a fixed
           60px block rather than a 2.5-5vh pair, the shortest enhanced stage is
           ~45px tighter than it used to be — the headline step-down plus a
           flatter body gap is where that comes back from, so the twelfth part
           number clears the frame at the 996px corner. */
        @media (max-height: 1040px) {
          .lc-enhanced .lc-heading {
            font-size: var(--fs-h2);
          }
          .lc-enhanced .lc-body {
            margin-top: 1rem;
          }
        }

        /* Image-led asymmetry (DESIGN.md §5.2) on a 1.35 / 0.65 split. The right
           column is (100% - gutter) * 0.325 — sized to a reading measure rather
           than a share of the width, so eight short mono strings don't go slack
           on a large display. The gutter itself is given to the frame instead of
           left empty, so the panel runs right up to the reading column's edge
           (less .lc-frame's own margin, which keeps the list off the dark field). */
        .lc-body {
          display: grid;
          grid-template-columns: 1fr calc((100% - var(--lc-gap)) * 0.325);
          gap: 0;
          flex: 1 1 auto;
          min-height: 0;
          margin-top: clamp(1.25rem, 3vh, 3.5rem);
        }

        .lc-frame {
          position: relative;
          height: 100%;
          overflow: hidden;
          background: var(--forest-900);
          /* The frame's grid cell runs all the way to the text column's edge;
             this stops the panel a tight gutter short of it. Without it the list
             butts straight against the dark field with nothing to breathe on. */
          margin-right: var(--space-7);
        }
        /* One composited layer for the whole belt, so a frame of travel is a
           layer offset rather than three images repainting. backface-visibility
           holds the promotion even while the transform is a whole number and the
           browser would otherwise be free to demote the layer mid-scroll — that
           demote/re-promote round trip is exactly the kind of one-frame hitch the
           follower can't smooth away. */
        .lc-belt {
          display: flex;
          flex-direction: column;
          height: 100%;
          will-change: transform;
          backface-visibility: hidden;
        }
        /* Cells butt edge to edge — each is exactly one frame tall, so the belt
           travels a clean cell per pair with no gap between them. */
        .lc-cell {
          position: relative;
          flex: 0 0 100%;
          height: 100%;
          overflow: hidden;
        }
        /* The content spans the frame's full height: heading flush with the
           frame's top edge, CTA flush with its bottom, list between. */
        .lc-card {
          display: flex;
          min-height: 0;
          flex-direction: column;
          /* No divider rule (it would land flush against the frame's dark edge
             and read as nothing) and no padding-left — the grid gap does the
             spacing, so the list sits on the grid line the frame ends at. */
        }
        .lc-swap {
          width: 100%;
          flex: 1 1 auto;
          min-height: 0;
        }
        .lc-list {
          overflow: hidden;
        }
        /* auto pushes the CTA to the frame's bottom edge; the padding is the
           MINIMUM clearance from the list, for the case where the list is long
           enough to reach it. */
        .lc-cta {
          margin-top: auto;
          padding-top: clamp(0.75rem, 2.5vh, 2rem);
        }

        /* Row stagger — the list repopulating. Time-driven (the only thing here
           that is), replayed by the keyed remount on each swap. */
        @keyframes lc-row-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: none;
          }
        }
        .lc-row {
          animation: lc-row-in var(--dur-slow) var(--ease-out) both;
          animation-delay: var(--row-delay, 0ms);
        }

        @media (prefers-reduced-motion: reduce) {
          .lc-row {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
