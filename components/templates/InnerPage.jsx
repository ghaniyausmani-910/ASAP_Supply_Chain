import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import PageSidebar from "@/components/chrome/PageSidebar";
import CertBadges from "@/components/chrome/CertBadges";

// Inner-page shell (§5.4). Breadcrumb + main column + optional right rail, then
// the shared cert strip and the footer (the footer is in the root layout, and
// its quick-quote band now carries the BOM upload CTA that used to sit here).
// `sidebar={false}` gives a full-width page (e.g. the FSC taxonomy table);
// `sidebarCredentials={false}` keeps the rail but drops its dark credential block.
export default function InnerPage({
  breadcrumb = [],
  sidebar = true,
  sidebarCredentials = true,
  children,
}) {
  return (
    <>
      <Breadcrumbs items={breadcrumb} />
      {/* Asymmetric padding on purpose: the breadcrumb bar already reads as the
          page's top edge, so full section rhythm above the title (5–7.5rem) just
          opened a hole. The bottom keeps the section rhythm — that gap separates
          the content from the cert strip, where it's doing real work. */}
      <div className="container-max pb-10 pt-7 sm:pb-12 sm:pt-8">
        {sidebar ? (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
            <div className="min-w-0">{children}</div>
            <PageSidebar credentials={sidebarCredentials} />
          </div>
        ) : (
          <div className="min-w-0">{children}</div>
        )}
      </div>
      <CertBadges />
    </>
  );
}

// SEO intro block above a table/directory (§5 <PageIntro> / <SeoContentBlock>).
export function PageIntro({ eyebrow, title, children }) {
  return (
    <header className="mb-8">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h1 className="mt-2 text-h1 font-medium text-ink">{title}</h1>
      {children ? <div className="mt-4 max-w-measure text-body text-muted">{children}</div> : null}
    </header>
  );
}
