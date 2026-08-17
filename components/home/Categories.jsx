"use client";

// Browse-by-category carousel. Heading + arrows sit in the centered column;
// the card track is FULL-BLEED (cards run to both screen edges). Two sand-filled
// cards per view with a 24px gap; each card = title + one-line blurb, a hairline
// rule, then a full-bleed image. The card's inner text padding equals the page
// gutter, so titles line up under the heading.
import { useRef } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { categories } from "@/lib/data/home";

export default function Categories() {
  const track = useRef(null);
  // Advance a full PAGE per click — as many cards as are currently visible
  // (two at desktop, one on mobile) — so both cards swap to the next pair.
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
    <section className="overflow-hidden border-b border-border bg-bg pb-section pt-[80px]" aria-labelledby="categories">
      {/* Header — stays in the centered column, left-aligned; arrows top-right. */}
      <div className="container-max flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Categories</p>
          <h2 id="categories" className="mt-2 text-h1 font-medium text-ink">Browse by part category</h2>
        </div>
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button onClick={() => scroll(-1)} aria-label="Scroll left" className="flex h-[44px] w-[44px] items-center justify-center border border-border-control text-ink transition-colors hover:bg-ink hover:text-bg">
            <Icon name="arrow" size={18} className="rotate-180" />
          </button>
          <button onClick={() => scroll(1)} aria-label="Scroll right" className="flex h-[44px] w-[44px] items-center justify-center border border-border-control text-ink transition-colors hover:bg-ink hover:text-bg">
            <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>

      {/* Full-bleed track: no side padding, so the outer cards touch the screen
          edges; a 24px gap (showing the cream band) sits between them. Two cards
          fill the viewport at md+; steps down to one card + a peek below that. */}
      <ul
        ref={track}
        className="mt-8 flex snap-x snap-mandatory gap-[8px] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c) => (
          <li
            key={c.title}
            className="group w-[86%] shrink-0 snap-start bg-surface md:w-[calc((100%_-_8px)/2)]"
          >
            <Link href={c.href} className="flex h-full flex-col">
              <div className="px-[var(--gutter)] pb-6 pt-6 sm:pb-7 sm:pt-8">
                <h3 className="text-h3 font-medium text-ink transition-colors group-hover:text-accent">
                  {c.title}
                </h3>
                <p className="mt-2 max-w-[48ch] text-body text-muted">{c.blurb}</p>
              </div>
              {/* Full-bleed image; a hairline rule divides it from the text. */}
              <div className="mt-auto aspect-[16/10] w-full overflow-hidden border-t border-border bg-surface">
                <img
                  src={c.image}
                  alt={c.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
