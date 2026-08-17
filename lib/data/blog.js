// Blog listing + post content (§6 Blog). Post bodies are short representative copy.

export const blogCategories = [
  "Procurement", "Compliance", "Aviation Parts", "Defense", "Guides", "Company News",
];

export const blogPosts = [
  {
    slug: "how-to-submit-an-rfq",
    image: {
      src: "/images/why-asap/purchasing-account-review.jpg",
      width: 1800,
      height: 1200,
      alt: "A purchasing specialist reviewing an account order list at a workstation.",
    },
    title: "How to Submit an RFQ That Gets a 15-Minute Quote",
    category: "Guides",
    date: "2026-07-28",
    author: "ASAP Editorial",
    excerpt:
      "A well-formed request for quote is the difference between a same-hour answer and a week of back-and-forth. Here's exactly what to include.",
    readMinutes: 5,
    body: [
      "The fastest quotes come from the most complete requests. When your RFQ includes the part number, manufacturer (or CAGE code), quantity, and your need-by window, our team can source and price it without a single follow-up email.",
      "Add an AOG (Aircraft-on-Ground) flag when the aircraft is grounded — it moves your request to the front of the queue and automatically sets your need-by to Immediately.",
      "If you're sourcing more than a handful of line items, skip the single-part form entirely and upload a BOM. Our client-side parser turns a CSV or spreadsheet into an editable review table in seconds.",
    ],
  },
  {
    slug: "understanding-nsn-niin-cage",
    image: {
      src: "/images/categories/nsn-standard-parts-bins.jpg",
      width: 1600,
      height: 1000,
      alt: "Bins of NSN-catalogued standard parts on a stockroom shelf.",
    },
    title: "NSN, NIIN, and CAGE: The Codes Every Buyer Should Know",
    category: "Guides",
    date: "2026-07-14",
    author: "ASAP Editorial",
    excerpt:
      "Three codes run the defense supply chain. Understanding how they nest saves hours of cross-referencing.",
    readMinutes: 6,
    body: [
      "A National Stock Number (NSN) is a 13-digit code: the 4-digit Federal Supply Class (FSC) plus the 9-digit National Item Identification Number (NIIN).",
      "A CAGE code identifies the supplier or manufacturer. Cross-referencing CAGE to NSN is how you find every source for a given item.",
      "Our directory pages let you browse each of these axes — but the header search decodes any code directly into a quote.",
    ],
  },
  {
    slug: "origin-transparency-for-defense-buyers",
    image: {
      src: "/images/company/packing-bench-1600.jpg",
      width: 1600,
      height: 1066,
      alt: "A team member sealing an ASAP-branded carton at the packing bench.",
    },
    title: "Why Origin Transparency Matters for Defense Buyers",
    category: "Compliance",
    date: "2026-06-30",
    author: "Compliance Team",
    excerpt:
      "Counterfeit-part risk and export regulation make country-of-origin a first-order concern. Here's how we guarantee provenance.",
    readMinutes: 4,
    body: [
      "Every part we ship is fulfilled in the U.S.A. under a strict supplier-vetting policy, with full origin transparency on request.",
      "We comply with 48 CFR 252.246-7007 and 7008 counterfeit-prevention requirements and maintain a 32-point inspection before any part leaves our facility.",
    ],
  },
  {
    slug: "managing-aog-events",
    image: {
      src: "/images/why-asap/delivery-shipping-bench.jpg",
      width: 1800,
      height: 1200,
      alt: "Outbound cartons staged at the shipping bench for same-day dispatch.",
    },
    title: "Managing an AOG Event Without Losing a Day",
    category: "Procurement",
    date: "2026-06-12",
    author: "Operations",
    excerpt:
      "When an aircraft is grounded, every hour is measured in dollars. A tight sourcing playbook keeps it from becoming days.",
    readMinutes: 5,
    body: [
      "AOG procurement is a different discipline from routine buying. The priority is availability and speed, not the lowest unit price.",
      "Flag the RFQ as AOG, provide alternates and NSNs where you have them, and give a single point of contact for logistics decisions.",
    ],
  },
  {
    slug: "obsolete-parts-sourcing",
    image: {
      src: "/images/categories/connectors-backshells.jpg",
      width: 1600,
      height: 1067,
      alt: "Circular connectors and backshells laid out for identification.",
    },
    title: "Sourcing Obsolete and Long-Lead-Time Aviation Parts",
    category: "Aviation Parts",
    date: "2026-05-22",
    author: "ASAP Editorial",
    excerpt:
      "End-of-life components don't have to ground a program. A distributor network is how you keep legacy fleets flying.",
    readMinutes: 6,
    body: [
      "Obsolescence is a sourcing problem, not a dead end. An independent distributor with a broad supplier network can locate stock that OEMs no longer produce.",
      "We maintain relationships across 5,100+ manufacturers and aftermarket sources to keep legacy platforms supported.",
    ],
  },
  {
    slug: "as9120b-what-it-means",
    image: {
      src: "/images/company/award-wall-1600.jpg",
      width: 1600,
      height: 1066,
      alt: "Framed certifications and industry awards on the wall at the Anaheim facility.",
    },
    title: "AS9120B Certification: What It Actually Guarantees",
    category: "Compliance",
    date: "2026-05-05",
    author: "Compliance Team",
    excerpt:
      "The AS9120B standard governs aerospace distributors specifically. Here's what buyers get from it.",
    readMinutes: 4,
    body: [
      "AS9120B is the quality management standard written for aerospace distributors — covering traceability, counterfeit-part avoidance, and records control.",
      "Combined with ISO 9001:2015 and FAA AC 00-56B accreditation, it means the chain of custody for your part is documented end to end.",
    ],
  },
];

export function getPost(slug) {
  return blogPosts.find((p) => p.slug === slug) || null;
}

// One date formatter for every surface that prints a post date — the listing,
// the featured lead, and the article header — so they can never drift apart.
// `long` is for the article header; everything else uses the short form.
export function fmtPostDate(iso, month = "short") {
  return new Date(iso).toLocaleDateString("en-US", { month, day: "numeric", year: "numeric" });
}
