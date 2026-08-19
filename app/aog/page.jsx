import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import CertBadges from "@/components/chrome/CertBadges";
import Band from "@/components/sections/Band";
import SectionHead from "@/components/sections/SectionHead";
import HairlineCells from "@/components/sections/HairlineCells";
import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/ui/Icon";
import AogForm from "@/components/aog/AogForm";
import { aogPage as data } from "@/lib/data/pages";
import { site } from "@/lib/data/site";

export const metadata = {
  title: "AOG Services: Aircraft on Ground Parts Support",
  description:
    "Aircraft on ground? The ASAP AOG desk is staffed 24/7 × 365 with a first response inside 15 minutes. Send your request or call +1-714-705-4780.",
};

// Band rhythm (DESIGN.md §5.1): forest → sand → cream → sand (CertBadges).
// Alternating throughout, and the page does not end on forest — the footer is
// already a dark band making a conversion ask (§5.3).
//
// The hero deliberately breaks one house rule: its top padding is well under
// --section-py. Every other page opens with rhythm; this one opens with a form,
// because the reader has an aircraft that is not flying and the argument of the
// page is that the request can be made without scrolling for it.
export default function Page() {
  return (
    <>
      <Breadcrumbs items={data.breadcrumb} />

      {/* data-surface="band": the AOG form's fields sit directly on forest, not
          on a pine panel, so their fill lifts off the surface instead of
          recessing into it — forest is too near-black to recess into. See the
          measured table beside --color-field-fill in tokens.css. */}
      <section
        data-theme="dark"
        data-surface="band"
        className="bg-bg pb-section pt-[clamp(2rem,4vw,3.25rem)]"
      >
        <div className="container-max">
          {/* Asymmetric, and the narrower column holds the form — the reverse
              of the usual hero, where the content column is the wide one. The
              form is capped at 34rem because past that the two-up field rows
              stretch into runway-length inputs for a five-character ZIP.

              Source order is copy → form → spec strip, which is the order the
              stacked layout wants: the strip is reassurance, not action, and
              sitting between the headline and the form it pushed the first
              input a screen and a half down a phone. Explicit grid placement
              puts it back under the headline from lg up, where the form has
              its own column and the strip costs the form nothing. Nothing in
              the strip is focusable, so the reordering can't desync tab order
              from what is on screen. */}
          <div className="grid gap-x-[var(--gutter)] gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:gap-y-10">
            <div className="lg:col-start-1 lg:row-start-1 lg:pr-6">
              {/* The one piece of red on the page, and it is a status light
                  rather than a control: red is literal here (aircraft on
                  ground) and spending it twice would spend it entirely.
                  The pulse is decorative — the words say "staffed now". */}
              <Reveal variant="up">
                <p className="flex items-center gap-2.5 text-label font-medium uppercase tracking-label text-ink">
                  <span aria-hidden="true" className="status-dot" />
                  {data.hero.status}
                </p>
              </Reveal>

              <Reveal variant="up" delay={60}>
                <h1 className="mt-5 text-balance text-h1 font-medium text-ink">{data.hero.title}</h1>
              </Reveal>

              <Reveal variant="up" delay={120}>
                <p className="mt-5 max-w-measure text-pretty text-body-lg text-muted">{data.hero.lede}</p>
              </Reveal>

              {/* The phone number IS the button — set at heading scale rather
                  than wrapped in one. A red CTA here would be a second red
                  element competing with the status light, and a ghost button
                  would make the fastest route on the page look like the
                  secondary action it is not. */}
              <Reveal variant="up" delay={180} className="mt-9">
                <p className="text-micro uppercase tracking-label text-muted">{data.hero.callLabel}</p>
                <a
                  href={site.phoneHref}
                  className="group mt-2.5 inline-flex items-center gap-3 py-1 text-h2 font-medium tracking-heading text-ink transition-colors hover:text-accent"
                >
                  <Icon name="phone" size={26} className="shrink-0 text-accent" />
                  <span className="underline decoration-[color:var(--color-border-control)] decoration-1 underline-offset-[7px] transition-colors group-hover:decoration-current">
                    {site.phone}
                  </span>
                </a>
              </Reveal>

            </div>

            {/* No <Reveal> on this column on purpose. It is the conversion, and
                DESIGN.md §6 is explicit that reveals may only enhance an
                already-visible default — a form that fades in is a form that
                is missing on a headless render or a blocked-script network,
                which is exactly the audience this page serves. */}
            <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
              <div className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 border-b border-border pb-4">
                <h2 id="aog-form-heading" className="text-h3 font-medium text-ink">
                  {data.form.title}
                </h2>
                <p className="text-micro uppercase tracking-label text-muted">
                  <span className="text-[color:var(--color-required)]">*</span> Required
                </p>
              </div>
              <div className="mt-6">
                <AogForm headingId="aog-form-heading" />
              </div>
            </div>

            {/* Last in source, under the headline from lg up. `self-end` rather
                than start: the left column runs ~150px shorter than the form,
                and parking the strip at the top of its row left that difference
                as a hole between the phone number and the strip. Dropped to the
                foot of the row it shares a baseline with the submit button, and
                the same empty space reads as the band breathing. */}
            <Reveal variant="up" delay={240} className="lg:col-start-1 lg:row-start-2 lg:self-end lg:pr-6">
              <dl className="grid gap-px border-t border-border bg-border sm:grid-cols-3">
                {data.hero.meta.map((m) => (
                  <div key={m.label} className="bg-bg pr-4 pt-5 sm:[&:not(:first-child)]:pl-6">
                    <dt className="text-micro uppercase tracking-label text-muted">{m.label}</dt>
                    <dd className="mt-2 text-subhead font-medium text-ink">{m.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* One cream section: the capability claims and the "just call us" catch
          are the same argument, and splitting them across a sand band and a
          cream one made the page read as two thin sections instead of one
          complete one. Cream also keeps the cell grid honest — the cells paint
          their own cream background, so on sand they read as floating tiles,
          and on cream they read as the hairline grid they are (DESIGN.md §5.2).

          Rhythm still alternates with the sand cert marquee that follows, and
          the page still does not end on forest (§5.3). */}
      <Band tone="cream" aria-labelledby="aog-support">
        <SectionHead title={data.support.title} id="aog-support">
          <p>{data.support.lede}</p>
        </SectionHead>
        {/* Hairline cells, not the icon-above-heading feature row the source
            page uses — that grid is in PRODUCT.md's anti-references, and the
            claims read stronger as text than as a clock glyph. */}
        <HairlineCells items={data.support.cells} min="248px" className="mt-10" />

        {/* The catch for anyone who read the section instead of acting on it.
            h3 under the section's h2, not a second h2: at display size it
            competed with the heading above and the band went back to reading
            as two sections sharing a background. The rule and the extra space
            do the separating instead.

            Two columns rather than justify-between: pushed to opposite ends of
            a 1280px container the number floated so far from the question that
            they stopped reading as one sentence. A fixed second column keeps
            the answer next to the ask at every width. */}
        <Reveal
          variant="up"
          className="mt-16 grid gap-x-[var(--gutter)] gap-y-5 border-t border-border-strong pt-9 sm:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] sm:items-baseline"
        >
          <div>
            <h3 className="text-balance text-h3 font-medium text-ink">{data.escalate.title}</h3>
            <p className="mt-2.5 max-w-measure text-pretty text-body text-muted">{data.escalate.body}</p>
          </div>
          <a
            href={site.phoneHref}
            // min-h, not padding: at --fs-h3 the link's own box came to 34px,
            // under the 44px target floor (2.5.8), and this is a number people
            // tap on a phone while standing on a ramp.
            className="group inline-flex min-h-[44px] items-center gap-3 justify-self-start py-1 text-h3 font-medium text-ink transition-colors hover:text-accent"
          >
            <Icon name="phone" size={20} className="shrink-0 text-accent" />
            <span className="underline decoration-[color:var(--color-border-control)] decoration-1 underline-offset-[6px] transition-colors group-hover:decoration-current">
              {site.phone}
            </span>
          </a>
        </Reveal>
      </Band>

      <CertBadges />
    </>
  );
}
