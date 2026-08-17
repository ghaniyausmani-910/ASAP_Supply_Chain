import InnerPage, { PageIntro } from "./InnerPage";
import Icon from "@/components/ui/Icon";

// Content + sidebar template (§5.4) for Quality, About ASAP, and policies.
// `commitments` renders the labelled-bullet pattern; `sections` renders
// heading + bullet groups; `certBanners` renders the hairline cert row.
export default function ContentPage({ data }) {
  return (
    <InnerPage breadcrumb={data.breadcrumb}>
      <article className="max-w-measure">
        <PageIntro title={data.title}>
          {data.lede ? <p className="text-body-lg text-ink-soft">{data.lede}</p> : null}
        </PageIntro>

        {data.commitments && (
          <ul className="grid gap-px border border-border bg-border">
            {data.commitments.map((c) => (
              <li key={c.label} className="grid gap-1 bg-bg p-5 sm:grid-cols-[220px_1fr] sm:gap-6">
                <div className="flex items-center gap-2.5">
                  <Icon name="check" size={18} className="shrink-0 text-accent" />
                  <h2 className="text-subhead font-medium text-ink">{c.label}</h2>
                </div>
                <p className="text-body text-muted">{c.body}</p>
              </li>
            ))}
          </ul>
        )}

        {data.sections && (
          <div className="grid gap-10">
            {data.sections.map((s) => (
              <section key={s.heading}>
                <h2 className="text-h3 font-medium text-ink">{s.heading}</h2>
                <ul className="mt-4 grid gap-3">
                  {s.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-body text-muted">
                      <Icon name="chevronRight" size={16} className="mt-1 shrink-0 text-accent" />
                      {b}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        {data.certBanners && (
          <div className="mt-10">
            <h2 className="text-label font-medium uppercase tracking-label text-muted">Certifications</h2>
            <ul className="mt-4 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2">
              {data.certBanners.map((c) => (
                <li key={c} className="flex items-center gap-3 bg-surface p-5">
                  <Icon name="shield" size={20} className="shrink-0 text-accent" />
                  <span className="text-body font-medium text-ink">{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </InnerPage>
  );
}
