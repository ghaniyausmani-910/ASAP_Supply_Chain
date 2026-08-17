# Product

> Strategic context for ASAP Supply Chain. Answers *who / what / why*.
> Pairs with [`DESIGN.md`](DESIGN.md) (*how it looks*) and [`SITE-AUDIT.md`](SITE-AUDIT.md) (*what to build*).

## Register

brand

The site is a marketing and lead-generation surface for a distributor — design IS the product here.
It carries data-dense product surfaces (catalog tables, part detail, NSN directories), but those
exist to earn a quote request, not to be operated as an app. When working *inside* the RFQ form,
the cart, or the BOM upload table, treat that surface as `product` for the duration of the task.

## Users

- **Procurement buyers** at OEMs, airlines, MRO shops, and defense primes. Usually arriving from a
  Google search for one specific part number, NSN, or CAGE code — often deep-linked to a long-tail
  catalog page, not the home page.
- **AOG / expediting desks.** Aircraft on ground. Under real time pressure, frequently outside
  business hours, often on a locked-down corporate network with aggressive script blocking.
- **Government and defense contracting officers** who must verify compliance posture (ITAR, FAR/DFARS
  flow-downs, US fulfillment, counterfeit-avoidance accreditation) before they can transact.

The job to be done is narrow and consistent across all three: *establish whether ASAP can supply
this exact part, on my timeline, from a source I can defend to my auditor — and get a price.*

## Product Purpose

ASAP Supply Chain is the aviation, aerospace, and defense parts arm of ASAP Semiconductor — an
independent distributor of new, obsolete, and hard-to-find parts. The site exists to convert a
part-number search into a **submitted RFQ**, answered within a guaranteed 15 minutes, 24/7 × 365.

Success is one number: RFQs submitted. Everything else — the catalog depth, the NSN directories, the
certification wall, the blog — is in service of a buyer arriving on a long-tail page, believing the
supplier is credible, and asking for a quote. A search that ends on a dead end is a failure of the
product, not of the query.

## Brand Personality

**Technical · accountable · quiet.**

The voice is a competent supplier confirming a fact, not a vendor making a pitch. Plain nouns, real
numbers, specific commitments. Claims are the kind you can be held to — "quotes back within 15
minutes," "all orders fulfilled in the U.S.A." — never inflated adjectives. Where a claim can no
longer be defended, it is retired outright rather than softened.

The emotional target is **relief**: a buyer under deadline pressure should feel they have found the
adult in the room. Confidence is expressed through precision and restraint, never through volume.

## Anti-references

- **Generic distributor / SaaS templates.** Rounded-corner card grids, icon-above-heading feature
  rows, gradient hero blobs, a tracked-caps eyebrow stamped over every section.
- **Stock aviation romance.** Jets at sunset, silhouetted engineers, tarmac-at-dawn photography. The
  product is a fastener with a part number, and the imagery should behave accordingly.
- **Badge walls with no substance.** Certification logos as decoration, unlabelled, linking nowhere.
  Credentials must carry a text label and lead to real evidence.
- **The current live site's form patterns** — placeholder-only labels, colour-only error states,
  unlabelled icon buttons. The rebuild fixes these rather than reproducing them.
- **Editorial-magazine affectation.** Display serif, italic drop caps, broadsheet grids. ASAP is an
  instrument, not a periodical.

## Design Principles

1. **One conversion, everywhere.** Every surface offers a path to an RFQ, and a search never ends on
   an empty page — no match routes to a pre-filled quote. Guard the accent colour accordingly: it
   marks the RFQ and nothing else, because if everything is the signal, nothing is.
2. **Show the part, not the pitch.** Density is the value proposition. Tables, part numbers, specs,
   and tabular numerals do more selling here than any headline. Prefer bands and tables over cards.
3. **Credentials are claims, not decoration.** Every certification, accreditation, and compliance
   statement is text-labelled, verifiable, and retired the moment it stops being defensible.
4. **Precision reads as trust.** Sharp corners, hairline rules, one grotesque, monospaced part
   numbers. The site should feel like a well-made instrument, because that is the promise being made
   about the parts.
5. **Nothing critical is gated on JavaScript.** Buyers arrive from search on restricted networks and
   headless crawlers index the long tail. Content ships visible; reveals only enhance. Primary paths
   — search, quote entry, navigation — work without hydration.

## Accessibility & Inclusion

Target is **WCAG 2.2 AA**, guaranteed at the token layer rather than patched per page; the measured
contrast table and the per-component checklist live in [`DESIGN.md`](DESIGN.md) §8.

Non-negotiables that follow from the audience:

- **Colour is never the only signal.** Stock status, form errors, and emphasised data all carry text
  or an icon in addition to colour — relevant for a defence-procurement audience where colour-vision
  deficiency is common and screen conditions are poor.
- **Keyboard-complete, with visible focus.** The focus indicator uses a high-contrast colour (forest
  on light, teal on dark) — never the lime accent, which fails 3:1 on cream.
- **`prefers-reduced-motion` and `prefers-contrast: more` are both honoured** at the token level.
- **Touch targets ≥ 44 × 44 px**, body text ≥ 16px, and layouts that survive the 1.4.12 text-spacing
  override — buyers work on phones on a shop floor as often as on a desktop.
- **Screen-reader passes are mandatory on the RFQ flow**, the north-star conversion.
