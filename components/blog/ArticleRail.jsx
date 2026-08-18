import Link from "next/link";
import Icon from "@/components/ui/Icon";
import ArticleToc from "@/components/blog/ArticleToc";
import { site } from "@/lib/data/site";

// The article's narrow left rail: table of contents + one conversion catch.
//
// It replaces the old <BlogSidebar>, which put a search field whose state
// nothing read and six category "links" that were <span>s next to the prose —
// a column of controls that did not work, competing with the article for the
// same attention.
//
// This rail is the page's ONLY accent CTA. DESIGN.md §5.5 gives an inner page
// one, normally owned by the hero; on an article the hero's job is to be read,
// so the ask moves here and stays quiet: a label, one line, one button.

// Rendered twice per page at mutually exclusive breakpoints — in this rail from
// lg up, and in the article's sand end-cap below it (see app/blog/[slug]/page.jsx).
// Both hosts supply their own surface, so this draws no box of its own: in the
// rail a filled panel would be a card inside a column, and in the end-cap it
// would be a sand panel on a sand band.
export function ArticleRfq({ className = "", fullWidthButton = false }) {
  return (
    <div className={className}>
      <p className="eyebrow">Sourcing this part?</p>
      <p className="mt-3 max-w-measure text-body-sm text-ink-soft">
        Send the part number, NSN, or CAGE code. Quotes come back inside 15 minutes, 24/7 × 365.
      </p>
      <Link
        href="/instant-rfq"
        className={`btn btn-primary mt-5 ${fullWidthButton ? "w-full sm:w-auto" : "w-full"}`}
      >
        Submit an RFQ
        <Icon name="arrow" size={15} className="shrink-0" />
      </Link>
      <p className="mt-4 text-body-sm text-muted">
        Or call{" "}
        <a
          href={site.phoneHref}
          className="text-ink underline decoration-border-control decoration-1 underline-offset-[3px] transition-colors duration-fast ease-out hover:decoration-ink"
        >
          {site.phone}
        </a>
      </p>
    </div>
  );
}

export default function ArticleRail({ headings = [] }) {
  // <ArticleToc> renders nothing under two headings (a one-item contents list is
  // a link, not a contents list), so the rule and the offset that separate the
  // RFQ block from it are conditional too — otherwise a short post gets a rail
  // opening on a stray hairline.
  const hasToc = headings.length >= 2;
  return (
    // self-start so the sticky child has room to travel — a stretched grid item
    // is as tall as the article and sticky has nowhere to stick.
    <div className="lg:sticky lg:top-[132px] lg:self-start">
      <ArticleToc headings={headings} />
      <ArticleRfq
        className={`hidden lg:block ${hasToc ? "mt-9 border-t border-border-control pt-6" : ""}`}
      />
    </div>
  );
}
