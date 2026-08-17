import Link from "next/link";
import InnerPage, { PageIntro } from "@/components/templates/InnerPage";
import Button from "@/components/ui/Button";
import { catalogIndex } from "@/lib/data/catalog-index";
import { categories } from "@/lib/data/home";

// Catalog hub — where the hero's "Browse the catalog" CTA lands (§6 Flow C).
// Two halves: the six part-category cards (the visual entry, shared with the
// homepage carousel) then the directory axes (the long-tail entry). Full width —
// this is an index, and the sidebar's manufacturer rail would just repeat links
// the page already carries.
export const metadata = {
  title: "Browse the Catalog",
  description:
    "Browse 2+ billion aviation, aerospace, and defense parts by category, manufacturer, part type, NSN, or standard. Quotes back within 15 minutes.",
};

export default function Page() {
  const { eyebrow, title, intro, groups, fallback } = catalogIndex;

  return (
    <InnerPage breadcrumb={[{ label: "Catalog" }]} sidebar={false}>
      <PageIntro eyebrow={eyebrow} title={title}>
        <p>{intro}</p>
      </PageIntro>

      {/* ---- Part categories — the visual entry ---- */}
      <section aria-labelledby="catalog-categories">
        <h2
          id="catalog-categories"
          className="border-b border-border-strong pb-3 text-h3 font-medium text-ink"
        >
          Part categories
        </h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c.title} className="group bg-surface">
              <Link href={c.href} className="flex h-full flex-col">
                <div className="px-6 pb-6 pt-6">
                  <h3 className="text-subhead font-medium text-ink transition-colors group-hover:text-accent">
                    {c.title}
                  </h3>
                  <p className="mt-2 text-body-sm text-muted">{c.blurb}</p>
                </div>
                <div className="mt-auto aspect-[16/10] w-full overflow-hidden border-t border-border">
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

      {/* ---- Directory axes — the long-tail entry ---- */}
      <section className="mt-14" aria-labelledby="catalog-directories">
        <h2
          id="catalog-directories"
          className="border-b border-border-strong pb-3 text-h3 font-medium text-ink"
        >
          Directories
        </h2>
        <div className="mt-6 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((g) => (
            <section key={g.title}>
              <h3 className="text-subhead font-medium text-ink">{g.title}</h3>
              <p className="mt-1.5 text-body-sm text-muted">{g.blurb}</p>
              <ul className="mt-3">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="block border-b border-border py-2 text-body-sm text-muted transition-colors duration-fast ease-out hover:text-accent"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>

      {/* ---- No dead end ---- */}
      <section className="mt-14 border-t border-border-strong pt-8">
        <h2 className="text-h3 font-medium text-ink">{fallback.heading}</h2>
        <p className="mt-3 max-w-measure text-body text-muted">{fallback.body}</p>
        <Button href={fallback.cta.href} withArrow className="mt-6">
          {fallback.cta.label}
        </Button>
      </section>
    </InnerPage>
  );
}
