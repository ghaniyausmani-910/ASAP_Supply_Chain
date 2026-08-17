// Content for the banded inner pages — About ASAP, Quality, Contact.
//
// Copy discipline (PRODUCT.md "Brand Personality"): plain nouns, real numbers,
// commitments we can be held to. Every claim here already appears in the audit
// or the certification record; nothing was invented to fill a slot. The retired
// "no China sourcing" claim is deliberately absent — origin transparency and
// supplier vetting carry that ground instead.

import { site } from "./site";

/* ==========================================================================
   ABOUT ASAP
   ========================================================================== */

export const aboutPage = {
  breadcrumb: [{ label: "About ASAP" }],

  hero: {
    title: "An independent source for new, obsolete, and hard-to-find parts",
    lede: [
      "ASAP Supply Chain is the aviation, aerospace, and defense arm of ASAP Semiconductor — a one-stop purchasing platform serving civil and defense programs across aviation, commercial, and marine industries.",
      "We combine information-logistics catalogs with a vetted supplier network, so a part number, an NSN, or a CAGE code all lead to the same place: a priced, traceable answer.",
    ],
  },

  facility: {
    src: "/images/company/facility-exterior-1600.jpg",
    srcSmall: "/images/company/facility-exterior-900.jpg",
    width: 1600,
    height: 1066,
    alt: "The ASAP Semiconductor facility on South Sunkist Street in Anaheim, California, with both receiving bays open.",
    caption: "Every order is picked, inspected, packed, and shipped from our own Anaheim facility.",
    captionMeta: `${site.address.street} · ${site.address.city}, ${site.address.state} ${site.address.zip}`,
  },

  capabilities: {
    title: "One catalog, searchable on every axis a buyer actually uses",
    lede: "Procurement teams rarely arrive with the same identifier twice. The catalog is indexed so that whichever code you hold is enough to start.",
    cells: [
      {
        label: "Cross-reference any code",
        body: "CAGE, NSN, NIIN, FSC, part type, aircraft type, mil-spec, and FAA standard — every axis resolves into the same catalog.",
      },
      {
        label: "AOG and mission-critical",
        body: "Grounded-aircraft requests move to the front of the queue with the need-by window set to immediate.",
      },
      {
        label: "Instant competitive quotes",
        body: "Submit a part number and get an interactive online quote back within 15 minutes, 24/7 × 365.",
      },
      {
        label: "Long-lead and obsolete",
        body: "Parts that are out of production or quoted at months of lead time are sourced through the vetted supplier network.",
      },
    ],
  },

  stats: [
    { value: "2B+", unit: null, label: "parts available across aviation aftermarket and board-level components" },
    { value: "150M+", unit: null, label: "parts sold to date across civil and defense programs" },
    { value: "60K+", unit: null, label: "buyers served — procurement, MRO, government, and OEM" },
    { value: "99.6", unit: "PPIRS", label: "past-performance score from certified agencies, with 100% supplier ratings" },
  ],

  // The photographs are art direction, not evidence: <ValuePanel> renders them
  // with alt="" because the label and body carry the whole claim, and a
  // pointer-only affordance must never be the sole carrier of meaning. They are
  // square crops of the real Anaheim shoot (public/images/Team originals are
  // 4000–6000px and never ship) — `src` is the 1x panel size, `srcLarge` covers
  // 2x desktop, `srcSmall` is what the stacked mobile layout actually loads.
  values: {
    title: "What we hold ourselves to",
    lede: "Credentials are claims, not decoration. Each of these is auditable, and any one of them would be retired the moment it stopped being defensible.",
    cells: [
      {
        label: "Quality at every level",
        body: "Quality assurance that meets and exceeds statutory, regulatory, and export-compliance specifications.",
        // The lobby certification wall — the CAGE code plaque is in frame.
        photo: {
          src: "/images/company/values-quality-1000.jpg",
          srcLarge: "/images/company/values-quality-1400.jpg",
          srcSmall: "/images/company/values-quality-640.jpg",
        },
      },
      {
        label: "Verified sourcing",
        body: "Parts sourced from top manufacturers and verified PMA sources — no grey markets, no unauthorized brokers.",
        // Incoming cartons opened and checked in at the receiving bench.
        photo: {
          src: "/images/company/values-sourcing-1000.jpg",
          srcLarge: "/images/company/values-sourcing-1400.jpg",
          srcSmall: "/images/company/values-sourcing-640.jpg",
        },
      },
      {
        label: "Form, fit, and function",
        body: "Every component supplied compliant to form, fit, and function, backed by a 30-day warranty.",
        // Bagged, labelled parts checked against their paperwork.
        photo: {
          src: "/images/company/values-conformance-1000.jpg",
          srcLarge: "/images/company/values-conformance-1400.jpg",
          srcSmall: "/images/company/values-conformance-640.jpg",
        },
      },
      {
        label: "Origin transparency",
        body: "Full country-of-origin transparency on every part, documented and available on request.",
        // A part's documentation being read on the floor, where it's requested.
        photo: {
          src: "/images/company/values-origin-1000.jpg",
          srcLarge: "/images/company/values-origin-1400.jpg",
          srcSmall: "/images/company/values-origin-640.jpg",
        },
      },
    ],
  },

  // ---------------------------------------------------------------------
  // PLACEHOLDER — replace with the real leadership team.
  // `name` is intentionally bracketed so an unedited entry is obvious on the
  // page. `photo: null` renders an initials monogram; set it to a headshot
  // path (e.g. "/images/company/jane-doe.jpg") and the card swaps to the photo.
  // The `bio` lines describe the ROLE's remit rather than a person's history,
  // so they stay accurate until real bios replace them.
  // ---------------------------------------------------------------------
  leadership: {
    title: "Leadership",
    lede: "The people accountable for sourcing decisions, quality holds, and the commitments on this page.",
    people: [
      {
        name: "[ Full Name ]",
        title: "President & Chief Executive Officer",
        bio: "Owns the supplier network, commercial strategy, and the guarantees ASAP makes to defense and civil customers.",
        photo: null,
      },
      {
        name: "[ Full Name ]",
        title: "Vice President, Supply Chain",
        bio: "Responsible for sourcing, supplier vetting, and the long-lead and obsolescence programs.",
        photo: null,
      },
      {
        name: "[ Full Name ]",
        title: "Director of Quality Assurance",
        bio: "Owns the 32-point inspection, AS9120B conformance, and counterfeit-prevention compliance.",
        photo: null,
      },
      {
        name: "[ Full Name ]",
        title: "Director of Sales & Customer Programs",
        bio: "Accountable for the 15-minute quote commitment and single-point-of-contact account management.",
        photo: null,
      },
    ],
  },

  team: {
    heading: "The desk your quote actually lands on",
    lede: "A request submitted at 3 a.m. is answered by a specialist, not a queue. These are the functions behind the fifteen-minute promise.",
    portrait: {
      src: "/images/company/receiving-dock-1600.jpg",
      srcSmall: "/images/company/receiving-dock-900.jpg",
      width: 1066,
      height: 1600,
      alt: "A team member wheeling an ASAP receiving cart to a carrier truck at the loading bay.",
    },
    landscapes: [
      {
        src: "/images/company/team-desk-1600.jpg",
        srcSmall: "/images/company/team-desk-900.jpg",
        width: 1600,
        height: 1066,
        alt: "Two purchasing specialists reviewing an order on a tablet and a printed line list at the sales floor.",
      },
      {
        src: "/images/company/floor-review-1600.jpg",
        srcSmall: "/images/company/floor-review-900.jpg",
        width: 1600,
        height: 1066,
        alt: "Two team members checking equipment documentation together on the warehouse floor.",
      },
    ],
    functions: [
      {
        label: "Sourcing & purchasing",
        body: "Specialists assigned by commodity, so the person quoting your part knows the part.",
      },
      {
        label: "Quality assurance",
        body: "Runs the 32-point inspection and owns counterfeit-prevention compliance.",
      },
      {
        label: "AOG desk",
        body: "Covers grounded-aircraft requests around the clock, 365 days a year.",
      },
      {
        label: "Logistics & fulfillment",
        body: "Packs, documents, and ships every order from the Anaheim facility.",
      },
    ],
  },
};

