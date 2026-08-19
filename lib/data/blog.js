// Blog listing + post content (§6 Blog).
//
// ---------------------------------------------------------------------------
// POST BODY SCHEMA
// ---------------------------------------------------------------------------
// A body used to be `string[]` — a flat run of paragraphs. That gave the article
// page nothing to build a hierarchy from: no headings to scan, no table of
// contents to link, no structural blocks to break the prose. It is now an
// ordered array of typed blocks, rendered by <ArticleBody>:
//
//   { type: "lede",  text }                  standfirst — one per post, first
//   { type: "h2",    text }                  section heading; feeds the ToC
//   { type: "h3",    text }                  sub-heading inside a section
//   { type: "p",     text }                  body paragraph
//   { type: "list",  items[], ordered? }     bulleted or numbered list
//   { type: "quote", text, cite? }           pull-quote; breaks the measure
//   { type: "specs", caption?, columns?, rows[][] }   two-column data table
//   { type: "note",  title?, text }          quiet hairline callout
//   { type: "image", src, srcSmall?, alt, caption?, width, height, aspect? }
//        `aspect` overrides the default 2:1 crop with any Tailwind aspect class,
//        or "auto" to keep the image's own ratio (a diagram that mustn't crop).
//
// `text` fields accept four inline marks, parsed by <ArticleBody>:
//   [label](/href)  link    **text**  strong (weight 500)
//   *text*          emphasis  `text`  mono, for part numbers and codes
// Deliberately not a Markdown superset — four marks are all the copy needs, and
// a real parser here would be a dependency plus an XSS surface for no gain.
//
// ---------------------------------------------------------------------------
// CLAIMS
// ---------------------------------------------------------------------------
// Every factual claim below is one the site already makes and can be held to —
// the 15-minute SLA, AS9120B / ISO 9001:2015 / FAA AC 00-56B accreditation,
// 48 CFR 252.246-7007 and 7008, the 32-point inspection, the 30-day
// form/fit/function warranty, 5,100+ manufacturers, U.S. fulfillment. Nothing
// here invents a statistic to fill a paragraph, and the retired
// origin claim is not reintroduced in any form: origin copy uses the
// vetted-supplier / origin-transparency / traceable-sourcing language.

export const blogCategories = [
  "Procurement", "Compliance", "Aviation Parts", "Defense", "Guides", "Company News",
];

