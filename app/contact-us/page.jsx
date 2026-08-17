import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import CertBadges from "@/components/chrome/CertBadges";
import Reveal from "@/components/ui/Reveal";
import Band from "@/components/sections/Band";
import ContactChannels from "@/components/contact/ContactChannels";
import ContactForm from "@/components/contact/ContactForm";
import MapBand from "@/components/contact/MapBand";
import { contactPage as data } from "@/lib/data/pages";

export const metadata = {
  title: "Contact Us",
  description:
    "Reach the ASAP Supply Chain team in Anaheim, CA. Response within 15 minutes during business hours — or submit an RFQ for the fastest quote.",
};

// Contact leads with the direct channels, not the form. A buyer with a
// grounded aircraft should reach a phone number before they reach a text area;
// the form is for everything that isn't urgent (PRODUCT.md — AOG desks).
export default function Page() {
  return (
    <>
      <Breadcrumbs items={data.breadcrumb} />

      {/* Form and direct channels share one band rather than stacking as two.
          The channels are the "don't make me fill in a form" escape hatch, so
          they belong in peripheral vision WHILE the form is being read — a
          buyer who realises mid-message that they should just call shouldn't
          have to scroll back up to find the number.

          Not sticky: three stacked cells plus their heading run close to the
          height of a laptop viewport, so pinning them would strand the last
          cell off-screen for as long as the column was stuck. Below lg the
          column drops under the form, where it reads as the fallback it is. */}
      <Band tone="cream" tight aria-labelledby="message">
        {/* The channel column is capped at 480px rather than taking a fixed
            fraction: past that width the cells just stretch their two-line body
            copy, so every pixel beyond it is better spent on the form. Below
            the cap it falls back to 40% so the column still shrinks in
            proportion instead of crowding the form at the lg breakpoint. */}
        <div className="grid gap-x-[var(--gutter)] gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,min(480px,40%))]">
          <div className="min-w-0">
            {/* h1, not h2: with the hero gone this is the page's only
                top-level heading, and a page with no h1 is a real defect for
                both screen readers and search. The h2 type scale is kept —
                the change is semantic, not visual. */}
            <Reveal variant="up">
              <h1 id="message" className="text-balance text-h2 font-medium text-ink">
                Send us a message
              </h1>
            </Reveal>
            <Reveal variant="up" delay={80}>
              <p className="mt-5 max-w-measure text-pretty text-body-lg text-muted">
                For anything that isn&rsquo;t a specific part number — accounts, documentation,
                supplier enquiries, or compliance paperwork.
              </p>
            </Reveal>
            <Reveal variant="up" delay={140} className="mt-10">
              <ContactForm />
            </Reveal>
          </div>

          {/* Unheaded on purpose — each cell names its own route, so a heading
              over them was labelling the obvious. The aria-label keeps the
              landmark named for screen readers without putting type on screen. */}
          <aside className="min-w-0 self-start" aria-label="Direct contact channels">
            <ContactChannels channels={data.channels} stacked />
          </aside>
        </div>
      </Band>

      {/* The map closes the page rather than interrupting it: channels, then
          the form, then where to find us. */}
      <MapBand />

      <CertBadges />
    </>
  );
}
