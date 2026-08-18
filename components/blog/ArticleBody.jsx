import Link from "next/link";
import { slugifyHeading } from "@/lib/data/blog";

// Renders a post's typed block array (schema documented in lib/data/blog.js).
//
// LAYOUT CONTRACT — this is the composition decision worth knowing about.
// The column this renders into is wider than the reading measure on purpose.
// Prose blocks (lede, paragraphs, sub-headings, lists) cap themselves at
// --measure (68ch); STRUCTURAL blocks (pull-quote, spec table, image, note)
// run the full column width. So the skimmable blocks visibly break out to the
// right of the read-through text, which does two things: it uses the slack a
// capped measure leaves inside a 1280px container instead of leaving it as dead
// margin, and it makes "stop and read this" and "scan this" look different
// before you have read a word of either.
//
// A server component. Nothing here needs state, and an article that only
// renders after hydration is an article a crawler never sees
// (PRODUCT.md design principle 5).

// Inline marks. Deliberately four, not a Markdown subset:
//   [label](/href)   **strong**   *emphasis*   `code`
// Nodes are built as React children — never dangerouslySetInnerHTML, so authored
// copy can't inject markup even if it one day comes from a CMS.
const INLINE_RE = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;

const LINK_CLASS =
  "text-ink underline decoration-border-control decoration-1 underline-offset-[3px] transition-colors duration-fast ease-out hover:decoration-ink";

