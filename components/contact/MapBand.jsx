import Icon from "@/components/ui/Icon";
import Reveal from "@/components/ui/Reveal";
import { site } from "@/lib/data/site";

// Full-bleed map band — the contact page's rhythm break (same slot and
// proportions the facility photograph used to occupy), showing where the
// Anaheim headquarters actually sits rather than a picture of its facade.
//
// This is the one place the site accepts a third-party frame. The audit's
// objection to embeds (§7.2.9) stands everywhere else; here the map IS the
// content, so the frame is lazy-loaded — it costs nothing until a visitor
// scrolls to it — and nothing else on the page depends on it.
//
// Raw Google tiles are too saturated for the cream/forest palette, so the frame
// is desaturated and warmed slightly. The filter is deliberately mild: push it
// further and the street labels stop being readable, which defeats the point.

const { street, city, state, zip } = site.address;
const fullAddress = `${street}, ${city}, ${state} ${zip}`;

const embedSrc = `https://www.google.com/maps?q=${encodeURIComponent(fullAddress)}&z=15&output=embed`;
const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(fullAddress)}`;

export default function MapBand() {
  return (
    <Reveal
      variant="fade"
      as="section"
      className="relative bg-[var(--forest-900)]"
      aria-labelledby="map-band"
    >
      <figure className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
        <iframe
          src={embedSrc}
          title={`Map showing the ASAP Supply Chain headquarters at ${fullAddress}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0 [filter:saturate(0.45)_contrast(1.02)_sepia(0.12)]"
        />

        {/* Bottom scrim only, matching <PhotoBand> — the map stays legible
            above it while the caption keeps its cream-on-forest contrast. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[rgba(7,44,44,0.95)] via-[rgba(7,44,44,0.6)] to-transparent sm:h-[48%] sm:from-[rgba(7,44,44,0.92)] sm:via-[rgba(7,44,44,0.42)]"
        />

        {/* pointer-events-none on the wrapper so the caption never swallows the
            drag/zoom gestures belonging to the map; the link opts back in. */}
        <figcaption className="container-max pointer-events-none absolute inset-x-0 bottom-0 pb-6 sm:pb-8">
          <p
            id="map-band"
            className="max-w-measure text-balance text-subhead font-medium text-cream-100 sm:text-h3"
          >
            One facility, Anaheim, California — every order is picked, inspected, and shipped from
            it.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2">
            <p className="font-mono text-body-sm text-sage-300">{fullAddress}</p>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto inline-flex items-center gap-1.5 text-micro uppercase tracking-label text-cream-100 underline underline-offset-4 hover:text-accent"
            >
              Get directions
              <Icon name="arrowUpRight" size={14} />
            </a>
          </div>
        </figcaption>
      </figure>
    </Reveal>
  );
}