const posts = [
  // -------------------------------------------------------------------------
  {
    slug: "how-to-submit-an-rfq",
    image: {
      src: "/images/why-asap/purchasing-account-review.jpg",
      srcSmall: "/images/why-asap/purchasing-account-review-900.jpg",
      width: 1800,
      height: 1200,
      alt: "A purchasing specialist reviewing an account order list at a workstation.",
      caption: "Quote desk, Anaheim. An incoming request being matched against stock and supplier availability.",
    },
    title: "How to Submit an RFQ That Gets a 15-Minute Quote",
    category: "Guides",
    date: "2026-07-28",
    author: "ASAP Editorial",
    excerpt:
      "A well-formed request for quote is the difference between a same-hour answer and a week of back-and-forth. Here's exactly what to include.",
    body: [
      {
        type: "lede",
        text:
          "A request for quote is a short document with a long consequence. A complete one comes back priced inside fifteen minutes. An incomplete one starts a chain of clarifying emails, and every reply costs you a day you did not budget. The difference is rarely effort. It is knowing which six fields the quote desk cannot work without.",
      },

      { type: "h2", text: "What a complete RFQ contains" },
      {
        type: "p",
        text:
          "Our desk quotes against three things at once: what the part is, how many you need, and when you need it. Everything below exists to answer one of those three without a follow-up question.",
      },
      {
        type: "list",
        items: [
          "**Part number**, transcribed exactly as it appears on the part, the drawing, or the IPC.",
          "**Manufacturer or CAGE code**: the same number is often made by three companies to three different specifications.",
          "**Quantity per line**, plus any break quantity you would actually buy at.",
          "**Need-by date**, as a date rather than a word like *soon*.",
          "**Condition required**: new, new surplus, overhauled, serviceable, or repairable.",
          "**Certification and paperwork** you will need at receiving, named up front.",
        ],
      },
      {
        type: "p",
        text:
          "Six fields. If all six are present when the request lands, nobody has to email you before pricing it, which is the entire mechanism behind [the 15-minute guarantee](/instant-rfq).",
      },

      { type: "h2", text: "The fields that change your turnaround" },
      {
        type: "specs",
        caption: "Why each field moves the clock",
        columns: ["Field", "What it decides"],
        rows: [
          ["Part number", "Which item is sourced at all. A transposed character quotes a different part."],
          ["Manufacturer / CAGE", "Which of several same-numbered items you get, and whether it is airworthy for your platform."],
          ["Quantity", "Whether the line comes from one source or has to be consolidated across several."],
          ["Need-by date", "Whether stock, a longer-lead source, or an alternate is the right answer."],
          ["Condition", "Which suppliers can be approached at all, and the price band."],
          ["Certification", "Whether the trace package can be produced before the part ships, not after."],
        ],
      },

      { type: "h2", text: "Part number: exactly as printed" },
      {
        type: "p",
        text:
          "Transcribe the number as printed, including dashes, leading zeros, and any suffix. Suffixes are not decoration. They routinely carry finish, thread class, plating, or lot-control differences. A `-1` and a `-1A` can be two different items with two different lead times, and quoting the wrong one is a return, a re-order, and a week.",
      },
      {
        type: "p",
        text:
          "If the number on the part has worn off, send what you can read and add whatever else identifies it: the NSN, the next-higher assembly, the drawing number, a photograph of the nameplate. Partial information you flag as partial is more useful than a clean number that turns out to be a guess.",
      },

      { type: "h2", text: "Manufacturer or CAGE code" },
      {
        type: "p",
        text:
          "This is the field most often left blank and the one that most often costs a day. The same part number can exist against several manufacturers, and on regulated platforms they are not interchangeable. A CAGE code removes the ambiguity in five characters. If you do not have one, name the manufacturer; if you have neither, say so explicitly so we cross-reference rather than assume.",
      },
      {
        type: "note",
        title: "If you only have an NSN",
        text:
          "That is enough on its own. An NSN identifies the item independently of who made it, so a request carrying a valid NSN needs no manufacturer at all. See [NSN, NIIN, and CAGE](/blog/understanding-nsn-niin-cage) for how the codes nest.",
      },

      { type: "h2", text: "Quantity, and the quantity you would actually buy" },
      {
        type: "p",
        text:
          "Ask for what you need, and tell us the break point where the economics change for you. A request for four that would become forty at the right unit price is a different sourcing problem, and it is worth knowing before the desk goes out rather than after you have received the quote for four.",
      },
      {
        type: "p",
        text:
          "Where a line is genuinely a one-off, say that too. It tells us not to spend the day consolidating a quantity you will never order.",
      },

      { type: "h2", text: "Need-by date, honestly" },
      {
        type: "p",
        text:
          "A real date is a sourcing input. *ASAP* is not. It collapses a spectrum of urgency into a word that means something different to every buyer who types it. Give the date the part has to be on your dock, and the desk can tell you whether that comes from stock, from a longer-lead source, or from an alternate you had not considered.",
      },
      {
        type: "p",
        text:
          "The date also decides what we will not do. A four-week window means we can hold out for the better-documented source. A Thursday means we cannot.",
      },

      { type: "h2", text: "Flag AOG only when the aircraft is grounded" },
      {
        type: "p",
        text:
          "The AOG flag on our form moves your request to the front of the queue and sets the need-by to *immediately*. It exists for aircraft that are not flying, and it works because it is used for that and not for everything.",
      },
      {
        type: "quote",
        text:
          "A queue where every request is urgent is a queue with no priority in it at all. The flag is only worth having while it still means something.",
        cite: "ASAP AOG desk",
      },
      {
        type: "p",
        text:
          "If you are working a genuine grounding, the flag is not the fastest route. [The AOG desk](/aog) is, and it is staffed around the clock.",
      },

      { type: "h2", text: "More than a handful of lines? Upload the BOM" },
      {
        type: "p",
        text:
          "The single-part form is the wrong tool past about five lines. Upload a CSV or spreadsheet instead: it is parsed in your browser into an editable review table, so you fix a column mapping or drop a line before anything is submitted, and you are not re-typing a bill of materials that already exists in a file on your desk.",
      },
      {
        type: "p",
        text:
          "Mixed-urgency BOMs are fine. Mark the lines that are holding an aircraft and leave the rest on their real dates. A BOM quoted as though every line were urgent prices worse than one quoted honestly.",
      },

      { type: "h2", text: "Certification and condition: decide now, not at receiving" },
      {
        type: "p",
        text:
          "Name the paperwork in the request. Certificate of conformance, country of origin, trace to a named source, batch and lot data. These are producible before a part ships and painful to reconstruct afterwards. Every order leaves here having passed a 32-point inspection with its documentation assembled, but *which* documents your auditor wants is a question only you can answer.",
      },
      {
        type: "p",
        text:
          "Condition works the same way. New, new surplus, overhauled, serviceable and repairable are different markets with different prices and different lead times. Stating the condition you can accept, and the ones you cannot, narrows the search to suppliers who can actually serve you.",
      },

      { type: "h2", text: "After you submit" },
      {
        type: "list",
        ordered: true,
        items: [
          "The request is checked for the six fields above and routed to the desk that covers the part type.",
          "Availability and price are confirmed against stock and the vetted supplier network of over 5,100 manufacturers and aftermarket sources.",
          "A quote comes back inside fifteen minutes, with lead time and condition stated per line.",
          "On acceptance the part is inspected, documented, and shipped from the U.S.A. under our 30-day form, fit and function warranty.",
        ],
      },
      {
        type: "p",
        text:
          "None of this requires a relationship, an account, or a phone call. It requires six fields. [Submit an RFQ](/instant-rfq) with all six and the clock starts at fifteen minutes.",
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    slug: "understanding-nsn-niin-cage",
    image: {
      src: "/images/categories/nsn-standard-parts-bins.jpg",
      srcSmall: "/images/categories/nsn-standard-parts-bins-900.jpg",
      width: 1600,
      height: 1000,
      alt: "Bins of NSN-catalogued standard parts on a stockroom shelf.",
      caption: "NSN-catalogued standard parts, binned by Federal Supply Class.",
    },
    title: "NSN, NIIN, and CAGE: The Codes Every Buyer Should Know",
    category: "Guides",
    date: "2026-07-14",
    author: "ASAP Editorial",
    excerpt:
      "Three codes run the defense supply chain. Understanding how they nest saves hours of cross-referencing.",
    body: [
      {
        type: "lede",
        text:
          "Three numbering systems carry most of the defense supply chain: the NSN, the NIIN inside it, and the CAGE code beside it. They are not alternatives to each other. Each answers a different question, and knowing which question you are actually asking is the difference between a five-minute cross-reference and an afternoon of it.",
      },

      { type: "h2", text: "The NSN identifies the item" },
      {
        type: "p",
        text:
          "A National Stock Number is thirteen digits that name a single item of supply, not a manufacturer's product but the item itself, independent of who produced it. It is composed of two parts: a four-digit Federal Supply Class and the nine-digit National Item Identification Number that sits inside it.",
      },
      {
        type: "specs",
        caption: "NSN 5310-00-880-7746, decomposed",
        columns: ["Segment", "Meaning"],
        rows: [
          ["5310", "Federal Supply Class (FSC). The family: nuts, washers, and similar hardware."],
          ["00", "National Codification Bureau. The country that catalogued the item; 00 and 01 are the U.S."],
          ["880-7746", "The item-specific balance of the NIIN."],
          ["5310-00-880-7746", "The full NSN: one item of supply, one number, worldwide."],
        ],
      },
      {
        type: "p",
        text:
          "The practical consequence is the one that matters to a buyer: because an NSN describes the item and not the vendor, two suppliers offering the same NSN are offering the same item to the same specification. That is what makes it the cleanest thing you can put in a request for quote.",
      },

      { type: "h2", text: "The NIIN is the NSN without its class" },
      {
        type: "p",
        text:
          "The NIIN is the last nine digits, the part that is actually unique. The FSC in front of it is a filing convenience: it groups related items so a catalogue can be browsed by family rather than searched by number.",
      },
      {
        type: "p",
        text:
          "This is why systems disagree about which one to store. A NIIN and its NSN identify the same item, so a database holding only NIINs has lost nothing except the ability to browse by class. When you are handed a nine-digit number and asked to source against it, you have an NSN with the class stripped off, and it is sufficient.",
      },
      {
        type: "note",
        title: "Practical rule",
        text:
          "If you have thirteen digits, you have an NSN. If you have nine, you have a NIIN and can look up its class. Either one is enough to quote against, with no manufacturer required.",
      },

      { type: "h2", text: "The CAGE code identifies the supplier" },
      {
        type: "p",
        text:
          "A Commercial and Government Entity code is five characters naming an organisation: a manufacturer, a distributor, or any other entity in the supply chain. It answers *who*, where the NSN answers *what*.",
      },
      {
        type: "p",
        text:
          "This is the distinction that causes the most wasted time. An NSN with no CAGE is a complete request, because the item is specified. A part number with no CAGE is often an incomplete one, because the same number can belong to several manufacturers with several specifications behind it. The code you need depends on which kind of identifier you started from.",
      },
      {
        type: "specs",
        caption: "Which code answers which question",
        columns: ["You have", "What is still open"],
        rows: [
          ["NSN or NIIN", "Nothing. The item is specified. Quote it as-is."],
          ["Part number + CAGE", "Nothing. Manufacturer and item are both pinned."],
          ["Part number alone", "Which manufacturer. Cross-reference before you commit."],
          ["CAGE alone", "Which item. Useful for approved-source questions, not for sourcing."],
        ],
      },

      { type: "h2", text: "How the codes get used against each other" },
      {
        type: "p",
        text:
          "The useful work happens in the cross-references. Going from a CAGE code to the NSNs that entity supplies tells you what one manufacturer covers. Going the other way, from an NSN to every CAGE code that supplies it, tells you every source for an item, which is the query that matters when your usual source has gone quiet or end-of-life.",
      },
      {
        type: "p",
        text:
          "That second direction is the one buyers underuse. An item with four CAGE codes against it is not a sole-source problem, however it looked when the incumbent quoted a fifty-week lead time.",
      },
      {
        type: "p",
        text:
          "Our directories let you walk each axis: [by NSN](/nsn), [by manufacturer](/manufacturers), and by part type. They exist for browsing and for the long tail that search engines index.",
      },

      { type: "h2", text: "The FSC is a better filter than it looks" },
      {
        type: "p",
        text:
          "Because the class is the first four digits, it makes a serviceable filter for questions that are not about one specific item: what a spares package contains by family, which classes a programme consumes most of, whether a substitute exists inside the same class. It is coarse, and coarse is sometimes exactly the resolution the question has.",
      },

      { type: "h2", text: "Two ways these numbers get mistranscribed" },
      {
        type: "p",
        text:
          "The first is the separators. An NSN is written `5310-00-880-7746` in some systems and `5310008807746` in others, and both are correct, because they are the same thirteen digits. Stripping or adding dashes is safe; dropping a leading zero is not, and the NCB segment is where leading zeros live. A `00` read as a single `0` produces a twelve-digit number that matches nothing.",
      },
      {
        type: "p",
        text:
          "The second is the boundary between the class and the item. The FSC is four digits, not five, and the two digits immediately after it belong to the NIIN. They are the codification bureau, not part of the family code. Splitting the number one digit late is the most common way a valid NSN turns into two invalid fragments.",
      },
      {
        type: "p",
        text:
          "If a number will not resolve, send it as you received it and say where it came from. Half the cross-references we run are transcription problems, and they are quick to unpick from the original form and slow to unpick from a corrected guess.",
      },

      { type: "h2", text: "What to put in the request" },
      {
        type: "p",
        text:
          "Whichever code you have, put it in as-is and let the desk do the cross-referencing. In descending order of usefulness: an NSN, a part number with its CAGE, a part number alone, a description with a next-higher assembly.",
      },
      {
        type: "quote",
        text:
          "A search that ends on a dead end is our failure, not your query. Send the number you have, in the form you have it.",
        cite: "ASAP quote desk",
      },
      {
        type: "p",
        text:
          "The header search decodes any of these directly into a quote, and a code we cannot match routes to a pre-filled request rather than an empty results page. [Submit what you have](/instant-rfq) and we will tell you what it is.",
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    slug: "origin-transparency-for-defense-buyers",
    image: {
      src: "/images/company/packing-bench-1600.jpg",
      srcSmall: "/images/company/packing-bench-900.jpg",
      width: 1600,
      height: 1066,
      alt: "A team member sealing an ASAP-branded carton at the packing bench.",
      caption: "Packing bench, Anaheim. Documentation assembled with the part before the carton is sealed.",
    },
    title: "Why Origin Transparency Matters for Defense Buyers",
    category: "Compliance",
    date: "2026-06-30",
    author: "Compliance Team",
    excerpt:
      "Counterfeit-part risk and export regulation make country-of-origin a first-order concern. Here's how we document provenance.",
    body: [
      {
        type: "lede",
        text:
          "For a defense buyer, where a part came from is not a preference. It is a condition of the contract, an input to an export determination, and the first thing an auditor asks about. A supplier who can answer it from records, rather than from memory, is the difference between a clean file and a finding.",
      },

      { type: "h2", text: "Why origin is a first-order question" },
      {
        type: "p",
        text:
          "Three separate pressures land on the same field. Counterfeit-part risk makes provenance a safety question, because an undocumented chain of custody is exactly where a non-conforming part enters. Export regulation makes it a legal question, because what may ship where depends on what the item is and where it originated. And contract flow-downs make it a paperwork question, because your customer's requirements arrive at your supplier through you.",
      },
      {
        type: "p",
        text:
          "Any one of those would justify asking. Together they mean the answer has to exist before the part ships, not be reconstructed after somebody requests it.",
      },

      { type: "h2", text: "What we commit to" },
      {
        type: "p",
        text:
          "Every order is fulfilled in the U.S.A. under a strict supplier-vetting policy, with full traceability and export-regulation compliance, and full origin transparency on request. Parts ship per ATA 100 standards from top manufacturers and verified PMA sources. We do not buy from unauthorized brokers.",
      },
      {
        type: "specs",
        caption: "What ships with the part",
        columns: ["Document", "What it establishes"],
        rows: [
          ["Certificate of conformance", "That the item meets the specification it was ordered against."],
          ["Country of origin", "Where the item was produced. The field your export determination needs."],
          ["Traceable source", "The chain of custody back to a named, vetted supplier."],
          ["32-point inspection record", "That the part was physically examined before dispatch, and against what."],
        ],
      },
      {
        type: "p",
        text:
          "The full [quality posture](/quality), covering accreditations, inspection scope, and records control, is documented rather than asserted, because a compliance claim that cannot be produced on request is not a compliance claim.",
      },

      { type: "h2", text: "Counterfeit prevention is a records discipline" },
      {
        type: "p",
        text:
          "We comply with 48 CFR 252.246-7007 and 252.246-7008, the counterfeit-electronic-part detection and avoidance requirements and the sourcing rules that accompany them. In practice these are not primarily inspection clauses. They are about where you are permitted to buy and what you must be able to show afterwards.",
      },
      {
        type: "p",
        text:
          "That is why supplier vetting sits upstream of inspection in our process rather than beside it. A 32-point inspection catches what can be caught by examination. Buying only from vetted, traceable sources prevents the class of failure that examination cannot reliably catch at all.",
      },
      {
        type: "quote",
        text:
          "Inspection is the last line, not the first. The first is refusing to buy from a source you cannot document.",
        cite: "ASAP Compliance Team",
      },

      { type: "h2", text: "The accreditations behind it" },
      {
        type: "p",
        text:
          "AS9120B is the quality management standard written specifically for aerospace distributors. It governs traceability, counterfeit-part avoidance, and records control, which are precisely the three things an origin question tests. ISO 9001:2015 covers the management system around it, and FAA AC 00-56B accreditation is the voluntary distributor standard the industry uses to distinguish audited distributors from unaudited ones.",
      },
      {
        type: "p",
        text:
          "We also hold AS6081:2012, the counterfeit-avoidance standard for independent distributors, and we are ITAR registered. Each of these is auditable, which is the whole point of holding them.",
      },
      {
        type: "p",
        text:
          "For what AS9120B specifically does and does not guarantee, see [AS9120B: what it actually guarantees](/blog/as9120b-what-it-means).",
      },

      { type: "h2", text: "Origin is not the same question as ownership" },
      {
        type: "p",
        text:
          "Three questions get collapsed into one and then answered wrongly. *Where was this item produced* is country of origin. *Who did you buy it from* is the immediate supplier. *Is that supplier authorised for this line* is distribution status. They have different answers, and an auditor may ask for all three.",
      },
      {
        type: "p",
        text:
          "A part can be U.S.-produced and bought from a source you cannot document. It can come from a well-known distributor and still carry no origin statement. Asking only the question you happen to have a field for is how a file ends up incomplete in a way nobody notices until the audit.",
      },

      { type: "h2", text: "Where the requirements actually come from" },
      {
        type: "p",
        text:
          "Origin requirements rarely originate with your supplier. They start in a prime contract, flow down to a subcontractor, and arrive at the distributor as a line on a purchase order, usually with the clause number and none of the context.",
      },
      {
        type: "p",
        text:
          "Which is why it pays to pass the requirement down intact rather than paraphrased. If your contract requires trace to a named source, say that, and name the clause if you have it. A distributor who knows which flow-down is driving the request can tell you at quote time whether a given line can satisfy it, instead of both of you discovering the gap at receiving.",
      },

      { type: "h2", text: "What to ask any distributor" },
      {
        type: "list",
        items: [
          "Can you state country of origin per line, before I place the order?",
          "Which accreditations do you hold, and when were you last audited against them?",
          "What is your sourcing policy on unauthorized brokers?",
          "What arrives with the part, and what would I have to request separately?",
          "If I need trace to a named source, can you produce it, or only promise it?",
        ],
      },
      {
        type: "p",
        text:
          "The questions are not adversarial. They are the questions your own auditor will ask you, moved one link up the chain, which is where they are cheap to answer.",
      },

      { type: "h2", text: "Ask before you order, not after" },
      {
        type: "p",
        text:
          "Origin and certification requirements are producible before a part ships and expensive to reconstruct afterwards. Name them in the request. Every quote we return states condition and lead time per line, and we will tell you at quote time, not at receiving, if a line cannot be documented to the standard you need.",
      },
      {
        type: "p",
        text:
          "[Submit an RFQ](/instant-rfq) with your documentation requirements stated, and the answer comes back inside fifteen minutes.",
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    slug: "managing-aog-events",
    image: {
      src: "/images/why-asap/delivery-shipping-bench.jpg",
      srcSmall: "/images/why-asap/delivery-shipping-bench-900.jpg",
      width: 1800,
      height: 1200,
      alt: "Outbound cartons staged at the shipping bench for same-day dispatch.",
      caption: "Outbound staging. Cartons cut for same-day dispatch against an AOG need-by.",
    },
    title: "Managing an AOG Event Without Losing a Day",
    category: "Procurement",
    date: "2026-06-12",
    author: "Operations",
    excerpt:
      "When an aircraft is grounded, every hour is measured in dollars. A tight sourcing playbook keeps it from becoming days.",
    body: [
      {
        type: "lede",
        text:
          "Aircraft-on-ground procurement is a different discipline from routine buying, and the mistake is running it with routine habits. The objective is not the lowest unit price. It is the shortest defensible path to a documented, airworthy part on the dock, and most of the time lost in an AOG event is lost in the first hour, before anyone has called a supplier.",
      },

      { type: "h2", text: "The first hour decides the week" },
      {
        type: "p",
        text:
          "By the time an AOG is declared, the aircraft is already down. What is still in play is how many hours pass before a source is confirmed. In practice those hours go to three things: identifying the part precisely, deciding what alternates are acceptable, and finding someone empowered to make the trade-off between price and speed.",
      },
      {
        type: "p",
        text:
          "All three can be prepared in advance. None of them can be prepared during.",
      },

      { type: "h2", text: "Identify the part before you start calling" },
      {
        type: "p",
        text:
          "Send the strongest identifier you have, in the form you have it: an NSN, or a part number with its CAGE code, or a part number with the next-higher assembly and a photograph of the nameplate. Ambiguity here is expensive twice: once when the wrong item is quoted, and again when it arrives.",
      },
      {
        type: "p",
        text:
          "Include alternates and equivalents if your engineering has already approved them. An approved alternate is often the difference between stock and a lead time, and it is the single most useful thing a buyer can add to an urgent request.",
      },

      { type: "h2", text: "Name one decision-maker" },
      {
        type: "p",
        text:
          "AOG sourcing generates decisions faster than a committee can take them: accept a longer-lead alternate or hold for the exact part, split a quantity across two sources, pay for a service level that would never survive a routine review. Nominate one person who can decide, and give the supplier their direct line.",
      },
      {
        type: "quote",
        text:
          "Most AOG delay is not supply delay. It is waiting for someone to be allowed to say yes.",
        cite: "ASAP Operations",
      },

      { type: "h2", text: "Say what is actually acceptable" },
      {
        type: "p",
        text:
          "State the condition you can take (new, new surplus, overhauled, serviceable) rather than defaulting to new because that is what the routine requisition says. Each condition is a different market with a different availability profile, and ruling out three of the four before you start is how a part that exists becomes a part that does not.",
      },
      {
        type: "p",
        text:
          "State the documentation you need at the same time. Certificate of conformance, country of origin, trace to a named source: these can be assembled with the part, but only if they were part of the request. Discovering at receiving that a document is missing turns a solved AOG back into an open one.",
      },

      { type: "h2", text: "Use the AOG route, not the general one" },
      {
        type: "p",
        text:
          "Flag the request as AOG. It moves to the front of the queue and sets the need-by to *immediately*. Where the aircraft is genuinely grounded, [the AOG desk](/aog) is faster still and is staffed 24/7 × 365. A phone call to a staffed desk beats a form when minutes are the unit of measure.",
      },
      {
        type: "note",
        title: "Keep the flag meaningful",
        text:
          "The priority queue works because it is used for groundings. Flagging routine lines as AOG does not make them faster; it makes the flag worth less to everyone, including you on the day you need it.",
      },

      { type: "h2", text: "Cost of delay, not unit price" },
      {
        type: "p",
        text:
          "Routine purchasing optimises unit price because unit price is the variable that moves. In an AOG the dominant variable is the aircraft, and it is not on the quote. An hour of grounding is measured against what that tail earns and what it disrupts downstream: crew, connections, the next rotation, none of which appears on the line you are approving.",
      },
      {
        type: "p",
        text:
          "That does not make price irrelevant. It makes it the second question. Decide the acceptable premium *before* the quotes arrive, because deciding it afterwards is how an approval sits in an inbox overnight while the aircraft stays where it is.",
      },

      { type: "h2", text: "Run mixed-urgency BOMs honestly" },
      {
        type: "p",
        text:
          "A grounding usually surfaces more than one line. Upload the bill of materials, mark the lines that are actually holding the aircraft, and leave the rest on their real dates. A BOM quoted as though every line were critical prices worse and sources slower than one quoted as it really is.",
      },

      { type: "h2", text: "The playbook, in order" },
      {
        type: "list",
        ordered: true,
        items: [
          "Capture the identifier (NSN, or part number plus CAGE) and any approved alternates.",
          "Name the single decision-maker and share their direct contact with the supplier.",
          "State acceptable conditions and the documentation you will need at receiving.",
          "Submit as AOG, or call the desk directly if the aircraft is down now.",
          "Confirm the routing and the ship-to before you accept, not after.",
        ],
      },
      {
        type: "p",
        text:
          "Prepared, that sequence takes a few minutes. Improvised, it takes a day, and the day is the part of an AOG event that is genuinely within your control.",
      },

      { type: "h2", text: "Close the loop once it flies" },
      {
        type: "p",
        text:
          "The half hour after the aircraft returns to service is the cheapest half hour you will ever spend on that part. Record which alternate worked and which source held it. If engineering approved a substitute under pressure, get the approval written down properly now, while the reasoning is fresh. An alternate that exists only in an email thread will be re-approved from scratch the next time.",
      },
      {
        type: "p",
        text:
          "Then look at why the line went AOG at all. A part that grounded an aircraft once because it was single-sourced will do it again; the fix is a second qualified source, and the moment you have the appetite to fund one is the week after it cost you a day. See [sourcing obsolete and long-lead-time parts](/blog/obsolete-parts-sourcing) for the durable version of that fix.",
      },
      {
        type: "p",
        text:
          "[Submit an AOG request](/instant-rfq) or call the desk on +1-714-705-4780. Quotes come back inside fifteen minutes, around the clock.",
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    slug: "obsolete-parts-sourcing",
    image: {
      src: "/images/categories/connectors-backshells.jpg",
      srcSmall: "/images/categories/connectors-backshells-900.jpg",
      width: 1600,
      height: 1067,
      alt: "Circular connectors and backshells laid out for identification.",
      caption: "Circular connectors and backshells, a category where obsolescence arrives long before retirement.",
    },
    title: "Sourcing Obsolete and Long-Lead-Time Aviation Parts",
    category: "Aviation Parts",
    date: "2026-05-22",
    author: "ASAP Editorial",
    excerpt:
      "End-of-life components don't have to ground a program. A distributor network is how you keep legacy fleets flying.",
    body: [
      {
        type: "lede",
        text:
          "Obsolescence is a sourcing problem, not a dead end. Airframes outlive the production runs of the components inside them by decades, which means every long-lived programme eventually buys parts nobody manufactures any more. That is a routine condition of the industry, and it has routine answers.",
      },

      { type: "h2", text: "Why airframes outlive their components" },
      {
        type: "p",
        text:
          "A platform is designed once and flown for thirty years. The connectors, breakers, and board-level components inside it are designed on a commercial cycle measured in single-digit years. The mismatch is structural: by the middle of a platform's service life, a meaningful share of its bill of materials has gone end-of-life, and the OEM has moved on to a part that is not form-fit-function identical.",
      },
      {
        type: "p",
        text:
          "This is why an independent distributor exists as a category. The question is not whether the part is still made. It is where the remaining conforming stock sits, and whether its provenance can be documented.",
      },

      { type: "h2", text: "Five routes to an obsolete part" },
      {
        type: "specs",
        caption: "Ordered by how little qualification work each requires",
        columns: ["Route", "What it costs you"],
        rows: [
          ["Remaining new stock in the network", "Price. No re-qualification, because it is the same item."],
          ["New surplus", "Price and documentation scrutiny. Still the same item."],
          ["Aftermarket / PMA source", "Approval work, where your platform permits a PMA part."],
          ["Overhauled or serviceable", "Condition acceptance and a shorter remaining life."],
          ["Approved alternate", "Engineering time. The most durable answer if the volume justifies it."],
        ],
      },
      {
        type: "p",
        text:
          "Most urgent obsolescence is solved in the first two rows. Most *recurring* obsolescence should be solved in the last one, because a part you will buy for another decade deserves a real alternate rather than an annual scramble.",
      },

      { type: "h2", text: "The network is the inventory" },
      {
        type: "p",
        text:
          "We maintain relationships across more than 5,100 manufacturers and aftermarket sources, and hold access to over two billion new, obsolete, and hard-to-find components across aviation aftermarket and board-level supply. For an end-of-life line, breadth is the whole mechanism: the part is not gone, it is distributed across suppliers who each hold a little of it.",
      },
      {
        type: "p",
        text:
          "Breadth without vetting, though, is just a longer list of places a non-conforming part could come from, which is why the network is a vetted one and why we do not buy from unauthorized brokers.",
      },
      {
        type: "image",
        src: "/images/why-asap/network-inventory-racks.jpg",
        srcSmall: "/images/why-asap/network-inventory-racks-900.jpg",
        width: 1800,
        height: 1200,
        alt: "Racked inventory in a distribution warehouse, bins labelled by location.",
        caption: "For an end-of-life line the network is the inventory. The part is not gone, it is distributed.",
      },

      { type: "h2", text: "Obsolete parts raise the documentation bar" },
      {
        type: "p",
        text:
          "The scarcer an item, the more attractive it becomes to counterfeit. That is not a hypothetical for end-of-life electronics; it is the market condition that 48 CFR 252.246-7007 and 252.246-7008 exist to address, and it is why we hold AS6081:2012 alongside AS9120B.",
      },
      {
        type: "p",
        text:
          "So obsolete lines get the same package as everything else (certificate of conformance, country of origin, traceable source, and a 32-point inspection before dispatch), and they get more scrutiny at the sourcing stage, not less. A scarce part from a source that cannot be documented is not a solution to your shortage.",
      },
      {
        type: "quote",
        text:
          "Scarcity is exactly when the paperwork stops being paperwork. It is the only thing standing between a hard-to-find part and a counterfeit one.",
        cite: "ASAP Compliance Team",
      },

      { type: "h2", text: "Lead time is a signal, not just a number" },
      {
        type: "p",
        text:
          "Parts rarely go from available to unavailable in one step. They drift: a line that quoted at six weeks quotes at fourteen, then twenty-six, then comes back as no-longer-produced. By the time it is formally end-of-life the useful window for planning has already closed.",
      },
      {
        type: "p",
        text:
          "So treat lead-time drift as the obsolescence warning it is. If the same line has quoted longer on each of the last three requests, that is the moment to ask whether an alternate exists, not the moment the OEM issues a notice, and certainly not the moment the stockroom hits zero.",
      },

      { type: "h2", text: "What to send us for an end-of-life line" },
      {
        type: "p",
        text:
          "The scarcer the item, the more the quality of your request matters, because the search is wider and every ambiguity multiplies across it.",
      },
      {
        type: "list",
        items: [
          "The part number **and** the manufacturer or CAGE code. On obsolete lines a bare number matches items that were never interchangeable.",
          "The NSN, if the item has one; it survives the manufacturer going away.",
          "Every alternate and superseding number engineering has already approved.",
          "The conditions you can accept, and the ones you cannot.",
          "The documentation your auditor will want, named rather than implied.",
          "Your real quantity, and whether this is a one-off or a recurring line.",
        ],
      },

      { type: "h2", text: "Get ahead of it" },
      {
        type: "list",
        items: [
          "Track end-of-life notices against your own bill of materials, not just the OEM's.",
          "Identify your sole-source lines before they become urgent. An NSN with several CAGE codes behind it is not sole-source.",
          "Decide in advance which conditions and which PMA sources your platform accepts.",
          "Where a line will recur for years, spend the engineering time on an approved alternate once.",
          "Quote long-lead lines early enough that stock is still one of the available answers.",
        ],
      },
      {
        type: "p",
        text:
          "The last one is the cheapest. Most obsolescence emergencies were visible as lead-time drift months before they became shortages.",
      },

      { type: "h2", text: "Start with the number you have" },
      {
        type: "p",
        text:
          "Send the part number, the NSN, or the manufacturer and we will tell you what is available and in what condition. Where nothing conforming exists, we will say so and propose the alternates that do. [Browse the catalog](/catalog) or [submit the line](/instant-rfq) and get an answer inside fifteen minutes.",
      },
    ],
  },

  // -------------------------------------------------------------------------
  {
    slug: "as9120b-what-it-means",
    image: {
      src: "/images/company/award-wall-1600.jpg",
      srcSmall: "/images/company/award-wall-900.jpg",
      width: 1600,
      height: 1066,
      alt: "Framed certifications and industry awards on the wall at the Anaheim facility.",
      caption: "Certifications and memberships, Anaheim facility, each one auditable.",
    },
    title: "AS9120B Certification: What It Actually Guarantees",
    category: "Compliance",
    date: "2026-05-05",
    author: "Compliance Team",
    excerpt:
      "The AS9120B standard governs aerospace distributors specifically. Here's what buyers get from it, and what they don't.",
    body: [
      {
        type: "lede",
        text:
          "AS9120B is the most cited credential in aerospace distribution and one of the least examined. It is worth knowing precisely what it covers, because the value of a certification to a buyer is not that the supplier holds it. It is that the buyer can tell what holding it implies.",
      },

      { type: "h2", text: "A standard written for distributors" },
      {
        type: "p",
        text:
          "Most aerospace quality standards are written for organisations that make things. AS9120B is written for organisations that hold and pass on things: distributors and stockists. That distinction matters, because a distributor's risks are not manufacturing risks. They are chain-of-custody risks: mixed lots, lost traceability, unapproved sources, records that cannot be reproduced when someone asks.",
      },
      {
        type: "p",
        text:
          "So the standard concentrates where those failures happen: traceability, counterfeit-part avoidance, records control, and the handling and preservation of stock.",
      },

      { type: "h2", text: "What certification implies" },
      {
        type: "specs",
        caption: "The four areas a buyer is actually relying on",
        columns: ["Area", "What is required"],
        rows: [
          ["Traceability", "Records that connect the part in your hand to the source it came from."],
          ["Counterfeit avoidance", "A documented process for preventing, detecting, and controlling suspect parts."],
          ["Records control", "That the documentation exists, is retained, and can be produced on request."],
          ["Handling & preservation", "That stock is stored, packaged, and shipped so it stays conforming."],
        ],
      },
      {
        type: "p",
        text:
          "Read together, those four are one claim: that the chain of custody for your part is documented end to end, and that the documentation survives long enough to be audited.",
      },

      { type: "h2", text: "What it does not mean" },
      {
        type: "p",
        text:
          "It is not a design or manufacturing approval. A distributor does not make the part, and the certificate does not speak to how it was made. It is not airworthiness approval for a specific item on a specific platform; that determination stays with you and your regulator. And it is not a substitute for the per-line documentation, which is why a certificate of conformance and a country-of-origin statement still travel with the part.",
      },
      {
        type: "p",
        text:
          "A supplier who answers a provenance question by naming their certification has not answered it. The certification is the reason to expect a real answer, not the answer.",
      },
      {
        type: "quote",
        text:
          "A certificate tells you a system was audited. It does not tell you where your part came from. Ask both questions.",
        cite: "ASAP Compliance Team",
      },

      { type: "h2", text: "How to read the certificate itself" },
      {
        type: "p",
        text:
          "A certificate is a document with a scope, and the scope is the part buyers skip. Four fields on it decide what the credential actually covers.",
      },
      {
        type: "specs",
        caption: "What to check before you file it",
        columns: ["Field", "Why it matters"],
        rows: [
          ["Scope statement", "Which activities and sites are certified. A certificate covering one facility says nothing about another."],
          ["Certification body", "Who audited, and whether they are accredited to do so."],
          ["Standard and revision", "AS9120B is not AS9120A. The revision is part of the claim."],
          ["Validity dates", "An expired certificate is a historical document, not a credential."],
        ],
      },
      {
        type: "p",
        text:
          "Ask for the certificate rather than the logo. A supplier who holds one can produce it in minutes, and reading it takes about as long.",
      },

      { type: "h2", text: "What the standard makes an auditor look for" },
      {
        type: "p",
        text:
          "The requirements turn into evidence, and the evidence is what an audit samples. Broadly: that a part in stock can be traced back to the source it was received from; that there is a written process for suspect and counterfeit parts, and records of it being followed rather than merely published; that documentation is retained for a defined period and can be retrieved on request; and that handling, packaging, and storage keep conforming stock conforming, including electrostatic-sensitive parts, which is why ESD S20.20-2014 sits alongside the rest.",
      },
      {
        type: "p",
        text:
          "That list is worth knowing because it is also the list of things you can ask a distributor to demonstrate. \"Show me the trace on this line\" is a question a certified supplier should find ordinary.",
      },

      { type: "h2", text: "How it fits with the rest" },
      {
        type: "p",
        text:
          "No single credential covers the ground a defense buyer has to cover, which is why they are held as a set. Each one answers a different question, and the gaps are where the others sit.",
      },
      {
        type: "specs",
        caption: "The set, and what each one is for",
        columns: ["Credential", "Question it answers"],
        rows: [
          ["AS9120B", "Is the distribution quality system audited against an aerospace standard?"],
          ["ISO 9001:2015", "Is there a working management system around it?"],
          ["FAA AC 00-56B", "Is the distributor accredited under the voluntary industry programme?"],
          ["AS6081:2012", "Is there a counterfeit-avoidance standard specific to independent distribution?"],
          ["ESD S20.20-2014", "Are electrostatic-sensitive parts handled correctly?"],
          ["ITAR registration", "Can export-controlled items be handled lawfully?"],
          ["NIST 800-171", "Is controlled unclassified information protected?"],
        ],
      },
      {
        type: "p",
        text:
          "Current accreditations and the inspection scope behind them are [documented in full](/quality), and certificates come with any quote on [request](/contact-us).",
      },

      { type: "h2", text: "What it looks like in practice" },
      {
        type: "p",
        text:
          "Certification is a system claim; what a buyer receives is a part and a file. In our case that means a 32-point inspection before anything is dispatched, a certificate of conformance and country-of-origin statement with the shipment, traceability to a vetted source, U.S. fulfillment, and a 30-day form, fit and function warranty behind it.",
      },
      {
        type: "p",
        text:
          "Which is the useful way to read any certification: as a commitment about what you can ask for and expect to receive, rather than a logo in a footer. For how the origin question specifically gets answered, see [why origin transparency matters](/blog/origin-transparency-for-defense-buyers).",
      },
      {
        type: "p",
        text:
          "If you have a line that has to clear an audit, state the documentation you need in the request. [Submit an RFQ](/instant-rfq) and we will tell you at quote time whether we can meet it.",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// DERIVED FIELDS
// ---------------------------------------------------------------------------

// Heading ids are derived from the heading text rather than authored, so a ToC
// entry and the section it points at can never drift out of sync.
export function slugifyHeading(text) {
  return String(text)
    // Strip the inline marks before slugifying — a heading is plain text, but
    // this keeps the function total if one ever appears.
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// The article's h2s, in document order — the table of contents, and the list
// <ArticleToc> observes for scroll position.
export function articleHeadings(post) {
  return (post.body || [])
    .filter((b) => b.type === "h2")
    .map((b) => ({ id: slugifyHeading(b.text), text: b.text }));
}

const WORDS_PER_MINUTE = 220;

// Read time is COMPUTED, never authored. The old hardcoded values claimed
// "4 min read" over a 60-word post; on a brand whose argument is that its
// claims can be checked, a read time that cannot be is the wrong kind of
// rounding error.
function readMinutes(post) {
  const words = (post.body || []).reduce((n, b) => {
    const text = [b.text, b.title, ...(b.items || []), ...(b.rows || []).flat()]
      .filter(Boolean)
      .join(" ");
    return n + text.split(/\s+/).filter(Boolean).length;
  }, 0);
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export const blogPosts = posts.map((p) => ({ ...p, readMinutes: readMinutes(p) }));

export function getPost(slug) {
  return blogPosts.find((p) => p.slug === slug) || null;
}

// One date formatter for every surface that prints a post date — the listing,
// the featured lead, and the article header — so they can never drift apart.
// `long` is for the article header; everything else uses the short form.
export function fmtPostDate(iso, month = "short") {
  return new Date(iso).toLocaleDateString("en-US", { month, day: "numeric", year: "numeric" });
}