function inline(text) {
  if (!text) return null;
  const nodes = [];
  let last = 0;
  let match;
  // The regex is stateful (`g`), so it must be reset per call — a shared lastIndex
  // across two paragraphs silently drops marks from the second one.
  INLINE_RE.lastIndex = 0;
  while ((match = INLINE_RE.exec(text)) !== null) {
    const [raw, linkLabel, href, strong, em, code] = match;
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const key = `${match.index}-${raw.length}`;
    if (linkLabel) {
      const external = /^https?:\/\//.test(href);
      nodes.push(
        external ? (
          <a key={key} href={href} target="_blank" rel="noopener noreferrer" className={LINK_CLASS}>
            {linkLabel}
          </a>
        ) : (
          <Link key={key} href={href} className={LINK_CLASS}>
            {linkLabel}
          </Link>
        ),
      );
    } else if (strong) {
      nodes.push(
        <strong key={key} className="font-medium text-ink">
          {strong}
        </strong>,
      );
    } else if (em) {
      nodes.push(<em key={key}>{em}</em>);
    } else if (code) {
      nodes.push(
        <code key={key} className="bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
          {code}
        </code>,
      );
    }
    last = match.index + raw.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

// The reading column. --lh-prose (1.6) rather than the global 1.5: over a
// thousand words at 20px, UI leading sets the lines too close to track. It is
// set per element rather than inherited from a wrapper because Tailwind's
// text-body-lg carries its own line-height, and a utility beats an inherited
// value.
const PROSE = "max-w-measure text-pretty text-body-lg leading-[var(--lh-prose)] text-ink-soft";

function Blocks({ blocks }) {
  return blocks.map((block, i) => {
    const key = `${block.type}-${i}`;

    switch (block.type) {
      // Standfirst. Ink rather than ink-soft and a step up in size, so the
      // article opens on its loudest paragraph and settles from there.
      case "lede":
        return (
          // 24px — one arbitrary step, between --fs-h3 (22) and --fs-h2 (28–36).
          // At --fs-h3 the standfirst sat 2px off the body and the distinction
          // was carried entirely by colour, which is not enough to open an
          // article on. It still clears the section headings by 12px, so it
          // reads as the loudest paragraph rather than as a heading.
          // 57ch, not --measure. `ch` scales with font-size, so the body's 68ch
          // at 20px and 57ch at 24px resolve to the same physical width — the
          // lede's right edge lands on the paragraphs' right edge, and stays
          // there if the typeface changes. Left at 68ch the lede simply filled
          // the whole column and broke the measure the rest of the prose keeps.
          <p key={key} className="max-w-[57ch] text-pretty text-[1.5rem] leading-[1.4] text-ink">
            {inline(block.text)}
          </p>
        );

      // Section heading — the ToC's anchor. scroll-mt clears the sticky header
      // (68px bar + 48px nav row) so a jump link doesn't park the heading
      // underneath it.
      //
      // Spacing note, because this scale is NOT Tailwind's default: the project
      // remaps it (5 = 1.5rem, 7 = 2.5rem, 8 = 3rem, 11 = 6rem). So mt-8 here is
      // 48px, which at 20px/1.6 is a clear chapter break — where mt-11 opened a
      // 96px canyon above every heading.
      case "h2":
        return (
          <h2
            key={key}
            id={slugifyHeading(block.text)}
            className="mt-8 scroll-mt-[132px] text-balance text-h2 font-medium text-ink first:mt-0"
          >
            {inline(block.text)}
          </h2>
        );

      case "h3":
        return (
          <h3 key={key} className="mt-7 max-w-measure text-balance text-h3 font-medium text-ink">
            {inline(block.text)}
          </h3>
        );

      case "p":
        return (
          <p key={key} className={`mt-5 ${PROSE}`}>
            {inline(block.text)}
          </p>
        );

      case "list": {
        const Tag = block.ordered ? "ol" : "ul";
        return (
          <Tag key={key} className="mt-5 grid max-w-measure gap-3.5">
            {block.items.map((item, n) => (
              <li
                key={n}
                className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-baseline gap-x-3 text-pretty text-body-lg leading-[var(--lh-prose)] text-ink-soft"
              >
                {block.ordered ? (
                  // A real sequence, so the number carries information. Mono for
                  // the tabular column edge; muted so it indexes without
                  // competing with the step it labels.
                  <span aria-hidden className="font-mono text-body-sm text-muted">
                    {n + 1}.
                  </span>
                ) : (
                  // A 6px square, not a disc — zero radius is the identity, and
                  // it sits on the first line's optical centre rather than its
                  // baseline. Decorative: the <li> already announces itself.
                  <span aria-hidden className="relative top-[-0.3em] inline-block h-[6px] w-[6px] bg-ink" />
                )}
                <span>{inline(item)}</span>
              </li>
            ))}
          </Tag>
        );
      }

      // Pull-quote. Differentiated by weight, colour and framing rather than by
      // size: at --fs-h2 it would tie the section headings around it and start
      // arguing about which one is the section. No left stripe — a thick
      // coloured side border is never the intentional answer.
      case "quote":
        return (
          <figure key={key} className="mt-8 border-y border-border-control py-7">
            <blockquote className="text-balance text-h3 font-medium leading-[1.35] text-ink">
              {inline(block.text)}
            </blockquote>
            {block.cite ? (
              <figcaption className="mt-4 text-label font-medium uppercase tracking-label text-muted">
                {block.cite}
              </figcaption>
            ) : null}
          </figure>
        );

      // A real table, not a styled grid: these are two-column data and screen
      // readers should get the row/column relationship for free.
      case "specs":
        return (
          <div key={key} className="mt-7 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left">
              {block.caption ? (
                <caption className="mb-4 text-left text-label font-medium uppercase tracking-label text-muted">
                  {block.caption}
                </caption>
              ) : null}
              {block.columns ? (
                <thead>
                  <tr>
                    {block.columns.map((c, n) => (
                      <th
                        key={n}
                        scope="col"
                        className="w-[34%] border-b border-border-control pb-3 pr-6 align-bottom text-label font-medium uppercase tracking-label text-muted last:w-auto last:pr-0"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
              ) : null}
              <tbody>
                {block.rows.map((row, n) => (
                  <tr key={n}>
                    <th
                      scope="row"
                      className="border-b border-border py-4 pr-6 align-top text-body font-medium text-ink"
                    >
                      {inline(row[0])}
                    </th>
                    {row.slice(1).map((cell, c) => (
                      <td key={c} className="border-b border-border py-4 align-top text-body text-ink-soft">
                        {inline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      // Aside. A full hairline on a sand field — the tint and the four rules do
      // the separating, so it reads as a block set aside rather than a card
      // dropped into the column.
      case "note":
        return (
          <aside key={key} className="mt-7 border border-border-control bg-surface p-6 sm:p-7">
            {block.title ? (
              <p className="text-label font-medium uppercase tracking-label text-muted">{block.title}</p>
            ) : null}
            <p className={`text-pretty text-body text-ink-soft ${block.title ? "mt-3" : ""}`}>
              {inline(block.text)}
            </p>
          </aside>
        );

      case "image":
        return (
          <figure key={key} className="mt-7">
            <img
              src={block.src}
              srcSet={block.srcSmall ? `${block.srcSmall} 900w, ${block.src} 1600w` : undefined}
              sizes="(min-width: 1024px) 67rem, 100vw"
              alt={block.alt}
              width={block.width}
              height={block.height}
              loading="lazy"
              decoding="async"
              // Cropped to 2:1 by default. Left at its natural ratio, a 3:2
              // photograph fills the full breakout column — 1066×710 at 1440 —
              // and a supporting image becomes a fold in the middle of the
              // article. 2:1 keeps it subordinate to the 21/9 banner while
              // staying a photograph rather than a strip. `aspect: "auto"`
              // opts out, for a diagram that must not be cropped.
              className={`w-full bg-surface ${
                block.aspect === "auto" ? "" : `object-cover ${block.aspect || "aspect-[2/1]"}`
              }`}
            />
            {block.caption ? (
              <figcaption className="mt-3 text-body-sm text-muted">{block.caption}</figcaption>
            ) : null}
          </figure>
        );

      default:
        return null;
    }
  });
}

export default function ArticleBody({ post }) {
  return <Blocks blocks={post.body || []} />;
}
