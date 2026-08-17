"use client";

// Blog listing — a category filter over image-led hairline cells.
//
// The filter is client state, but the LIST is not gated on it: this component
// renders server-side with every post visible and the "All" chip selected, so
// crawlers and JS-blocked corporate networks get the full listing
// (PRODUCT.md design principle 5). Filtering is a progressive enhancement.
//
// The chips are real radio inputs in a fieldset rather than divs with click
// handlers, so keyboard users get arrow-key selection and screen readers get
// the group name for free.

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import { blogCategories, blogPosts, fmtPostDate } from "@/lib/data/blog";

const ALL = "All";

function PostCell({ post, delay }) {
  return (
    <Reveal as="li" variant="up" delay={delay} className="bg-bg">
      <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col">
        {/* Capped, not just a fixed ratio. At three columns a cell is ~450px
            wide on a laptop and ~600px on a wide monitor, and a plain 3/2 crop
            scaled the photo up with it — a 400px-tall image on top of every
            card. The cap holds the image at a constant height once the cell
            passes ~425px, so widening the cards no longer lengthens them. */}
        <figure className="aspect-[16/9] max-h-60 w-full overflow-hidden bg-surface">
          <img
            src={post.image.src}
            alt={post.image.alt}
            width={post.image.width}
            height={post.image.height}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-slow ease-out group-hover:scale-[1.03]"
          />
        </figure>

        <div className="flex flex-1 flex-col p-6">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-micro uppercase tracking-label text-muted">
            <span className="text-ink">{post.category}</span>
            <span>{fmtPostDate(post.date)}</span>
            <span>{post.readMinutes} min</span>
          </p>
          <h3 className="mt-3 text-balance text-h3 font-medium text-ink underline decoration-transparent underline-offset-4 transition-colors duration-fast ease-out group-hover:decoration-ink">
            {post.title}
          </h3>
          <p className="mt-2.5 flex-1 text-pretty text-body-sm text-muted">{post.excerpt}</p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-body-sm font-medium text-ink">
            Read more
            <Icon name="arrow" size={14} className="shrink-0" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export default function BlogGrid({ posts = blogPosts }) {
  const [active, setActive] = useState(ALL);

  // Only offer a category that actually has posts behind it — an empty filter
  // result is a dead end, and dead ends are a product failure here.
  const categories = useMemo(() => {
    const present = new Set(posts.map((p) => p.category));
    return [ALL, ...blogCategories.filter((c) => present.has(c))];
  }, [posts]);

  const visible = active === ALL ? posts : posts.filter((p) => p.category === active);

  return (
    <>
      <fieldset className="border-0 p-0">
        <legend className="sr-only">Filter articles by category</legend>
        {/* Chips carry their own hairline (same shadow trick as
            .hairline-cells) rather than sitting on a tinted container: the row
            wraps, so a container background would show as an empty grey bar
            past the last chip on every partial row. */}
        <div className="flex flex-wrap gap-px">
          {categories.map((c) => {
            const selected = c === active;
            return (
              <label
                key={c}
                className={`cursor-pointer px-5 py-3.5 text-label font-medium uppercase tracking-label shadow-[0_0_0_1px_var(--color-border)] transition-colors duration-fast ease-out ${
                  selected ? "bg-ink text-bg" : "bg-bg text-muted hover:bg-surface hover:text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="blog-category"
                  value={c}
                  checked={selected}
                  onChange={() => setActive(c)}
                  className="sr-only"
                />
                {c}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* aria-live so a filter change is announced; the count is the only cue a
          non-sighted user gets that the list below changed. */}
      <p aria-live="polite" className="mt-4 text-body-sm text-muted">
        {visible.length} {visible.length === 1 ? "article" : "articles"}
        {active === ALL ? "" : ` in ${active}`}
      </p>

      {/* A fixed three-track grid rather than auto-fit/auto-fill. Two reasons:
          auto-fit collapsed its empty tracks, so filtering down to one article
          stretched a single cell across the full 1920px container — a billboard
          where a card belongs. And an auto-* grid kept packing cells until the
          listing was one thin row of five; capping at three columns wraps the
          five posts into 3 + 2 and buys each card the width its image and
          headline need. A fixed track count also means a cell is exactly the
          same size whether the filter leaves one article or nine. */}
      <ul className="hairline-cells mt-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p, i) => (
          <PostCell key={p.slug} post={p} delay={Math.min(i, 4) * 70} />
        ))}
      </ul>
    </>
  );
}
