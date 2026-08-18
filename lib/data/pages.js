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
      "ASAP Supply Chain is the aviation, aerospace, and defense arm of ASAP Semiconductor, a one-stop purchasing platform serving civil and defense programs across aviation, commercial, and marine industries.",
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
        body: "CAGE, NSN, NIIN, FSC, part type, aircraft type, mil-spec, and FAA standard. Every axis resolves into the same catalog.",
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
    { value: "60K+", unit: null, label: "buyers served: procurement, MRO, government, and OEM" },
    { value: "99.6", unit: "PPIRS", label: "past-performance score from certified agencies, with 100% supplier ratings" },
  ],

  // The photographs are art direction, not evidence: <ValuePanel> renders them
  // with alt="" because the label and body carry the whole claim, and a
  // pointer-only affordance must never be the sole carrier of meaning. They are
  // square crops of the real Anaheim shoot (public/images/Team originals are
  // 4000–6000px and never ship) — `src` is the 1x panel size, `srcLarge` covers
  // 2x desktop, `srcSmall` is what the stacked mobile layout actually loads.
  //
  // Source frame is noted on each so a re-crop doesn't start from scratch. They
  // are deliberately the wide takes: a square cut from a 3:2 frame already spans
  // its full height and the panel then covers to ~0.89, so the visible window is
  // fixed at ~59% of the original width. Cropping cannot pull back past that —
  // only a frame shot from further away can, which is why the tighter takes of
  // these same moments (52, 132, 76/70) were dropped for 46, 126, and 84.
  values: {
    title: "What we hold ourselves to",
    lede: "Credentials are claims, not decoration. Each of these is auditable, and any one of them would be retired the moment it stopped being defensible.",
    cells: [
      {
        label: "Quality at every level",
        body: "Quality assurance that meets and exceeds statutory, regulatory, and export-compliance specifications.",
        // Frame 38 — a printed record read against the same record on the tablet,
        // which is what the claim actually looks like being done. Replaced frame 17
        // (the lobby certification wall): framed awards are the outcome of quality
        // assurance, not the work, and it was the one pale, unpeopled frame in a set
        // of four working scenes.
        //
        // The square is cut at x=0.355 of the available travel, not centred. A
        // centred cut puts the sheet against the left edge and the panel's cover
        // then slices it in half — the one thing in the frame that carries the
        // claim. Off-centre keeps the sheet, the pen, and both faces inside the
        // ~0.77 of the square the panel actually shows, and spends the loss on the
        // standing man's far arm instead.
        photo: {
          src: "/images/company/values-quality-1000.jpg",
          srcLarge: "/images/company/values-quality-1400.jpg",
          srcSmall: "/images/company/values-quality-640.jpg",
        },
      },
      {
        label: "Verified sourcing",
        body: "Parts sourced from top manufacturers and verified PMA sources, with no grey markets, no unauthorized brokers.",
        // Frame 46 — incoming cartons opened and checked in, the whole receiving
        // area in shot rather than one person's shoulders.
        photo: {
          src: "/images/company/values-sourcing-1000.jpg",
          srcLarge: "/images/company/values-sourcing-1400.jpg",
          srcSmall: "/images/company/values-sourcing-640.jpg",
        },
      },
      {
        label: "Form, fit, and function",
        body: "Every component supplied compliant to form, fit, and function, backed by a 30-day warranty.",
        // Frame 126 — bagged, labelled parts checked against their paperwork, back
        // far enough to read the bench and the shelving behind it.
        photo: {
          src: "/images/company/values-conformance-1000.jpg",
          srcLarge: "/images/company/values-conformance-1400.jpg",
          srcSmall: "/images/company/values-conformance-640.jpg",
        },
      },
      {
        label: "Origin transparency",
        body: "Full country-of-origin transparency on every part, documented and available on request.",
        // Frame 84 — a part's documentation read on the floor, where it's asked
        // for, from across the warehouse: forklift, racking, and the wall mark
        // behind. 70 is the same moment but stands close enough to be a portrait.
        photo: {
          src: "/images/company/values-origin-1000.jpg",
          srcLarge: "/images/company/values-origin-1400.jpg",
          srcSmall: "/images/company/values-origin-640.jpg",
        },
      },
    ],
  },

  // ---------------------------------------------------------------------
  // Leadership. Both entries are real people. The `bio` and `owns` lines describe
  // the ROLE's remit rather than a person's history, which is what keeps them
  // accurate through a change of post-holder — and means a new name can be
  // dropped in without rewriting the claim underneath it.
  //
  // `photo` is the SQUARE headshot at the head of the record — a 1:1 crop, head
  // and shoulders, 600px (covers the 200px slot at 3×), living in
  // public/images/company/ like the rest of the shoot, size-suffixed to match:
  //   photo: "/images/company/jane-doe-600.jpg",
  // Studio originals are in public/images/Team/ at ~1120×1400 and are gitignored.
  // Both shipping files are those originals cropped square at 1001px (offset
  // 60,30 for Joe · 57,30 for Ryan) and re-encoded to JPEG q82, which frames
  // head-and-shoulders at a matching scale in both — worth reproducing for the
  // next portrait rather than letting object-cover crop a 4:5 file to 1:1.
  //
  // Until `photo` is set, the cell shows the empty square frame holding its
  // place. A path that 404s falls back to that same empty frame rather than a
  // broken image. Never point it at a stand-in face — a stock photo under a real
  // job title misrepresents whoever holds the role; leave the square empty.
  //
  // ROSTER SIZE: two entries today. <Leadership> fills the row two-up and keeps
  // its arrows, so appending a third and fourth needs no layout change — the
  // extras scroll in behind the arrows, and cell width never varies with count.
  // ---------------------------------------------------------------------
  leadership: {
    title: "Leadership",
    // "quality holds" was in this line while a Director of QA was on the roster.
    // Neither of the two people here owns inspection, so the lede now names what
    // they do own — a section about accountability cannot promise a desk that is
    // not on it. Put quality back the moment a QA lead joins the row.
    lede: "The people accountable for sourcing decisions, compliance, and the commitments on this page.",
    people: [
      {
        name: "Joe Faruqui",
        title: "CEO & Cofounder",
        bio: "Owns the supplier network, commercial strategy, and the guarantees ASAP makes to defense and civil customers.",
        owns: ["Supplier network", "Commercial strategy", "Customer guarantees"],
        photo: "/images/company/joe-faruqui-600.jpg",
      },
      {
        name: "Ryan Aggergaard",
        title: "Executive Vice President and Chief Legal Officer",
        // DRAFTED REMIT — confirm with Ryan before this is treated as final.
        // Every line maps to something the site already publishes rather than to
        // an assumed org chart: the ITAR registration on the Quality page, the
        // FAR/DFARS flow-downs page, and the customer terms in the footer.
        bio: "Owns contracts and customer terms, export-control compliance, and the FAR/DFARS flow-downs that government orders are accepted under.",
        owns: ["Contracts & customer terms", "Export control & ITAR", "FAR/DFARS flow-downs"],
        photo: "/images/company/ryan-aggergaard-600.jpg",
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
   QUALITY — parked 2026-08-18; the page is unrouted (app/_quality), so this
   content is currently unused. Kept for when it goes back up.
   ========================================================================== */

export const qualityPage = {
  breadcrumb: [{ label: "Quality" }],

  hero: {
    title: "Inspected, documented, and traced before it ships",
    lede: [
      "Every part that leaves our facility carries our name, which is why quality at ASAP Supply Chain goes beyond meeting industry standards to consistently exceeding statutory and regulatory requirements.",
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

/* ==========================================================================
   AOG — AIRCRAFT ON GROUND

   The page the header's red CTA lands on. Its whole job is to take a request
   from someone whose aircraft is not flying, so every claim here is one of the
   two we can be held to (15-minute first response, 24/7 x 365 staffing) and
   nothing is padded out to fill a slot.
   ========================================================================== */

export const aogPage = {
  breadcrumb: [{ label: "AOG Services" }],

  hero: {
    // Reads as the status line on a duty desk, which is what it is.
    status: "AOG desk, staffed now",
    title: "Aircraft on ground. We move now.",
    lede: "An AOG situation is disruptive and expensive without the right support behind it. Our desk is staffed every hour of every day. Call and speak to a specialist, or send the details and we will come back to you.",
    callLabel: "Fastest route: call the AOG desk",
    meta: [
      { label: "First response", value: "15 minutes" },
      { label: "Desk hours", value: "24/7 × 365" },
      { label: "Fulfillment", value: "100% U.S.A." },
    ],
  },

  form: {
    title: "Request immediate AOG support",
  },

  support: {
    title: "Experience 24/7 AOG support anytime, anywhere",
    lede: "We offer comprehensive services against urgent aviation part requirements: extensive inventory options, competitive pricing, and a fulfillment process built to get you back into service as swiftly as possible.",
    cells: [
      {
        label: "24/7/365 availability",
        body: "The desk is staffed around the clock, every day of the year, including weekends and holidays. There is no queue to join in the morning.",
      },
      {
        label: "Fast response times",
        body: "A first response inside 15 minutes on quote requests, and order processing that starts the same conversation rather than a new one.",
      },
      {
        label: "Seamless logistics",
        body: "Sourcing, warehousing, quality control, export paperwork, and transport are handled on our side. You track one request, not five vendors.",
      },
      {
        label: "Global reach",
        body: "A vetted supplier network and established market presence let us source and deliver worldwide, wherever the aircraft is sitting.",
      },
    ],
  },

  escalate: {
    title: "Still grounded and reading this?",
    body: "Stop scrolling and call. The form is for everything that can wait the length of a page.",
  },
};
