import Link from "next/link";
import Icon from "@/components/ui/Icon";
import Logo from "./Logo";
import Reveal from "@/components/ui/Reveal";
import {
  site,
  footer,
  trustCallouts,
  legalDisclaimer,
  copyrightHolder,
} from "@/lib/data/site";

// Full-width forest footer — the site's closing band and its last conversion
// catch (§2 <SiteFooter> + <LegalDisclaimer>). Five tiers, hairline-ruled:
//
//   A  quick-quote band — part number in, pre-filled RFQ out
//   B  five link columns (Company · Browse · Popular Lookups · Legal · Contact)
//   C  trust callouts, hairline-separated cells (DESIGN.md §5.2)
//   D  meta — wordmark + copyright / payments
//   E  legal disclaimer
//
// Band A absorbed the former <BomUploadBanner>: that section sat directly above
// this one, on the same forest, making the same ask. One band, both entry
// points — one part, or a whole BOM.
//
// This is a SERVER component and stays one. The quote entry is a native GET
// form to /rfq/search, which <RfqPage> reads into a pre-filled <RfqForm>, so
// the footer on every route costs zero client JS and still works with
// JavaScript off — the right posture for the last element on the page.

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer data-theme="dark" className="bg-bg">
      {/* ── A · Quick quote ─────────────────────────────────────────────── */}
      <Reveal
        variant="up"
        className="container-max grid gap-x-16 gap-y-9 pb-[clamp(2.5rem,4vw,3.5rem)] pt-[clamp(3.5rem,6vw,5.5rem)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-end"
      >
        <div>
          {/* The one eyebrow in the whole footer — column titles below are
              labels, not kickers (DESIGN.md §7). */}
          <p className="eyebrow text-accent">RFQ</p>
          <h2 className="mt-4 max-w-[15ch] text-h1 font-medium text-ink">
            Need a part number quoted?
          </h2>
          <p className="mt-4 max-w-measure text-body text-muted">
            {site.sla}, from one dedicated account manager — not a queue.
          </p>
        </div>

        <div>
          <form
            action="/rfq/search"
            method="get"
            className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
          >
            <div className="min-w-0">
              <label
                htmlFor="footer-partno"
                className="block text-label font-medium uppercase tracking-label text-muted"
              >
                Part number, NSN or CAGE code
              </label>
              <div className="field-underline mt-3">
                {/* Mono prompt: this field IS a part-number field, and mono is
                    that field's face system-wide. Decorative to AT. */}
                <span aria-hidden="true" className="select-none font-mono text-body leading-none text-accent">
                  &gt;
                </span>
                <input
                  id="footer-partno"
                  name="partno"
                  type="text"
                  required
                  maxLength={64}
                  placeholder="MS21042L3"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck="false"
                  className="font-mono"
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary sm:mb-1">
              Submit RFQ
              <Icon name="arrow" size={16} />
            </button>
          </form>

          <p className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-body-sm text-muted">
            <span>Multiple parts?</span>
            <Link
              href="/instant-rfq#bom"
              className="inline-flex items-center gap-1.5 font-medium text-ink underline decoration-1 underline-offset-4 transition-colors hover:text-accent"
            >
              <Icon name="upload" size={14} className="shrink-0" />
              Upload a BOM
            </Link>
            <span>and quote every line at once.</span>
          </p>
        </div>
      </Reveal>

      {/* ── B · Link columns ────────────────────────────────────────────── */}
      {/* gap-y-8, not -10: on this project's spacing scale 10 is 5rem, which
          opened an 80px trench between stacked column groups on mobile. */}
      <div className="border-t border-border">
        <nav
          aria-label="Footer"
          className="container-max grid grid-cols-2 gap-x-8 gap-y-8 py-[clamp(2.5rem,4vw,3.5rem)] sm:grid-cols-3 lg:grid-cols-5"
        >
          {footer.columns.map((col) => (
            <div key={col.title}>
              <FooterHeading>{col.title}</FooterHeading>
              <ul className="mt-5 grid gap-1">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="footer-link">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact is the fifth column: same weight, different content. */}
          <div>
            <FooterHeading>Contact</FooterHeading>
            <address className="mt-5 grid gap-2 not-italic text-body-sm text-muted">
              <span>
                {site.address.street}
                <br />
                {site.address.city}, {site.address.state} {site.address.zip}
              </span>
              <a href={site.emailHref} className="footer-link inline-flex items-start gap-2">
                <Icon name="mail" size={14} className="mt-1 shrink-0" />
                <span className="break-all">{site.email}</span>
              </a>
              <a href={site.phoneHref} className="footer-link inline-flex items-center gap-2">
                <Icon name="phone" size={14} className="shrink-0" />
                {site.phone}
              </a>
            </address>
            <Link
              href="/contact-us"
              className="mt-4 inline-flex items-center gap-1.5 text-body-sm font-medium text-accent underline decoration-1 underline-offset-4 transition-opacity hover:opacity-80"
            >
              How are we doing? Take the survey
              <Icon name="arrowUpRight" size={13} className="shrink-0" />
            </Link>

            <div className="mt-7 border-t border-border pt-6">
              <FooterHeading>Follow</FooterHeading>
              <ul className="mt-4 grid gap-1">
                {footer.social.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="footer-link">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </nav>
      </div>

      {/* ── C · Trust callouts ──────────────────────────────────────────── */}
      <div className="border-t border-border">
        <div className="container-max py-[clamp(1.5rem,2.5vw,2.25rem)]">
          <ul className="hairline-grid sm:grid-cols-3">
            {trustCallouts.map((t) => (
              <li
                key={t}
                className="flex items-start gap-3 py-5 text-body-sm text-muted sm:px-8 sm:first:pl-0 sm:last:pr-0"
              >
                <Icon name="shield" size={16} className="mt-0.5 shrink-0 text-ink" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── D · Meta ────────────────────────────────────────────────────── */}
      <div className="border-t border-border">
        <div className="container-max flex flex-col gap-6 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
            <Logo variant="footer" />
            <p className="text-[0.8125rem] text-muted">
              © {year} {copyrightHolder}. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-micro font-medium uppercase tracking-label text-muted">
              We accept
            </span>
            {footer.payments.map((p) => (
              <span
                key={p}
                className="border border-border-control px-2.5 py-1 text-micro font-medium uppercase tracking-label text-ink"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── E · Legal ───────────────────────────────────────────────────── */}
      <div className="border-t border-border">
        <div className="container-max py-7">
          <p className="max-w-none text-[0.8125rem] leading-relaxed text-muted">
            {legalDisclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}

// Column title. Cream ink against sage links — the heading is the strong
// element and the list recedes, which is the inverse of the old footer.
// <h3> keeps the document outline unbroken: pages already own h1 + h2.
function FooterHeading({ children }) {
  return (
    <h3 className="text-label font-medium uppercase tracking-label text-ink">{children}</h3>
  );
}
