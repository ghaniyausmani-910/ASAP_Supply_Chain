import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import Button from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import Band from "@/components/sections/Band";
import SplitHero from "@/components/sections/SplitHero";
import PhotoBand from "@/components/sections/PhotoBand";
import SectionHead from "@/components/sections/SectionHead";
import { qualityPage as data } from "@/lib/data/pages";

export const metadata = {
  title: "Our Quality Assurance Policies",
  description:
    "AS9120B, ISO 9001:2015, and FAA AC 00-56B, with a 32-point inspection, counterfeit-prevention compliance, and full supply-chain traceability.",
};

// Transparent 1x1 GIF. The <img> that no <source> matches falls back to this,
// so the half of each photograph pair that is not laid out costs zero bytes.
const BLANK =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// Band rhythm (DESIGN.md §5.1): cream → photograph → sand → cream. Alternating
// throughout, and the page closes on cream rather than a forest band, because the
// footer is already forest and makes the conversion ask (§5.3).
//
// It also does NOT close on <CertBadges> the way about-us / aog / contact-us do.
// That marquee carries the same six marks now sitting in the standards grid
// below, so on this one page it would show every credential twice.
export default function Page() {
  return (
    <>
      <Breadcrumbs items={data.breadcrumb} />

      <SplitHero
        title={data.hero.title}
        lede={data.hero.lede.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      />

      {/* Eager: this sits at or just below the fold on common viewports, so it
          is the LCP candidate — lazy-loading it would delay the paint. The band
          also carries the video (data.inspection.video), and this still is what
          holds it whenever the film is not running, so the priority hint is doing
          more work here than on a plain photographic band, not less.

          16:9 for both halves: the player is 16:9 and would letterbox itself
          inside the default 21:9 strip, and the still is a frame of the same film,
          so the band crops neither of them. Which is also why there is no
          objectPosition — at one ratio there is nothing to position. */}
      <PhotoBand {...data.inspection} priority aspect="aspect-[16/9]" />

      {/* "Quality:" — a hover accordion beside one full-height
          photograph, placed here rather than after the standards grid
          because the photo caption above already ends on "32-point inspection ·
          certificate of conformance · country of origin", which is the promise
          this band spells out. The accreditations below then read as the audited
          backing for it instead of as the page's whole argument.

          Seven commitments, the first open at rest; hovering or focusing any row
          opens it and closes the one that was open, and the panel changes with it.

          The mechanics — why there is no JavaScript in it, why the panel
          cross-fades rather than wiping, why the rows are focusable, and how the
          620px height is derived from the copy rather than picked — are documented
          on the .commit-* block in app/globals.css.

          Below lg there is no panel: each row carries its own photograph in flow,
          because one shared image driven by hover says nothing on a touch device. */}
      <Band tone="sand" aria-labelledby="commitments">
        <SectionHead title={data.commitments.title} id="commitments">
          <p>{data.commitments.lede}</p>
        </SectionHead>

        {/* 1fr / 0.82fr is set from the photograph, not the text: 0.62fr puts the
            panel at 800px in a 1920 viewport (1776px of available track / 1.82),
            which is the brief. Everything else follows from it — the columns are
            proportional, so the panel shrinks with the viewport rather than
            squeezing the text at narrow widths the way a fixed 680px would.

            THE COST, MEASURED. The longest claim is 115 characters and needs 789px
            to hold one line at --fs-body-sm. The text column is
            (container - gutter) / 1.82, which clears 789px only from about a
            1578px viewport up — so the copy is one line at 1600 and 1920, and the
            two longest claims wrap to two lines at 1440 and below. Each widening
            of the panel has cost text column: 0.45fr held one line from ~1257px,
            0.62fr from ~1405px, and this from ~1578px. Two lines is a graceful
            failure, not a broken one: the open row is sized for two (see the
            heights note in globals.css) and nothing clips, which is also why the
            body is not whitespace-nowrap. */}
        <div className="commit-stage mt-10 lg:mt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)] lg:gap-x-[var(--gutter)]">
          <ul className="commit-list border-t border-border">
            {data.commitments.cells.map((c) => (
              <li
                key={c.photo.slug}
                className="commit-row border-b border-border py-4 lg:py-5"
                // Focusable so the accordion opens without a pointer. The stop
                // earns itself here because it reveals the body; see the CSS.
                tabIndex={0}
              >
                {/* In-flow photograph, below lg only. <picture> with a `media`
                    gate rather than two plain <img> tags: the copy that is not
                    laid out has no distance-to-viewport for the lazy-load
                    heuristic to measure, and Chrome resolves that by fetching it
                    immediately — so a bare display:none twin would download the
                    whole second set. Gating on `media` and pointing the fallback
                    at a 1x1 GIF makes the unused half free. (Same reasoning, and
                    the same measurement, as components/about/ValuePanel.jsx.) */}
                <picture className="mb-5 block lg:hidden">
                  <source
                    media="(max-width: 1023.98px)"
                    srcSet={`/images/company/values-${c.photo.slug}-640.jpg 640w, /images/company/values-${c.photo.slug}-1000.jpg 1000w`}
                    sizes="100vw"
                  />
                  <img
                    src={BLANK}
                    width={640}
                    height={640}
                    alt={c.photo.alt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[3/2] w-full object-cover sm:aspect-[2/1]"
                  />
                </picture>

                {/* Label in ink, body beneath it.

                    The body was 15px/regular/muted, which sat below this project's
                    own floor for body copy (DESIGN.md §8 non-negotiables: body text
                    >= 16px) and only cleared AA on sand by 0.2. It is now
                    16px/medium/ink-soft — size, weight and contrast all raised.
                    The label moved from --fs-subhead to --fs-h3 at the same time,
                    not as decoration: a 16px/500 body directly under a 17px/500
                    label is the same type twice, and the hierarchy needed the gap
                    back.

                    The body is set to hold ONE line at lg and up. max-w-none is
                    doing real work: the token layer puts a global
                    `p { max-width: var(--measure) }` on every paragraph, which is
                    68ch — 594px here — so the longer claims wrapped even in a
                    904px column. Dropping to no cap is what lets them run on. Deliberately NOT whitespace-nowrap
                    — if a line ever outgrows the column, wrapping is the safe
                    failure and overflowing the band is not. The longest claim is
                    115 characters, which is what sizes the text column; see the
                    stage grid above. */}
                <h3 className="text-h3 font-medium text-ink">{c.label}</h3>
                <p className="commit-body mt-2.5 max-w-none text-body font-medium text-ink-soft">{c.body}</p>
              </li>
            ))}
          </ul>

          {/* Forest behind the stack, the same field PhotoBand sits a photograph
              on, so the cross-fade seam is never a bright flash.

              The frames are the `-wide-` set, cut at 800x620 — the panel's exact
              box at the 1920 reference, so object-cover discards nothing there and
              the framing chosen in the crop is the framing that ships. They
              replaced a 4:5 portrait set that was built when this panel was tall
              and narrow; against a 1.29:1 box that was losing ~38% off the top and
              bottom, which showed up as empty wall above and bodies sliced off
              below. Each crop's vertical window was placed on its own subject, not
              centred by default.

              aria-hidden with alt="": at lg this panel duplicates the photographs
              that the rows carry below lg, it is driven by a pointer, and the
              sentence beside it carries the whole claim. The in-flow copies below
              lg are the ones that carry real alt text. */}
          <div
            aria-hidden
            className="commit-panel relative hidden overflow-hidden bg-[var(--forest-900)] lg:block"
          >
            {data.commitments.cells.map((c) => (
              <picture key={c.photo.slug} className="contents">
                <source
                  media="(min-width: 1024px)"
                  srcSet={`/images/company/values-${c.photo.slug}-wide-800.jpg 800w, /images/company/values-${c.photo.slug}-wide-1400.jpg 1400w`}
                  sizes="(min-width: 1920px) 800px, 42vw"
                />
                <img
                  src={BLANK}
                  width={800}
                  height={620}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="commit-frame"
                />
              </picture>
            ))}
          </div>
        </div>
      </Band>

      <Band tone="cream" aria-labelledby="standards">
        <div className="grid gap-x-[var(--gutter)] gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <Reveal variant="up">
              <h2 id="standards" className="text-balance text-h2 font-medium text-ink">
                {data.standards.title}
              </h2>
            </Reveal>
            <Reveal variant="up" delay={80}>
              <p className="mt-5 max-w-measure text-pretty text-body text-muted">
                Each accreditation below is current and independently audited. Certificates are
                available on request with any quote.
              </p>
            </Reveal>
            <Reveal variant="up" delay={140} className="mt-8">
              <Button href="/contact-us" variant="ghost">
                Request certificates
              </Button>
            </Reveal>
          </div>

          {/* A definition list, not a badge wall — every credential carries its
              own sentence explaining what it actually guarantees
              (PRODUCT.md anti-reference: "badge walls with no substance"). */}
          <dl className="hairline-cells sm:grid-cols-2">
            {data.standards.items.map((s, i) => (
              <Reveal
                key={s.name}
                variant="up"
                delay={Math.min(i, 4) * 60}
                className="bg-bg p-6"
              >
                {/* The mark sits above the label rather than beside it: these
                    are detailed seals, and at the size a side-by-side column
                    allows they stop being readable. Stacking lets each one keep
                    its tuned width (logoW) while the sentence below keeps the
                    full cell measure.

                    Fixed box height so the differing logoW values still sit on
                    one baseline grid across the six cells, and alt is empty
                    because the <dt> underneath carries the label — announcing
                    the mark too would just read the name twice. */}
                <div className="mb-5 flex h-[5.5rem] items-center">
                  <img
                    src={`/images/certifications/${s.logo}`}
                    alt=""
                    width={s.logoW}
                    height={s.logoW}
                    loading="lazy"
                    decoding="async"
                    style={{ width: s.logoW }}
                  />
                </div>
                <dt className="text-subhead font-medium text-ink">{s.name}</dt>
                <dd className="mt-2 text-body-sm text-muted">{s.body}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </Band>
    </>
  );
}
