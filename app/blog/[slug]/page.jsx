import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import SplitHero from "@/components/sections/SplitHero";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/ui/Icon";
import ArticleBody from "@/components/blog/ArticleBody";
import ArticleRail, { ArticleRfq } from "@/components/blog/ArticleRail";
import { getPost, blogPosts, articleHeadings, fmtPostDate } from "@/lib/data/blog";

// The article page. Composition adapted from
// holocene.eu/news-and-events/…-european-patent; every token, weight and colour
// is ours, and the reading measure is not theirs — their body column runs ~95ch
// of mid-grey at 1.3 leading, which is the failure this page existed to fix.
//
// BAND RHYTHM — a deliberate exception to DESIGN.md §5.5.
// Inner pages alternate tones (cream → sand → forest) so a long page reads as
// sections. An article is not sections: it is one document, and striping the
// hero, the photograph and the prose into three tones fights the read. So the
// whole reading surface is one unbroken cream field, and the single tone change
// is the sand end-cap that closes it. The footer's forest band follows, so the
// page still never ends on forest.

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const headings = articleHeadings(post);

  return (
    <>
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />

      {/* Title left, summary right, meta as a full-width spec strip beneath —
          the same asymmetric hero every inner page uses. The category is the
          eyebrow: real navigational metadata, one per page, not a kicker
          stamped over every section (DESIGN.md §4). */}
      <SplitHero
        eyebrow={post.category}
        title={post.title}
        lede={<p>{post.excerpt}</p>}
        meta={[
          { label: "Published", value: fmtPostDate(post.date, "long") },
          { label: "Read time", value: `${post.readMinutes} min` },
          { label: "Written by", value: post.author },
        ]}
      />

      {/* The photograph each post has always carried in its data and this page
          never rendered. Container width rather than full bleed: it belongs to
          the article, and bleeding it to the viewport would make it a section
          divider instead. It is the LCP candidate, so it is eager, high
          priority, and NOT inside the <Reveal> — a reveal that starts at
          opacity 0 defers the largest paint until the observer fires. */}
      {post.image ? (
        <div className="bg-bg">
          <figure className="container-max">
            <img
              src={post.image.src}
              srcSet={
                post.image.srcSmall ? `${post.image.srcSmall} 900w, ${post.image.src} 1600w` : undefined
              }
              sizes="(min-width: 1376px) 1184px, 94vw"
              alt={post.image.alt}
              width={post.image.width}
              height={post.image.height}
              fetchPriority="high"
              decoding="async"
              // 21/9 from sm, matching <PhotoBand>. At 16/9 a 1184px-wide
              // banner is 666px tall — a whole laptop viewport spent on one
              // photograph before the reader reaches a sentence. The cinematic
              // crop keeps it a banner instead of a fold.
              className="aspect-[16/9] w-full bg-surface object-cover sm:aspect-[21/9]"
            />
            {post.image.caption ? (
              <figcaption className="mt-3 max-w-measure text-body-sm text-muted">
                {post.image.caption}
              </figcaption>
            ) : null}
          </figure>
        </div>
      ) : null}

      {/* THE ARTICLE. The rail is a fixed 13rem; the prose column takes the
          rest, which is wider than the reading measure on purpose — see the
          layout contract in <ArticleBody>. */}
      {/* Half the usual top padding: the article continues the thought the
          banner started, and a full --section-py here read as a new chapter
          opening between a photograph and its own caption. Same device as
          <Band tight>. */}
      <section className="bg-bg pb-section pt-[calc(var(--section-py)*0.55)]">
        <div className="container-max">
          <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[13rem_minmax(0,1fr)] xl:gap-x-20">
            <ArticleRail headings={headings} />

            <article className="min-w-0">
              <ArticleBody post={post} />
            </article>
          </div>
        </div>
      </section>

      {/* End-cap. One tone change to close the reading surface, and the article's
          only onward path — a finished article should not hand the reader
          straight to the footer.
          It deliberately does NOT restate author and date: those are already in
          the hero's spec strip, and a band whose whole content the reader has
          seen 1,000 words ago is a band that reads as filler. */}
      <Reveal variant="up" as="section" className="border-t border-border bg-surface py-8">
        {/* Below lg the rail's RFQ ask lands here rather than at the foot of the
            article. Two reasons: a stacked rail would put the ask ABOVE the
            first paragraph, and as its own filled panel it sat on cream
            immediately above this sand band — two sand blocks with a cream gap
            between them. Here the closing sequence is one band: ask, rule,
            onward link. */}
        <div className="container-max lg:hidden">
          <ArticleRfq fullWidthButton className="border-b border-border-control pb-8" />
        </div>
        <div className="container-max mt-8 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4 lg:mt-0">
          <p className="text-body-sm text-muted">
            More on procurement, compliance, and sourcing hard-to-find parts.
          </p>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-label font-medium uppercase tracking-label text-ink transition-colors duration-fast ease-out hover:text-accent"
          >
            All articles
            <Icon name="arrow" size={15} className="shrink-0" />
          </Link>
        </div>
      </Reveal>
    </>
  );
}
