import Link from "next/link";
import InnerPage, { PageIntro } from "@/components/templates/InnerPage";

export const metadata = { title: "Sitemap", description: "Every section of ASAP Supply Chain in one place." };

const GROUPS = [
  { title: "Company", links: [["Home", "/"], ["About ASAP", "/about-us"], ["Quality", "/quality"], ["Blog", "/blog"], ["Contact Us", "/contact-us"]] },
  { title: "Convert", links: [["Instant RFQ", "/instant-rfq"], ["AOG Services", "/aog"], ["Request a Quote", "/rfq/search"], ["RFQ Cart", "/cart"], ["Search", "/search?q=connector"]] },
  { title: "Aviation", links: [["Manufacturers", "/aviation/manufacturer"], ["Part Types", "/aviation/part-type"], ["Bearings", "/aviation/bearings"], ["Fasteners", "/aviation/fasteners"], ["AS Standard Parts", "/aviation/as-standard-parts"], ["BAC Standard Parts", "/aviation/bac-standard-parts"], ["MS Standard Parts", "/aviation/ms-standard-parts"], ["NAS Standard Parts", "/aviation/nas-standard-parts"]] },
  { title: "Connector", links: [["Manufacturers", "/connector/manufacturer"], ["Part Types", "/connector/part-type"]] },
  { title: "NSN", links: [["Parts by FSC", "/nsn/fscs"], ["CAGE Codes", "/nsn/cage-codes"], ["NIIN Lookup", "/niin-lookup"], ["Manufacturers", "/nsn/manufacturer"], ["Part Types", "/nsn/part-type"], ["Parts by NIIN", "/nsn/niin-parts"], ["Parts by NSN", "/nsn/nsn-parts"]] },
  { title: "Part Categories", links: [["Connectors & Backshells", "/category/connectors-backshells"], ["Fasteners & Hardware", "/category/fasteners-hardware"], ["Bearings & Bushings", "/category/bearings-bushings"], ["Circuit Breakers & Switches", "/category/circuit-breakers-switches"], ["Avionics & Instruments", "/category/avionics-instruments"], ["NSN & Standard Parts", "/category/nsn-standard-parts"]] },
  { title: "Catalogs", links: [["Browse the Catalog", "/catalog"], ["Military Aviation", "/military-aviation"], ["Hot Stock Parts", "/top-aircraft-parts"], ["Backshell Adapter Parts", "/aircraft-backshell-adapter-parts"], ["Refueler Parts", "/aircraft-refueler-parts"], ["Rubstrip Parts", "/aircraft-rubstrip-parts"]] },
];

export default function Page() {
  return (
    <InnerPage breadcrumb={[{ label: "Sitemap" }]} sidebar={false}>
      <PageIntro eyebrow="Index" title="Sitemap">
        <p>Every template and surface in the redesign shell.</p>
      </PageIntro>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {GROUPS.map((g) => (
          <section key={g.title}>
            <h2 className="border-b border-border-strong pb-2 text-subhead font-medium text-ink">{g.title}</h2>
            <ul className="mt-2">
              {g.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="block border-b border-border py-2 text-body-sm text-muted hover:text-accent">{label}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </InnerPage>
  );
}
