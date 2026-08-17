import InnerPage, { PageIntro } from "./InnerPage";

// Lightweight legal / policy template. Placeholder body copy — the real policy
// text is client-supplied (Phase 2). Kept so no footer link ever dead-ends.
export default function LegalPage({ title, intro }) {
  return (
    <InnerPage breadcrumb={[{ label: title }]} sidebar={false}>
      <article className="max-w-measure">
        <PageIntro eyebrow="Legal" title={title}>
          <p>{intro}</p>
        </PageIntro>
        <div className="grid gap-5 text-body text-muted">
          <p>This page is a placeholder in the redesign shell. The authoritative {title.toLowerCase()} text will be supplied by ASAP Semiconductor LLC and inserted here in Phase 2.</p>
          <p>For questions in the meantime, contact <a href="mailto:sales@asap-supplychain.com" className="text-accent underline">sales@asap-supplychain.com</a> or call +1-714-705-4780.</p>
        </div>
      </article>
    </InnerPage>
  );
}