/* ==========================================================================
   QUALITY
   ========================================================================== */

export const qualityPage = {
  breadcrumb: [{ label: "Quality" }],

  hero: {
    title: "Inspected, documented, and traced before it ships",
    lede: [
      "Every part that leaves our facility carries our name — which is why quality at ASAP Supply Chain goes beyond meeting industry standards to consistently exceeding statutory and regulatory requirements.",
    ],
  },

  inspection: {
    src: "/images/company/packing-bench-1600.jpg",
    srcSmall: "/images/company/packing-bench-900.jpg",
    width: 1600,
    height: 1066,
    alt: "A team member sealing an ASAP-branded carton at the packing bench after inspection.",
    caption: "Nothing is sealed until the inspection record and the documentation match the order.",
    captionMeta: "32-point inspection · certificate of conformance · country of origin",
  },

  // Text-labelled, never logo-only (PRODUCT.md: credentials are claims).
  standards: {
    title: "Standards we are held to",
    items: [
      { name: "AS9120B & ISO 9001:2015", body: "Quality management for aerospace distributors, audited and certified." },
      { name: "FAA AC 00-56B", body: "Voluntary industry distributor accreditation, verified by an accredited body." },
      { name: "AS6081:2012", body: "Counterfeit-part avoidance, detection, mitigation, and disposition." },
      { name: "ESD S20.20-2014", body: "Electrostatic discharge control across handling, packaging, and storage." },
      { name: "NIST 800-171", body: "Controlled unclassified information safeguarded across our systems." },
      { name: "ITAR registered", body: "Registered for defense articles under the International Traffic in Arms Regulations." },
    ],
  },
};

/* ==========================================================================
   CONTACT
   ========================================================================== */

export const contactPage = {
  breadcrumb: [{ label: "Contact Us" }],

  channels: [
    {
      label: "Aircraft on ground",
      body: "Grounded aircraft and mission-critical requirements. Call and the request is escalated immediately.",
      actionLabel: site.phone,
      href: site.phoneHref,
      icon: "phone",
    },
    {
      label: "Quotes and sourcing",
      body: "Part numbers, NSNs, BOMs, and long-lead sourcing. The fastest answer comes from the RFQ form.",
      actionLabel: "Submit an RFQ",
      href: "/instant-rfq",
      icon: "bars",
    },
    {
      label: "Everything else",
      body: "Accounts, documentation requests, supplier enquiries, and compliance paperwork.",
      actionLabel: site.email,
      href: site.emailHref,
      icon: "mail",
    },
  ],
};
