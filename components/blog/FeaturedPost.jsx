import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import { fmtPostDate } from "@/lib/data/blog";

// The lead article — deliberately a different shape from the cells below it, so
// the listing has a hierarchy instead of six equal-weight tiles.
//
// This one owns its own band rather than sitting inside <Band>, because the
// photograph bleeds: it runs to the top, bottom and left edges of the viewport
// with no gutter, and Band's job is to put a padded, centred column inside a
// colour field. So the band is inlined here and only the COPY column carries
// the section padding.
//
// The consequence worth knowing: the band's height is now set by the copy, not
// by the photo. The old version drove height from a 16/10 crop in the wider
// column, which on a 1920 container grew to a ~625px-tall photograph and ate a
// whole viewport for one article. Now the photo stretches to whatever the text
// needs (floored by min-h so it can never collapse), and the lead outranks a
// grid cell by type scale and bleed, not by sheer size.
export default function FeaturedPost({ post }) {
  return (
    <section className="bg-surface" aria-labelledby="featured-post">
      <h2 id="featured-post" className="sr-only">
        Latest article
      </h2>

      <article>
        <Link
          href={`/blog/${post.slug}`}
          className="group grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:items-stretch"
        >
          {/* Stacked: a normal 16/9 crop, edge to edge. From lg the aspect is
              dropped so the figure stretches to the row height instead — that
              is what makes it flush with the band's top and bottom. */}
          <figure className="aspect-[16/9] w-full overflow-hidden bg-surface lg:aspect-auto lg:h-full lg:min-h-[24rem]">
            <img
              src={post.image.src}
              alt={post.image.alt}
              width={post.image.width}
              height={post.image.height}
              // Above the fold on the listing: don't defer the LCP candidate.
              // Deliberately outside the Reveal below — a reveal that starts
              // this at opacity 0 would defer the largest paint until the
              // observer fires.
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-slow ease-out group-hover:scale-[1.03]"
            />
          </figure>

          {/* The right padding keeps the copy's right edge on the same line as
              the container below it once the viewport passes --container-max;
              under that width the max() just resolves to the plain gutter. */}
          <Reveal
            variant="up"
            className="px-[var(--gutter)] py-section lg:pr-[max(var(--gutter),calc((100vw-var(--container-max))/2+var(--gutter)))]"
          >
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-micro uppercase tracking-label text-muted">
              <span className="text-ink">{post.category}</span>
              <span>{fmtPostDate(post.date)}</span>
              <span>{post.readMinutes} min read</span>
            </p>
            <h3 className="mt-4 text-balance text-h2 font-medium text-ink underline decoration-transparent underline-offset-[6px] transition-colors duration-fast ease-out group-hover:decoration-ink">
              {post.title}
            </h3>
            <p className="mt-4 max-w-measure text-pretty text-body-lg text-muted">{post.excerpt}</p>
            <span className="mt-6 inline-flex items-center gap-2 text-label font-medium uppercase tracking-label text-ink">
              Read the article
              <Icon name="arrow" size={15} className="shrink-0" />
            </span>
          </Reveal>
        </Link>
      </article>
    </section>
  );
}
