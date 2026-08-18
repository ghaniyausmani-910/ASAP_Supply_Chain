"use client";

// In-article table of contents, built from the post's h2 blocks.
//
// Two renderings of one list, one visible at a time:
//   • below lg — a native <details> disclosure above the article. Works with no
//     JavaScript at all, which matters because these pages are read on locked-down
//     corporate networks (PRODUCT.md design principle 5).
//   • lg and up — a sticky rail beside the prose, with the current section marked.
// Each is display:none at the other breakpoint, so assistive tech is never
// offered the same navigation twice.
//
// Scroll position is an ENHANCEMENT. The links are plain anchors: they work
// before hydration, without JS, and in a headless render. Hydration only adds
// the "you are here" mark.

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";

// Where the "current section" line sits: just under the sticky header (68px bar
// + 48px nav row), so a heading counts as current from the moment it clears the
// chrome rather than when it touches the top of the viewport.
const CURRENT_LINE = 132;

function useActiveHeading(headings) {
  const [active, setActive] = useState(null);

  useEffect(() => {
    if (!headings.length) return;

    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter(Boolean);
    if (!elements.length) return;

    // Measure the headings' positions in DOCUMENT space, once, and keep them.
    // Scrolling then costs no layout work at all — the handler is arithmetic
    // against cached numbers, which is both cheaper than reading rects every
    // frame and immune to the two ways the obvious implementations fail: an
    // IntersectionObserver defers its callbacks in a hidden document, and a
    // requestAnimationFrame throttle stops running there outright. Either way
    // the reader returns to a mark pointing at the section they left.
    let offsets = [];
    const measure = () => {
      offsets = elements.map((el) => ({
        id: el.id,
        top: el.getBoundingClientRect().top + window.scrollY,
      }));
    };

    // The current section is the last heading whose top has passed the line.
    const recompute = () => {
      const line = window.scrollY + CURRENT_LINE;
      let current = null;
      for (const h of offsets) {
        if (h.top <= line) current = h.id;
        else break;
      }
      // Past the end of the article the last heading stays marked; above the
      // first one nothing is, because nothing is what is true.
      setActive(current);
    };

    const onScroll = () => recompute();
    // Anything that changes the article's height invalidates the cache: the
    // banner or an inline photo landing, a font swap, a viewport change. Cheaper
    // and more reliable than re-measuring on every scroll to guard against it.
    const remeasure = () => {
      measure();
      recompute();
    };

    remeasure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure, { passive: true });
    // A hidden document fires no scroll events (verified: scrollY updates, the
    // listener never runs), so a position restored or changed while the tab was
    // in the background would leave a stale mark. Re-sync on the way back.
    document.addEventListener("visibilitychange", remeasure);
    const ro = new ResizeObserver(remeasure);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      document.removeEventListener("visibilitychange", remeasure);
      ro.disconnect();
    };
  }, [headings]);

  return active;
}

// Deliberately unnumbered. A zero-padded 01 / 02 / 03 index is the numbered
// section-marker trope DESIGN.md §7 calls out, and here it earns nothing the
// hairlines and the current-section mark aren't already doing — it just adds a
// column that wrapped headings have to hang off.
function TocList({ headings, active, onNavigate }) {
  return (
    <ol className="grid">
      {headings.map((h) => {
        const current = active === h.id;
        return (
          <li key={h.id} className="border-t border-border first:border-t-0">
            <a
              href={`#${h.id}`}
              onClick={onNavigate}
              // aria-current is the non-visual half of the mark — the colour and
              // weight step is reinforcement, never the only signal (1.4.1).
              aria-current={current ? "location" : undefined}
              className={`block py-2.5 text-pretty text-body-sm transition-colors duration-fast ease-out ${
                current ? "font-medium text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export default function ArticleToc({ headings = [] }) {
  const active = useActiveHeading(headings);

  // One heading is not a table of contents, it is a link. Render nothing and
  // let the rail fall back to its RFQ block alone.
  if (headings.length < 2) return null;

  return (
    <>
      {/* Mobile — native disclosure, closed by default so it never pushes the
          article down the page. */}
      <details className="group border-y border-border lg:hidden">
        {/* py-4 rather than a tighter pad: 12px caps at line-height 1 need 32px
            of padding to clear the 44px target floor.
            The native disclosure triangle is suppressed and replaced with the
            site's own chevron, which rotates open — the only affordance saying
            this row does something. */}
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-label font-medium uppercase tracking-label text-ink [&::-webkit-details-marker]:hidden">
          In this article
          <Icon
            name="chevronRight"
            size={16}
            className="shrink-0 text-muted transition-transform duration-fast ease-out group-open:rotate-90 motion-reduce:transition-none"
          />
        </summary>
        <div className="pb-4">
          <TocList headings={headings} active={active} />
        </div>
      </details>

      {/* Desktop — the sticky rail. */}
      <nav aria-labelledby="toc-label" className="hidden lg:block">
        <p id="toc-label" className="eyebrow border-b border-border-control pb-3">
          In this article
        </p>
        <div className="mt-1">
          <TocList headings={headings} active={active} />
        </div>
      </nav>
    </>
  );
}
