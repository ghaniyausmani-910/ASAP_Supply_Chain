"use client";

// "Why ASAP" — the dark-forest section. A big headline + lead sit above a
// hairline-ruled tab row, then the four pillar cards.
//
// DEFAULT (SSR / reduced-motion / short viewports): the cards render as a plain
// vertical stack; the tab row is a real ARIA tablist whose labels scroll to a card.
// This is the accessible baseline and what headless renderers see.
//
// ENHANCED (motion allowed + tall enough viewport): the whole section PINS to the
// viewport and the cards become a scroll-scrubbed STACK — each card slides up from
// below and fully covers the one before it. Scroll is 1:1 and reversible (no snap).
// The tab underline is the progress indicator, snapping under whichever card is
// frontmost; the tabs themselves are display-only. Which card is showing is read
// from the tab header, so the cards carry no label of their own.
// Driven by one passive scroll listener → a single rAF that writes transforms only.
// Motion is restrained (ease-out only, house duration tokens).

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { whyAsap } from "@/lib/data/home";

// useLayoutEffect on the client, a no-op-safe useEffect during SSR.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

// Header height must mirror the CSS breakpoint below (matchMedia is cheaper than
// reading the computed CSS var and stays in sync with the sticky offset).
const getHeaderH = () => (window.matchMedia("(min-width: 1024px)").matches ? 116 : 68);

// Enhance only when there is genuinely room for a card in the pinned stage.
// Below either gate the plain stacked list is not just the fallback, it is the
// better layout — it grows to its content instead of being clipped by
// .wa-deck { overflow: hidden }. BOTH numbers are measured, not guessed:
//   width  — under 1280 the copy column can't reach its 480px floor without
//            starving the photograph. At 1024x768 the copy's intrinsic height is
//            247px against a 249px deck: the text alone consumes the entire stage
//            and the image collapses to nothing. No realistic viewport that narrow
//            is tall enough to fit both.
//   height — the binding constraint is the copy: title + 2-3 line lead + 3 points
//            + closing rule measures 296px at 1280-1366 wide once the
//            max-height:820 compaction is in. Stage overhead (paddings, header,
//            tab row) runs ~289px at these sizes, and at 584 of usable height the
//            deck comes out at 307 against a 296 copy — 10px of headroom, which is
//            not enough to survive a font swap or a longer pillar. 660 puts ~40px
//            back. Measured at the corner: 1280 wide, viewport 776.
//            NOTE: this number is coupled to the deck's top margin and the stage's
//            bottom padding. Every px added to those has to come back out of the
//            deck, which raises this floor and drops more short laptops to the
//            plain stack. Trim the padding if you want wider pinned coverage.
// Mirrors the same pair in LinkColumns.jsx:41-54.
const MIN_USABLE = 660;
const MIN_WIDTH = 1280;

// Fraction of each card's scroll spent at rest before the next card starts moving.
// This is what gives every card a real resting state where its photograph is whole;
// at 0 the deck is in constant motion and no scroll position shows one card cleanly.
const DWELL = 0.6;

// Editorial diamond marker for the supporting points.
function Diamond({ className = "" }) {
  return (
    <span
      aria-hidden="true"
      className={`mt-[7px] inline-block h-[7px] w-[7px] shrink-0 rotate-45 border border-current ${className}`}
    />
  );
}

