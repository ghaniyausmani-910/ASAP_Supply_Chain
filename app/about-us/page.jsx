import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import CertBadges from "@/components/chrome/CertBadges";
import Band from "@/components/sections/Band";
import SplitHero from "@/components/sections/SplitHero";
import PhotoBand from "@/components/sections/PhotoBand";
import SectionHead from "@/components/sections/SectionHead";
import HairlineCells from "@/components/sections/HairlineCells";
import Leadership from "@/components/about/Leadership";
import ValuePanel from "@/components/about/ValuePanel";
import { aboutPage as data } from "@/lib/data/pages";

export const metadata = {
  title: "About ASAP Supply Chain",
  description:
    "An accessible one-stop purchasing platform for civil and defense aviation — AS9120B certified, 99.6 PPIRS, and a firm commitment to verified, traceable sourcing.",
};

// Band rhythm (DESIGN.md §5.1): cream → photograph → cream → forest → cream →
// sand. The page never runs two identical tones together, and it deliberately
// does not end on forest — the footer is already a dark band making the
// conversion ask, and stacking two reads as one slab (§5.3).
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

      {/* Eager: at or just below the fold on common viewports, so it's the LCP
          candidate — lazy-loading it would delay the paint. */}
      <PhotoBand {...data.facility} priority />

      <Band tone="cream" tight>
        <SectionHead title={data.capabilities.title} id="capabilities">
          <p>{data.capabilities.lede}</p>
        </SectionHead>
        <HairlineCells items={data.capabilities.cells} className="mt-9" />
      </Band>

      {/* Heading, lede, and the scroll arrows live inside <Leadership> — the
          arrows only exist when the roster overflows a row, so the component
          that knows that has to own the header row too. The band itself is
          conditional: an empty roster must take its dark band with it rather
          than leave a bare forest stripe in the page rhythm (§5.1). */}
      {data.leadership.people.length > 0 && (
        <Band tone="forest" aria-labelledby="leadership">
          <Leadership {...data.leadership} />
        </Band>
      )}

      {/* Cream, not sand: with the stats band gone this is the last band before
          the cert marquee, which is itself a sand field — two sand bands in a
          row would read as one (§5.1).
          <ValuePanel> owns its own heading because the heading, the list, and
          the photograph share one grid — the list has to bottom-align with the
          foot of the photo panel, which a separate <SectionHead> can't do. */}
      <Band tone="cream">
        <ValuePanel {...data.values} />
      </Band>

      <CertBadges />
    </>
  );
}
