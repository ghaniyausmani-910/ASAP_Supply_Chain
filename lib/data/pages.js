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
   QUALITY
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
    // A still FROM the film below, not a separate photograph, so the band shows
    // the video at rest rather than an unrelated image that then cuts away. It is
    // the film's own published frame, saved locally rather than hotlinked from
    // i.ytimg.com so the band costs no third-party request before anyone has
    // answered the cookie banner.
    //
    // 1280x720 is as large as that frame exists, so no srcSmall pair and no 1600w
    // twin: PhotoBand's srcSet declares 1600w for its wide source, and claiming
    // that width for a 1280px file would have the browser pick it for the wrong
    // viewports. On a display wider than ~1280 the band therefore upscales it
    // slightly, which is the visible cost of taking the still from YouTube instead
    // of from the source file. A frame grab exported from the original at 1600px
    // or wider would fix that, and the packing-bench pair — packing-bench-1600.jpg
    // and -900.jpg, both still in public/images/company — is the shape to copy.
    src: "/images/company/quality-film-still-1280.jpg",
    width: 1280,
    height: 720,
    alt: "Two ASAP Supply Chain team members checking an order against its documentation on a tablet at the Anaheim facility.",
    caption: "Nothing is sealed until the inspection record and the documentation match the order.",
    captionMeta: "32-point inspection · certificate of conformance · country of origin",

    // The video the still above is taken from. It plays silently while the pointer
    // is on the band and carries no player chrome at all — see
    // components/sections/VideoFacade.jsx for how that is done, what muting and
    // dropping the controls costs, and why the still is a real image rather than a
    // paused player.
    //
    // `label` is the iframe title, and the accessible name of the play control
    // that reduced-motion users get instead of the autoplay. It has to say what
    // the video IS rather than "play video" — it is the only description either
    // of those surfaces gets. Kept deliberately plain because the YouTube title
    // is just the channel name; if the film is ever re-cut or re-titled, this is
    // the line to update with it.
    video: {
      id: "fLjQn4KerFs",
      label: "Play the ASAP Semiconductor video",
    },
  },

  // What a buyer actually receives, as distinct from `standards` below: these
  // are the operational commitments on an order, the accreditations are the
  // audited backing for them. Split that way because the credential list on its
  // own never answers "so what arrives on my dock".
  //
  // Order is the reading order on every viewport, and it is also the accordion
  // order — the first entry is the one open at rest.
  //
  // `photo.slug` names two derived sets in /images/company, both cut from the
  // same frame so the two layouts never disagree about what a claim looks like:
  //   values-<slug>-wide-{800,1400}.jpg  1.29:1, for the desktop panel
  //   values-<slug>-{640,1000}.jpg       1:1, for the in-flow image below lg
  //
  // ⛔ The last claim is worded deliberately. The source copy for this section
  // ran a "China-Free Supply Chain / no sourcing from Chinese grey markets"
  // pledge here; SITE-AUDIT.md's 2026-08-15 content override retires that claim
  // outright and forbids re-adding it in any form, bullets included. The neutral
  // commitment — vetted suppliers, no grey markets, no unauthorized brokers, full
  // origin transparency — is the whole claim now, and it must not be swapped back
  // for a country-exclusion line or for any other country's name. It has been
  // re-supplied with the source copy more than once; it still does not ship.
  commitments: {
    title: "Quality:",
    // Deliberately not a repeat of the hero lede above, which already makes the
    // "carries our name" argument. This line does the one job the hero doesn't:
    // it says the list has no tier or minimum attached to it.
    lede: "These apply to every line we quote — not to a premium tier or a minimum order.",

    cells: [
      {
        label: "Trained specialists",
        body: "Our purchasing team is trained to identify and fulfill your exact part requirements, with no guesswork.",
        photo: {
          slug: "specialists",
          alt: "The shipping floor briefed together at the packing benches.",
        },
      },
      {
        label: "Rigorous inspection",
        body: "Each shipment completes a 32-point quality-control inspection prior to dispatch.",
        photo: {
          slug: "inspection",
          alt: "A stock bin opened and the part's label read against its paperwork.",
        },
      },
      {
        // Both clauses spelled out in full rather than the "7007 and 7008"
        // shorthand — a buyer checking a flow-down matches the citation character
        // for character. This is also the longest line in the set, so it is the
        // one that decides how wide the text column has to be to hold one line.
        label: "Regulatory compliance",
        body: "Fully aligned with 48 CFR 252.246-7007 and 252.246-7008, the counterfeit-part detection and avoidance requirements.",
        photo: {
          slug: "quality",
          alt: "A printed inspection record checked line by line against the same record on a tablet.",
        },
      },
      {
        label: "Warranty protection",
        body: "Every part ships with a 30-day warranty covering form, fit, and function.",
        photo: {
          slug: "conformance",
          alt: "Bagged and labelled parts checked against their paperwork at the packing bench.",
        },
      },
      {
        label: "Full order visibility",
        body: "Track your order at every stage, from initial RFQ through final delivery.",
        photo: {
          slug: "visibility",
          alt: "An order moving through the numbered bin locations of the Anaheim stockroom.",
        },
      },
      {
        label: "Origin transparency",
        body: "Complete transparency on part origin and manufacturer detail, documented and available on request.",
        photo: {
          slug: "origin",
          alt: "A part's documentation read on the warehouse floor beside the racking.",
        },
      },
      {
        label: "Vetted sourcing",
        body: "Parts sourced from top manufacturers and verified PMA sources, with no grey markets and no unauthorized brokers.",
        photo: {
          slug: "sourcing",
          alt: "An incoming carton opened and checked in at the receiving desk.",
        },
      },
    ],
  },

  // Text-labelled, never logo-only (PRODUCT.md: credentials are claims) — the
  // mark sits beside a name and a sentence saying what it actually guarantees.
  //
  // `logo` is a file in /images/certifications (the same licensed set the
  // <CertBadges> marquee draws from, so there is one copy of each mark).
  //
  // `logoW` is a per-logo optical width in px, carried over from that marquee's
  // per-logo caps so the two places agree on how big each mark reads. Every
  // file is a square 400×400, so width alone sets the size. These caps are not
  // uniform on purpose: a round seal reads larger than a stacked wordmark at
  // equal width. Do not shrink them much below this — several marks carry fine
  // ring type ("CERTIFIED COMPANY", "AUTHENTICITY ASSURED") that turns into a
  // smudge under ~72px, and an illegible mark is decoration, which is the one
  // thing PRODUCT.md says a credential must not be.
  standards: {
    title: "Standards we are held to",
    items: [
      { name: "AS9120B & ISO 9001:2015", logo: "as9120b.png", logoW: 84, body: "Quality management for aerospace distributors, audited and certified." },
      { name: "FAA AC 00-56B", logo: "faa.png", logoW: 84, body: "Voluntary industry distributor accreditation, verified by an accredited body." },
      { name: "AS6081:2012", logo: "as6081.png", logoW: 86, body: "Counterfeit-part avoidance, detection, mitigation, and disposition." },
      { name: "ESD S20.20-2014", logo: "esd.png", logoW: 82, body: "Electrostatic discharge control across handling, packaging, and storage." },
      { name: "NIST 800-171", logo: "nist.png", logoW: 72, body: "Controlled unclassified information safeguarded across our systems." },
      { name: "ITAR registered", logo: "itar.png", logoW: 78, body: "Registered for defense articles under the International Traffic in Arms Regulations." },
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