export default function ValueProps() {
  const { eyebrow, heading, intro, cta, pillars } = whyAsap;
  const N = pillars.length;

  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);

  const tabsRef = useRef(null);
  const tablistRef = useRef(null);
  const tabRefs = useRef([]);
  const underlineRef = useRef(null);

  const wrapRef = useRef(null);
  const stageRef = useRef(null);
  const deckRef = useRef(null);
  const cardRefs = useRef([]);

  const enhancedRef = useRef(false);
  const activeRef = useRef(0);
  const rafRef = useRef(0);
  const pendingRef = useRef(false);
  const metricsRef = useRef({ headerH: 68, deckH: 0, L: 0, C: 0 });

  // Right edge of tab i, measured from the tab list's left.
  const endOfTab = useCallback((i) => {
    const tab = tabRefs.current[i];
    return tab ? tab.offsetLeft + tab.offsetWidth : 0;
  }, []);

  // Place the progress underline. It lives on the full-width tab row so it can
  // extend past the tabs to the right edge. `width` is measured from the tab
  // list's left; `animate` off = 1:1 scrub (no transition), on = snap-and-ease.
  const layoutUnderline = useCallback((width, animate) => {
    const bar = underlineRef.current;
    const list = tablistRef.current;
    if (!bar || !list) return;
    bar.style.transition = animate ? "" : "none";
    bar.style.top = `${list.offsetTop + list.offsetHeight - 2}px`;
    bar.style.left = `${list.offsetLeft}px`;
    bar.style.width = `${Math.max(0, width)}px`;
  }, []);

  // Non-scrub state: the line reaches the active tab's right edge.
  const underlineToActive = useCallback(() => {
    layoutUnderline(endOfTab(active), true);
  }, [active, endOfTab, layoutUnderline]);

  useEffect(() => {
    if (!enhancedRef.current) underlineToActive();
    const onResize = () => {
      if (!enhancedRef.current) underlineToActive();
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, [underlineToActive]);

  // Fonts can reflow tab widths after mount; reposition once they settle.
  useEffect(() => {
    if (!document.fonts?.ready) return;
    document.fonts.ready
      .then(() => {
        if (!enhancedRef.current) underlineToActive();
      })
      .catch(() => {});
  }, [underlineToActive]);

  // ---- Enhanced deck (pin + scroll-scrub) ----------------------------------

  // Should the effect run in the current environment? (motion + room)
  const shouldEnhance = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (window.innerWidth < MIN_WIDTH) return false;
    return window.innerHeight - getHeaderH() >= MIN_USABLE;
  }, []);

  // Measure the deck + size the pin wrapper. Cheap; runs on enhance and resize.
  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const deck = deckRef.current;
    if (!wrap || !stage || !deck) return;
    const headerH = getHeaderH();
    const stageH = stage.clientHeight; // = calc(100svh - headerH)
    const deckH = deck.clientHeight;
    const L = stageH; // ~1 viewport of scroll advances one card
    const C = Math.round(stageH * 0.6); // final stretch: line completes to full row

    // Cache tab-row geometry so the scroll loop never reads layout (that would
    // thrash: read-after-write forces a sync reflow every frame). The underline's
    // top/left are constant during scroll → set them once here; only width scrubs.
    const list = tablistRef.current;
    const tabs = tabsRef.current;
    let tabEnds = [];
    let fullRow = 0;
    if (list && tabs) {
      tabEnds = tabRefs.current.map((t) => (t ? t.offsetLeft + t.offsetWidth : 0));
      fullRow = tabs.clientWidth - list.offsetLeft;
      const bar = underlineRef.current;
      if (bar) {
        bar.style.top = `${list.offsetTop + list.offsetHeight - 2}px`;
        bar.style.left = `${list.offsetLeft}px`;
      }
    }

    metricsRef.current = { headerH, deckH, L, C, tabEnds, fullRow };
    wrap.style.height = `${stageH + (N - 1) * L + C}px`;
  }, [N]);

  // Map scroll position → each card's translateY + z-index, the active tab, and
  // the progress underline. Two phases: the card scrub [0 .. (N-1)L], then a
  // completion stretch [.. +C] where the deck holds and the line fills the row.
  const update = useCallback(() => {
    pendingRef.current = false;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const { headerH, deckH, L, C } = metricsRef.current;
    if (!L) return;
    const cardMax = (N - 1) * L;
    const raw = Math.min(Math.max(headerH - wrap.getBoundingClientRect().top, 0), cardMax + C);
    const pCard = raw <= cardMax ? raw / L : N - 1; // float card index 0..N-1
    const f = raw <= cardMax || !C ? 0 : (raw - cardMax) / C; // completion 0..1

    // DWELL, then TRAVEL. Each card holds perfectly still for the first DWELL of
    // its scroll length; only over the remainder does the NEXT card travel up.
    // Without this the incoming card started moving the instant you scrolled past
    // the previous one's landing, so a card was cleanly alone at exactly ONE scroll
    // position — every other position sliced the photograph in half. Smoothstepped
    // so it eases out of stillness instead of snapping into linear motion.
    // Same rhythm as LinkColumns.jsx:147-152.
    const idx = Math.min(Math.floor(pCard), N - 1);
    const t = Math.min(Math.max((pCard - idx - DWELL) / (1 - DWELL), 0), 1);
    const s = t * t * (3 - 2 * t);

    for (let i = 0; i < N; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      // Full cover: every card rests at y=0, fully covering the one beneath.
      let y;
      if (i <= idx) y = 0; // landed, covering
      else if (i === idx + 1) y = deckH * (1 - s); // the one travelling up
      else y = deckH; // still fully below
      el.style.transform = `translate3d(0, ${y}px, 0)`;
      el.style.zIndex = String(i);
    }

    // Swap the tab at the midpoint of the travel, with a dead band so jogging the
    // wheel on the threshold can't flicker it.
    let a = activeRef.current;
    if (s > 0.55) a = Math.min(idx + 1, N - 1);
    else if (s < 0.45) a = idx;
    a = Math.min(Math.max(a, 0), N - 1);
    if (a !== activeRef.current) {
      activeRef.current = a;
      setActive(a);
    }
    // Underline: snap to the active tab during the card phase; scrub past the
    // last tab out to the full row width during the completion phase. Width only —
    // top/left were cached in measure(), so this loop performs NO layout reads.
    const bar = underlineRef.current;
    const { tabEnds = [], fullRow = 0 } = metricsRef.current;
    if (bar && tabEnds.length) {
      if (f <= 0) {
        bar.style.transition = "";
        bar.style.width = `${Math.max(0, tabEnds[a] || 0)}px`;
      } else {
        const start = tabEnds[N - 1] || 0;
        bar.style.transition = "none";
        bar.style.width = `${Math.max(0, start + f * (fullRow - start))}px`;
      }
    }
  }, [N]);

  const onScroll = useCallback(() => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    rafRef.current = requestAnimationFrame(update);
  }, [update]);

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
          update();
        }
      }, 150);
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
    };
    // update() drives the underline in enhanced mode, so the plain-mode
    // underline effect (underlineToActive) intentionally stays out of this.
  }, [shouldEnhance, measure, update]);

  // Wire / tear down the scroll loop as `enhanced` flips.
  useIsoLayoutEffect(() => {
    enhancedRef.current = enhanced;
    if (!enhanced) {
      // Return the DOM to plain-list flow.
      if (wrapRef.current) wrapRef.current.style.height = "";
      cardRefs.current.forEach((el) => {
        if (el) {
          el.style.transform = "";
          el.style.zIndex = "";
        }
      });
      return;
    }
    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafRef.current);
    };
    // measure/update run once here on enable; the scroll loop takes over after.
  }, [enhanced, measure, update, onScroll]);

  // Fonts can reflow the header block after mount, which changes how much height is
  // left for the deck — and deckH is cached in measure() as the cards' slide
  // distance. Now that the heading steps down by viewport height and the deck is
  // height-derived, a swap that flips the heading's line count would leave deckH
  // stale and the cards sliding the wrong distance. Mirrors LinkColumns.jsx:226-236.
  useEffect(() => {
    if (!enhanced || !document.fonts?.ready) return;
    document.fonts.ready
      .then(() => {
        if (enhancedRef.current) {
          measure();
          update();
        }
      })
      .catch(() => {});
  }, [enhanced, measure, update]);

  // ---- Tab keyboard nav (plain mode only) ----------------------------------

  const focusTab = (i) => {
    setActive(i);
    tabRefs.current[i]?.focus();
  };

  const onKeyDown = (e) => {
    const last = N - 1;
    let next = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next !== null) {
      e.preventDefault();
      focusTab(next);
    }
  };

  return (
    <section
      data-theme="dark"
      className={`wa-section bg-bg ${enhanced ? "wa-enhanced" : "py-section"}`}
      aria-labelledby="why-asap"
    >
      <div ref={wrapRef} className={enhanced ? "wa-pin" : undefined}>
        <div ref={stageRef} className={enhanced ? "wa-stage" : undefined}>
          <div className={`container-max ${enhanced ? "wa-stage-inner" : ""}`}>
            {/* Header — headline left, lead right (reference composition). */}
            <div className="wa-header grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start lg:gap-12">
              <div>
                <p className="eyebrow text-accent">{eyebrow}</p>
                <h2 id="why-asap" className="wa-heading mt-3 max-w-[29ch] text-h1 font-medium text-ink">
                  {heading}
                </h2>
              </div>
              <div>
                {/* Invisible eyebrow mirrors the left column's offset so the lead's
                    top aligns with the heading's top, not the eyebrow's. */}
                <p className="eyebrow hidden select-none opacity-0 lg:block" aria-hidden="true">
                  {eyebrow}
                </p>
                <p className="wa-intro max-w-[46ch] text-body-lg text-muted lg:mt-3">{intro}</p>
              </div>
            </div>

            {/* Tab row — pillar labels + underline + CTA, on a hairline rule.
                Interactive tablist in plain mode; display-only progress when pinned. */}
            <div
              ref={tabsRef}
              className="wa-tabs mt-6 flex flex-col gap-5 border-b border-border pb-0 sm:mt-8 lg:flex-row lg:items-end lg:justify-between lg:gap-8"
            >
              <div
                ref={tablistRef}
                role={enhanced ? undefined : "tablist"}
                aria-label={enhanced ? undefined : "Why ASAP"}
                aria-hidden={enhanced ? true : undefined}
                aria-orientation={enhanced ? undefined : "horizontal"}
                onKeyDown={enhanced ? undefined : onKeyDown}
                className="wa-tablist -mb-px flex gap-x-11 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {pillars.map((p, i) => (
                  <button
                    key={p.id}
                    ref={(el) => (tabRefs.current[i] = el)}
                    id={`wa-tab-${p.id}`}
                    role={enhanced ? undefined : "tab"}
                    type="button"
                    aria-selected={enhanced ? undefined : active === i}
                    aria-controls={enhanced ? undefined : `wa-panel-${p.id}`}
                    tabIndex={enhanced ? -1 : active === i ? 0 : -1}
                    onClick={
                      enhanced
                        ? undefined
                        : () => {
                            setActive(i);
                            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                            document
                              .getElementById(`wa-panel-${p.id}`)
                              ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
                          }
                    }
                    className={`wa-tab flex min-h-[44px] shrink-0 items-center whitespace-nowrap text-subhead font-medium tracking-heading transition-colors duration-fast ease-out ${
                      active === i ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {p.tab}
                  </button>
                ))}
              </div>

              <Link href={cta.href} className="btn btn-primary self-start lg:mb-4 lg:self-auto">
                {cta.label}
              </Link>

              {/* Progress underline — spans the full row so it can complete past
                  the tabs to the right edge. Position/width set from JS. */}
              <span ref={underlineRef} aria-hidden="true" className="wa-underline" />
            </div>

            {/* Cards. Plain: a stacked list. Enhanced: an absolutely-positioned deck. */}
            <div
              ref={deckRef}
              className={
                enhanced ? "wa-deck" : "wa-body mt-6 flex flex-col gap-[96px] sm:mt-8 sm:gap-[120px] lg:gap-[144px]"
              }
            >
              {pillars.map((p, i) => {
                const inner = (
                  <>
                    <div className="wa-copy">
                      {/* line-height lives in the style block, NOT here: an inline
                          declaration beats any non-important stylesheet rule, which
                          silently killed the deck's own 1.12 (it rendered at 1.15). */}
                      <h3
                        id={`wa-cardtitle-${p.id}`}
                        className="wa-title font-medium text-ink lg:whitespace-nowrap"
                        style={{ fontSize: "2.25rem", letterSpacing: "var(--ls-heading)" }}
                      >
                        {p.title}
                      </h3>
                      <p className="wa-desc mt-4 max-w-[600px] text-body-lg text-muted">{p.description}</p>
                      <ul className="wa-points mt-7 flex flex-col gap-3.5">
                        {p.points.map((pt) => (
                          <li key={pt} className="flex gap-3 text-body text-ink">
                            <Diamond className="text-teal-400" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="wa-closing mt-7 border-t border-border pt-5 text-body-sm font-medium text-ink">
                        {p.closing}
                      </p>
                    </div>

                    <div className="wa-visual overflow-hidden">
                      <img
                        src={p.image.src}
                        alt={p.image.alt}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </>
                );

                return enhanced ? (
                  <article
                    key={p.id}
                    ref={(el) => (cardRefs.current[i] = el)}
                    id={`wa-panel-${p.id}`}
                    className="wa-card"
                    aria-labelledby={`wa-cardtitle-${p.id}`}
                  >
                    <div className="wa-card-body">{inner}</div>
                  </article>
                ) : (
                  <article
                    key={p.id}
                    ref={(el) => (cardRefs.current[i] = el)}
                    id={`wa-panel-${p.id}`}
                    role="tabpanel"
                    aria-labelledby={`wa-tab-${p.id}`}
                    tabIndex={0}
                    className="wa-panel grid gap-8"
                  >
                    {inner}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        /* ---- The two-column split, shared by both modes ----
           The copy column is sized to its READING MEASURE; the photograph takes
           whatever is left. This is the inverse of LinkColumns' 1fr / 0.325 split
           (LinkColumns.jsx:407-414) — there the list is the measured column and the
           visual is a treated backdrop; here the photograph is the lead element.

             30rem   (480px) — floor. Below this the 2rem title stops holding two
                               lines and the longest description breaks its clamp.
             37.5rem (600px) — ceiling. Identical to .wa-desc's own max-w-[600px],
                               so the column never outgrows the measure the copy was
                               written to (that overshoot is what left ~344px of dead
                               forest inside the old 1fr column at 1920).
             15rem + 18.75vw — the line through (1280 -> 480) and (1920 -> 600), so
                               the ramp starts exactly at the two-column breakpoint
                               and there is no flat step. */
        .wa-section {
          --wa-copy: clamp(30rem, 15rem + 18.75vw, 37.5rem);
          --wa-gap: clamp(2.5rem, 4vw, 5rem);
          /* Mirrors .container-max (globals.css:161-165) to recover the real frame
             width. Only consumed by the aspect cap on .wa-deck. Classic scrollbars
             are inside 100vw, so this runs ~15px loose on Windows/Linux — cosmetic. */
          --wa-frame: calc(
            min(var(--container-max), 100vw) - 2 * var(--gutter) - var(--wa-copy) - var(--wa-gap)
          );
        }

        .wa-tabs {
          position: relative;
        }
        .wa-tablist {
          position: relative;
        }
        .wa-underline {
          position: absolute;
          top: 0; /* top/left/width written from JS */
          left: 0;
          height: 2px;
          width: 0;
          background: var(--color-ink);
          transition: width var(--dur) var(--ease-out), left var(--dur) var(--ease-out);
          will-change: width;
        }

        /* ---- Plain-list visual (default / reduced-motion / short) ----
           3/2 is the sources' native ratio (all four are 1600x1067 or taller), so
           this crops nothing. The old 800/542 was 1.476 — a 1.6% crop for no reason. */
        .wa-visual {
          width: 100%;
          max-width: 800px;
          aspect-ratio: 3 / 2;
        }
        /* Same column formula, breakpoint and centring as the pinned deck, so the
           composition reads identically whether or not the pin engaged (reduced-motion
           users see this on a 1920 desktop). There is no deck to fill here — nothing
           constrains the height — so the frame stays aspect-driven. */
        @media (min-width: 1280px) {
          .wa-panel {
            grid-template-columns: var(--wa-copy) minmax(0, 1fr);
            align-items: center;
            gap: var(--wa-gap);
          }
          .wa-panel .wa-visual {
            width: 100%;
            max-width: none;
          }
        }

        /* ---- Enhanced deck ---- */
        .wa-enhanced {
          padding-block: 0;
        }
        .wa-stage {
          --wa-site-header: 68px;
          position: sticky;
          top: var(--wa-site-header);
          height: calc(100svh - var(--wa-site-header));
          overflow: hidden;
        }
        @media (min-width: 1024px) {
          .wa-stage {
            --wa-site-header: 116px;
          }
        }
        /* Every vertical value here is fluid against svh — the same unit the stage
           itself uses (calc(100svh - 116px)), so they can't disagree on mobile.
           The old fixed 120px top + 48px tab margin were the two largest costs in a
           stage that has no room to spare; at 1440x900 they were most of why the
           deck came out at 381px and clipped the 420px image. */
        .wa-stage-inner {
          display: flex;
          flex-direction: column;
          height: 100%;
          /* The bottom value has to be real padding now. While the image was
             centred in the deck it carried ~70px of its own slack, so 12px here was
             invisible; a frame that fills the deck sits right on it. */
          padding-block: clamp(2.5rem, 6svh, 6.5rem) clamp(1.25rem, 4svh, 3.5rem);
        }
        /* sm:mt-8 is 48px, not 32 — the spacing scale is remapped in
           tailwind.preset.js:73-77. Reclaiming it is worth ~16px of deck. */
        .wa-enhanced .wa-tabs {
          margin-top: clamp(1.25rem, 3svh, 3rem);
        }

        .wa-deck {
          position: relative;
          flex: 1 1 auto;
          min-height: 0;
          /* Clearance below the tab rule. Same reasoning as the bottom padding: the
             old 16px only looked right because the centred frame padded itself. Both
             the card's title and the frame's top edge start exactly here now. */
          margin-top: clamp(2rem, 5svh, 4rem);
          overflow: hidden;
          /* Ceiling on the frame's aspect. "Fill the deck" makes the ratio emergent,
             and it runs both ways: on a 2560x1440 display the deck would outgrow the
             frame's width and crop the 3:2 sources into a near-square. 1.4 allows ~7%
             off the top and bottom — imperceptible — and stops the square. Leftover
             height falls below the deck, where it reads as margin. */
          max-height: calc(var(--wa-frame) / 1.4);
        }
        .wa-card {
          position: absolute;
          inset: 0;
          background: var(--color-bg);
          will-change: transform;
        }
        /* Mobile: copy on top, image fills the rest of the card height. */
        .wa-card-body {
          height: 100%;
          display: grid;
          grid-template-rows: auto minmax(0, 1fr);
          gap: var(--space-5);
          overflow: hidden;
        }

        /* Deck typography — a committed hierarchy (title ≫ lead > points > meta),
           overriding the plain-list rhythm. */
        .wa-card .wa-title {
          font-size: 1.5rem !important;
          line-height: 1.12;
          white-space: normal !important;
          text-wrap: balance;
        }
        /* Plain mode keeps the looser 1.15 the inline style used to carry. */
        .wa-panel .wa-title {
          line-height: 1.15;
        }
        .wa-card .wa-desc {
          margin-top: var(--space-4);
          line-height: 1.5;
          letter-spacing: 0.01em; /* light-on-dark compensation */
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .wa-card .wa-points {
          margin-top: var(--space-6);
          gap: var(--space-3);
        }
        .wa-card .wa-closing {
          /* Space between the points list and the hairline rule. Fluid so it opens up
             on a tall stage and gives the height back on a short one — it counts
             against the deck, and the copy's natural height sets the MIN_USABLE gate. */
          /* Steeper than a plain svh fraction on purpose: the offset lets it open to
             ~64px on a 1080 stage while still holding near 38px at the MIN_USABLE
             floor, where the deck has only ~25px of slack to give. */
          margin-top: clamp(2.25rem, calc(13.5svh - 4rem), 6rem);
          padding-top: var(--space-4);
        }
        /* No intrinsic size: the frame is whatever the grid cell gives it. The old
           fixed 800x420 was the whole bug — it clipped on every laptop (39px at
           1440x900, 139px at 1280x800) and, being outside any media query, it also
           forced an 800px-wide card body inside a 343px phone viewport. */
        .wa-card .wa-visual {
          width: 100%;
          height: 100%;
          min-width: 0;
          max-width: none;
          aspect-ratio: auto;
        }
        /* The frame takes the CELL's ratio, which the short, wide deck drives to
           ~2:1 (1147x554 on a 1920x800 window). Covering that from a 3:2 photograph
           throws away ~27% of its height, and on photographs of people the cut lands
           on foreheads and hands. So the deck alone fits rather than covers: the whole
           frame is always visible, and the slack — up to ~300px at 2:1 — falls to the
           LEFT of it, widening the gutter between copy and photograph while the right
           edge stays locked to the container. Plain mode is unaffected: .wa-visual is
           3:2 there and the sources are 3:2, so fit and cover are the same picture. */
        .wa-card .wa-visual img {
          object-fit: contain;
          object-position: right center;
        }

        /* Two-column starts at 1280, not 1024. Below it the copy column can't reach
           its 480px floor without starving the photograph (at 1024 the old split gave
           the copy 168px and overflowed the grid 86px past the container), and the
           stacked path below is the better composition on an iPad anyway. */
        @media (min-width: 1280px) {
          .wa-card .wa-title {
            font-size: 2rem !important;
          }
          .wa-card .wa-desc {
            margin-top: var(--space-5);
            -webkit-line-clamp: 3;
          }
          .wa-card .wa-points {
            margin-top: var(--space-7);
            gap: var(--space-3);
          }
          /* The copy is CENTRED against the photograph, not stretched to its edges.
             The frame still fills the deck (align-self: stretch below); the copy sits
             at its natural height, optically centred on it. So the closing line keeps
             its normal flow margin rather than being pushed to the bottom edge. */
          .wa-card-body {
            grid-template-rows: minmax(0, 1fr);
            /* minmax(0, 1fr) is load-bearing, not stylistic: bare 1fr is
               minmax(auto, 1fr), and once .wa-visual is width:100% the img's
               intrinsic 1600px becomes the track's minimum and blows out the grid. */
            grid-template-columns: var(--wa-copy) minmax(0, 1fr);
            align-items: center;
            gap: var(--wa-gap);
          }
          .wa-card .wa-copy {
            align-self: center;
            min-height: 0;
          }
          /* Only the frame stretches — align-items: center would otherwise shrink it
             to its content and it would stop filling the deck. */
          .wa-card .wa-visual {
            align-self: stretch;
          }
        }

        /* Mobile/tablet squeeze: condense the pinned header, single-column card,
           and drop the closing line (single column stacks image + copy). */
        @media (max-width: 1279px) {
          .wa-enhanced .wa-intro {
            display: none;
          }
          /* The header's lg:grid-cols-[1.35fr_.65fr] would otherwise leave an empty
             right cell here, now that the lead is hidden below 1280 rather than 1024.
             Scoped to .wa-enhanced — plain mode legitimately wants both columns. */
          .wa-enhanced .wa-header {
            grid-template-columns: 1fr;
          }
          .wa-enhanced .wa-heading {
            font-size: var(--fs-h2);
          }
          .wa-card .wa-closing {
            display: none;
          }
        }

        /* Short stages: buy back height from the header so the frame and the reading
           column keep theirs, rather than clipping. Mirrors LinkColumns.jsx:395-397,
           at 940 rather than 860 — a 1440x900 laptop reports ~785 of usable height
           once browser chrome is out, and an MBP 14 ~890; both need the step-down,
           while a 1080p monitor at ~945 does not. */
        @media (max-height: 940px) {
          .wa-enhanced .wa-heading {
            font-size: var(--fs-h2);
          }
        }
        @media (max-height: 820px) {
          .wa-card .wa-desc {
            -webkit-line-clamp: 2;
          }
          .wa-card .wa-points {
            margin-top: var(--space-5);
            margin-bottom: var(--space-5);
          }
        }
        @media (max-height: 620px) {
          .wa-card .wa-desc {
            -webkit-line-clamp: 1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .wa-underline {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
