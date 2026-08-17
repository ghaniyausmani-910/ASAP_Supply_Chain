# ASAP Supply Chain — Site Audit ("Skeleton")

> **Purpose:** A complete map of the *existing* [asap-supplychain.com](https://www.asap-supplychain.com/)
> before the redesign. Documents what every page does, its sections, functionality, flow, content, and
> CRO/UX observations — so the Next.js/React rebuild knows exactly what to preserve and improve.
>
> **Redesign priorities:** CRO first → UX → UI quality.
> **Phase:** 1 — Audit / skeleton. **Status: COMPLETE** (27 representative pages covering every template).
> **Last updated:** 2026-08-11

**How to read this doc:**
- **§0 Executive Summary** — the whole site in one screen (funnel, templates, top findings). Start here.
- **§1 Overview** — business, audience, core conversion.
- **§2 Global Elements** — chrome reused on every page (header, nav, sidebar, footer, RFQ, chat…).
- **§3 Core Flows (MUST-FOLLOW)** — the authoritative interaction blueprints (RFQ, search, browse, cart, BOM, contact). **This is the functional spec the rebuild must implement.**
- **§4 Sitemap** — every audited page + its template type.
- **§5 Component Inventory** — the React component library implied by the audit + flows.
- **§6 Page Audits** — full per-page detail (sections, flow, content, CRO flags, open questions).
- **§7 Synthesis** — templates→build map, cross-cutting CRO findings, open questions, Phase-2 readiness.

> **Baseline principle (agreed):** **Content & content-types are preserved** from the live ASAP Supply
> Chain site (parts data, page types, copy, taxonomy — as documented in §1–§6). **Interaction &
> functionality follow the §3 Core Flows** — which are the target spec and *may introduce net-new
> capability the live site lacks* (cart / multi-part quote builder, Add-to-cart per row, Cmd-K command
> palette, client-side BOM parser, rich part-detail leaf, analytics events). Where a flow contradicts
> current behavior, **the flow wins** (current behavior is noted as "as-is / legacy").

> ⛔ **CONTENT OVERRIDE (2026-08-15) — no "No China Sourcing" claim, anywhere.** This rule outranks every
> other line in this document. §1–§6 record the **live site's** copy as it was audited, and that copy
> repeatedly used a "No China Sourcing" / "China-Free Supply Chain" / "never from China" pledge. **That
> claim is retired and must never be built, restored, or re-added** — not as a trust badge, tag, label,
> bullet, meta description, hero line, blog post, or catalog boilerplate. Wherever the audit text below
> says "no-China", "China-free", or "NO CHINA SOURCING" as part of a standard trust block, build the
> neutral equivalent instead: **U.S. fulfillment, export compliance, vetted suppliers / no grey markets or
> unauthorized brokers, full origin transparency, and traceable sourcing.** Do not substitute another
> country name — the differentiator is provenance and vetting, not country-of-origin exclusion.
>
> **Implementation contract — this doc IS the build plan.** The agent implementing the redesign (Claude)
> works **directly from this file**, so:
> - **Self-contained:** everything needed to build is here — do **not** rely on chat history. If a detail
>   is missing, it is an open `[confirm]` item to resolve with the client, **not** something to assume.
> - **Names are literal contracts:** component names (`<CatalogTable>`, `<RfqForm>`, `<PartDetail>`…),
>   routes (`/api/rfq`, `/rfq/search?partno=`, `/instant-rfq`, `/search?q=`, `/api/contact`), analytics
>   events (`rfq_start` → `rfq_form_start` → `generate_lead`, `contact_submit`), and the `ASAP-XXXXXX`
>   reference format are used **verbatim in code** — do not rename.
> - **Precedence:** §3 Core Flows = the functional contract (flow wins over live "as-is"); §1–§6 define the
>   content / content-types to preserve; §5 = the component library to build; §7 = the build map.
> - **Blockers first:** anything marked `[confirm]` or listed in §7.3 / §7.4 must be resolved **before**
>   building the piece it affects.
> - **Build order:** follow §7.5 (conversion spine → global chrome → catalog/directory engines → ⭐ net-new
>   surfaces → search-first IA + SEO/redirects).
> - **Definition of done (per template/flow):** matches its §3 flow spec + §5 component contract, fires the
>   specified analytics events, preserves the §1–§6 content/content-types, and is responsive + accessible.
> - **Keep the plan live:** as pieces are built, update status in §4 and §7 so this file stays the single
>   source of truth, and **regenerate `SITE-AUDIT.pdf`** after edits so the two never drift.

---

## 0. Executive Summary

**What this site is:** a B2B aviation/aerospace/defense parts distributor. It is **not** an e-commerce
cart/checkout site — the entire site exists to drive **one conversion: a submitted RFQ (Request for
Quote)**. Phone and email are secondary. Everything below serves that funnel.

**The target funnel (per §3 Core Flows — every path ends in a lead, never a dead end):**

```
Entry → Discovery → Leaf → CONVERSION
  homepage / SEO landing / nav / search / Cmd-K palette
        │
        ├─ browse: catalog table  ─┐
        ├─ browse: directory index ─┤   ┌─ every row: [RFQ] or [Add to cart]
        ├─ browse: NSN taxonomy    ─┼──▶ PART DETAIL PAGE ─┐
        ├─ search (scoped + palette)┘    (specs + dual CTA) │
        │        └─ no match → pre-filled quote (no dead end)│
        │                                                     ▼
        ├─ mini-forms (hero/row/sidebar) ─ pass values by URL ─▶ CANONICAL RFQ FORM ─┐
        ├─ RFQ CART (multi-part quote builder, no prices) ──────────────────────────┤─▶ POST /api/rfq ✅
        └─ BOM upload → client-side parse → editable review table ───────────────────┘   (ASAP-XXXXXX ref
                                                                                            + 15-min SLA)
  Contact (general, non-part) ─────────────────────────────────────────────▶ POST /api/contact ✅
```

Key rule: **mini-forms collect the minimum and hand off pre-filled; only the canonical full form + the
cart actually submit a lead.** See §3 for the exact entry-points, routes, events, and converters.

**The whole site = global chrome + ~10 page/flow templates.** Once these are built as components, the
thousands of URLs are just data:

| # | Template | Example pages | Notes |
|---|----------|---------------|-------|
| 1 | **Home** | / | Bespoke landing; many mini-form RFQ entry points |
| 2 | **Content + sidebar** | Quality, About Us | Static copy + product sidebar |
| 3 | **Catalog table** | Military, Hot Stock, AS/BAC/MS/NAS Std Parts, Featured Parts | Paginated; **per-row dual CTA (RFQ + Add-to-cart)**; filter-within-results; configurable columns |
| 4 | **Directory index (A–Z / numeric)** | Aviation/Connector/NSN Manufacturer & Part-Type, Parts-by-NIIN/NSN | Jump-nav + alpha pills + in-page search |
| 5 | **Grouped taxonomy table** | Parts by FSC (+ CAGE) | Best-structured browse (code+desc+count) |
| 6 | **Lookup landing** | NIIN Lookup | *Consolidate* into search/directory (redundant) |
| 7 | **Blog listing / post** | Blog | Card grid + blog sidebar; **add lead capture** |
| 8 | **Part detail (leaf)** ⭐ | per-part pages (target) | Specs + trust + **Add-to-cart + compact in-page RFQ**; the conversion core |
| 9 | **RFQ cart / quote builder** ⭐ | /cart (target, net-new) | Multi-part quote, no prices, localStorage, sticky contact form |
| 10 | **Contact / lead form** | Contact Us | `/api/contact`; "Message received" card |
| — | **Cmd-K command palette** ⭐ | global (net-new) | Search + quick links + no-dead-end resolver |

⭐ = net-new vs the live site (per agreed Core Flows).

**Top CRO opportunities (detailed in §7):**
1. **Search-first + no dead ends.** Catalogs run to **925 / 1,679 / 7,319 / 2,808 pages** with *pagination
   only* — no in-table search/filter. Adopt Flow B/C: scoped search + Cmd-K palette + filter-within-results,
   and the rule that a no-match always routes to a pre-filled quote.
2. **The part-detail leaf is the whole ballgame.** Every path terminates there; target = specs + dual CTA
   (Add-to-cart + compact RFQ). Highest-leverage page to design first.
3. **One canonical RFQ form** with mini-form hand-off (query-param pre-fill), AOG checkbox, Company Type +
   Need-By lead-qual, point-of-submit reassurance, progressive disclosure, server reference, re-entrancy
   guards. Replaces today's 3–4 inconsistent submitting forms.
4. **Add the RFQ cart** (multi-part quote builder) + Add-to-cart on every row — net-new, per Flow C/D.
5. **Blog lead capture** — high-intent posts ("How to Submit an RFQ") currently dead-end.
6. **Consolidate redundant NSN pages** (NIIN Lookup / Parts-by-NIIN / Parts-by-NSN) — splits SEO authority.
7. **Data quality & naming** — machine-generated part-type entries, "NA" manufacturers, "Avl" vs real qty,
   and the "ASAP Supply Chain" vs "ASAP Semiconductor" brand-name mix.

**Not yet captured from the live site (fill early in Phase 2):** the live **per-part quote page** and any
**thank-you/confirmation** page. Note: the *target* leaf is the **rich part-detail page** in §3/§6 (agreed),
which supersedes the live site's simple quote page.

---

## 1. Overview

- **Business:** Aviation / aerospace parts distributor (new & obsolete components), owned by ASAP
  Semiconductor. Based in Anaheim, California. U.S.-based fulfillment with export-regulation compliance
  and a stated "no China sourcing" policy.
- **Scale / positioning claims:** 2+ billion parts available, 150+ million parts sold, 60+ thousand
  customers. Certifications: AS9120B, ISO 9001:2015, FAA AC 00-56B accredited; BBB A rating.
- **Target audience:** Procurement / purchasing agents, MRO buyers, government/military aviation buyers,
  OEM supply-chain teams sourcing specific part numbers, NSNs, or manufacturers.
- **CORE CONVERSION = RFQ (Request for Quote).** This is *not* a cart/checkout site. Success = a
  submitted quote request. Secondary conversions: phone (+1-714-705-4780), email
  (sales@asap-supplychain.com).
- **Tech target for redesign:** Next.js / React. Sections documented as reusable components below.
- **Key data question (to confirm):** part data, "recently ordered" lists, and search results appear
  database-driven — need to understand the data source/API for Phase 2.

---

## 2. Global Elements (audited once, reused on every page)

> User to supplement anything not visible to a crawler (marked _[confirm]_).

- **Utility top bar** — `<TopBar>` [S]: logo ("ASAP Supply Chain — an ASAP Semiconductor website"), a
  global part search (input + "Part Number" dropdown + search button), phone `+1-714-705-4780`, email
  `sales@asap-supplychain.com`, and a red **`INSTANT RFQ`** button. Persistent across pages.
- **Global part search** — `<PartSearch>` [D]: placeholder "Enter Part Number, Manufacturer, Part
  Types…" with a category/type dropdown. **Target (§3 Flow B):** scoped type selector (Part Number / NSN /
  CAGE / Manufacturer) + ranked autocomplete (prefix > substring > secondary-field, highlighted); shares
  the `<SearchResolver>` **no-dead-end rule** (match → `/search?q=`, no-match → `/rfq/search?partno=`).
- ⭐ **Command palette** — `<CommandPalette>` [D] (net-new, §3 Flow B): global **Cmd-K** modal w/
  focus-trap; curated zero-state (browse + quick links); live typeahead grouped into **Parts** and
  **Pages**; Enter on a no-match → "Press Enter to request a quote."
- **Main navigation & mega-menus** — `<MainNav>`: Home · Quality · About Us · **Aviation** (manufacturers,
  hardware, bearings, fasteners, standard parts) · **Connector** (manufacturers, part types) · **NSN**
  (NIIN lookup, FSC, CAGE) · **Featured Parts** · Military Aviation · Hot Stock Parts · Blog · Contact Us.
  _[confirm: which items open mega-menus vs. link directly; full sub-item lists]_
- **RFQ form** — `<RfqForm>` / `<RfqModal>` [D] — **highest-priority component.** _As-is:_ several
  separate submitting forms (hero/inline/sidebar 3-field, modal 6-field: Part Number, Manufacturer, Part
  Type, NSN, NIIN, CAGE Code + Qty, Email). **Target (§3 Flow A):** ONE canonical full form that submits;
  everything else is a `<MiniRfqBar>` that passes values by query param. Adds AOG checkbox (auto-sets
  Need-By=Immediately), Company Type + Need-By lead-qual, progressive disclosure (BOM collapses part
  fields), point-of-submit reassurance, **`POST /api/rfq`** → server-issued **`ASAP-XXXXXX`** reference +
  15-min SLA panel, re-entrancy guards; events `rfq_start` → `rfq_form_start` → `generate_lead`.
- ⭐ **RFQ cart / quote builder** — `<RfqCart>` [D] (net-new, §3 Flow D): an **RFQ cart, not a checkout**
  (no prices/totals). Add from any row or "Add line by part number" (draft row self-commits on blur; dupes
  fold + flash). localStorage-persisted (hydrate after mount). Sticky `<CartContactForm>` POSTs all lines
  as one RFQ (`method=cart`).
- **BOM / parts-list upload** — `<BomUpload>` [D]: "If You Have Multiple Parts Requirement, You Can Upload
  Your Parts List or BOM Here!" + **Upload File Here** button. **Target (§3 Flow E):** CSV/TXT parsed
  **client-side** (delimiter auto-detect, header-alias map, qty normalise, catalog description lookup) into
  an **editable `<BomReviewTable>`** (invalid rows tinted); XLS/PDF attach for manual; sample-CSV download
  + email fallback on parse failure; submits via `/api/rfq` (`method=bom`).
- **Exit-intent popup** — `<ExitRfqPopup>`: RFQ prompt on exit. _[confirm: trigger + contents]_
- **Breadcrumbs** — `<Breadcrumbs>` [S]: e.g. `Home / Quality`. Present on inner pages.
- **Inner-page right sidebar** — `<PageSidebar>` (appears on inner/content pages), composed of:
  - `<SidebarRfq>` [D] — "Send Instant RFQ" box (Part Number, Quantity, Email → **Get A Quote**), red header.
  - `<SidebarLinkList title, items[]>` [D] — reused blocks: "Top Aerospace Industry Manufacturers",
    "Popular Aircraft Part Types", "Complete Aerospace and NSN Parts Purchasing Platform" (credential list).
- **Live-chat widget** — `<ChatWidget>` [D]: assistant persona is **Bolt** ("Chat with Bolt"); opens with
  "I'm Bolt, ASAP's sourcing assistant. Before we get started, may I know your name?" + name input.
  _[confirm: provider (Intercom/Drift/custom?), routing, business hours]_
- **Cookie-consent banner** — `<CookieConsent>`: "We use cookies to ensure that we give you the best
  experience… Yes, I Accept Cookies." _[confirm: does it gate any scripts / is it just dismiss?]_
- **Certifications / trust strip** — `<CertBadges>` [S]: AS9120B, ISO 9001:2015, FAA AC 00-56B, BBB A
  rating, plus membership seals (Inc 500, ASA, NBAA, ITAR, NIST 800-171, etc.).
- **Footer** — `<SiteFooter>` [S], columns:
  - *Get In Touch:* 1341 South Sunkist Street, Anaheim, CA 92806 · sales@asap-supplychain.com ·
    +1 (714) 705-4780 · "How are we Doing?" **Take A Survey Now!** link.
  - *Company Information:* Home · About Us · Blog · Quality · Featured Products · Sitemap.
  - *Policies:* Privacy Policy · Cookie Policy · Conflict Minerals Policy · Combating Human Trafficking Policy.
  - *Terms & Conditions:* Supplier Terms and Conditions · Customer Terms and Conditions.
  - *Quick Links:* FAR & DFARS Flow Downs · Legal Notice · Consignment Options.
  - *We Accept:* Visa, Mastercard, American Express (payment icons).
  - *Follow Us:* Instagram, Twitter/X, Pinterest.
  - *Download Browser Extension:* Chrome, Firefox, Microsoft Edge.
  - *Trust callouts:* Fallen Heroes Fund support · "All Orders Fulfilled in the U.S.A. / comply with
    U.S.A. export laws / No exceptions" · "No China Sourcing Pledge."
- **Legal disclaimer** — `<LegalDisclaimer>` [S]: "As an Independent Distributor, ASAP Semiconductor LLC,
  is not affiliated with the manufacturers of the products it sells except as expressly noted otherwise…
  LINKING, FRAMING, MIRRORING, SCRAPING OR DATA-MINING STRICTLY PROHIBITED." © 2025 ASAP Semiconductor LLC.

---

## 3. Core Flows (MUST-FOLLOW) — Authoritative Interaction Blueprints

> These are the reusable interaction blueprints the rebuild **must** implement. The RFQ funnel is the
> spine. Carried from the proven ASAP playbook and agreed as the target spec (net-new capability allowed;
> **content/content-types stay as audited in §1–§6**). Endpoints, event names, and the reference format
> below are the **authoritative contract** for Phase 2 (backend/CRM to implement to match).

### Flow A — RFQ / lead capture (the north-star conversion)

**Design principle:** lightweight **mini-forms everywhere** collect the minimum, then hand off
**pre-filled** to **one canonical full form**. **Only the full form + the cart actually submit a lead.**

| Entry point | Collects | Routes to |
|-------------|----------|-----------|
| Hero quote bar (home) | part / qty / email | `/instant-rfq?partno=&qty=&email=` |
| Catalog per-row "RFQ" button | part number | `/rfq/search?partno=` |
| Search no-match fallback | raw query | `/rfq/search?partno=` |
| Manufacturer chips / CAGE table | manufacturer | `/rfq/search?partno=&type=Manufacturer` |
| Part detail page | part + manufacturer | in-page compact RFQ |
| Cart | all cart lines + contact | `POST /api/rfq` (method=cart) |

**Funnel steps & analytics:** mini-form submit fires **`rfq_start`** and passes values via query params
(user never retypes) → full-form first-field focus fires **`rfq_form_start`** → submit **POSTs JSON to
`/api/rfq`** → server validates email, issues an **authoritative reference** (e.g. `ASAP-K4F2A9`), delivers
the lead → **success panel shows the reference + the 15-minute SLA** → **`generate_lead`** fires
(`method = rfq | cart | bom`).

**What makes it convert (must-keep):**
- **AOG (Aircraft-on-Ground) checkbox** — domain urgency lever; auto-sets "Need parts by = Immediately".
- **Lead-qualification built into the form** — **Company Type** (Manufacturer / Distributor / Airline /
  Broker) + **Need-By window**, with no extra friction.
- **Reassurance at point of submit** — "Quotes back within 15 minutes" + "We never share your information".
- **Progressive disclosure** — attaching a BOM collapses the whole part-details section to just contact info.
- **Server-authoritative reference** — stable, loggable, CRM-ready; shown to the user as proof of receipt.
- **Re-entrancy guards** — submit disables + relabels ("Submitting…") so no duplicate leads.

### Flow B — Search (two surfaces, one routing brain)

- **Header search bar:** scoped **type selector** (Part Number / NSN / CAGE Code / Manufacturer) + **ranked
  autocomplete** (prefix > substring > secondary-field, with match highlighting).
- **Command palette (Cmd-K):** global shortcut; modal with focus-trap; curated **zero-state** (browse
  catalog + quick links); live typeahead grouped into **Parts** and **Pages**; full keyboard nav.
- **The no-dead-end rule:** one **shared resolver** decides the destination — a real catalog match → `/search?q=`;
  anything with **no match → `/rfq/search?partno=`** (a pre-filled quote). A search **never ends on an empty
  page**. In the palette, Enter on a no-match reads "Press Enter to request a quote."

### Flow C — Browse catalog

Mega-menu (hover dropdowns) → category axis page → **Directory Index** (A–Z / numeric, with search + alpha
pills) → `list/[term]` leaf listing → **part detail**. **Every listing row offers both conversion paths
(RFQ *or* Add-to-cart).** Every table has **filter-within-results** + pagination. Breadcrumbs everywhere.

**Part detail page — target leaf spec (`<PartDetail>`, the conversion core):** part identity (part #,
manufacturer, NSN/NIIN/CAGE where known) + description/specs + trust cues (certs, no-China, 15-min SLA);
**dual primary CTA — [Add to cart] + a compact in-page RFQ** (`<RfqForm variant="compact" prefill={part,
manufacturer}>`); related/alternate parts. This supersedes the live site's bare "request a quote" page.

### Flow D — Cart → RFQ (multi-part quote builder)

The cart is an **RFQ cart, not a checkout** — **no prices, no dollar totals.** Add parts from any listing,
or build from scratch via **"Add line item by part number"** (an autocomplete **draft row that
self-commits on blur**, no confirm button; **duplicate part numbers fold into the existing line and flash
it**). State persists in **localStorage** (hydrated *after mount* to avoid SSR mismatch). Cart page =
a scrolling line table + a **sticky contact form that POSTs every line as one RFQ**.

### Flow E — BOM upload

Upload a parts list / BOM. **CSV & TXT parsed client-side** (delimiter auto-detect, header-alias mapping,
quantity normalisation, catalog description lookup) into an **editable review table** (fix part numbers,
pick manufacturers, adjust quantities, drop rows; **invalid rows tinted**). **XLS / PDF attach for manual
processing.** A **sample CSV download** lowers friction; a **parse failure offers an email fallback**.

### Flow F — Contact

Contact form (name / email / phone / company / country / message + **required T&C consent**) **POSTs to
`/api/contact`**; on success the form is **replaced by a "Message received" card** promising a 15-minute
response. Fires **`contact_submit`**.

### Cross-flow contract summary (authoritative)

- **Endpoints:** `POST /api/rfq` (RFQ, cart, BOM leads) · `POST /api/contact` (contact) ·
  `/instant-rfq?partno=&qty=&email=` (hero) · `/rfq/search?partno=&type=` (pre-filled quote / no-match) ·
  `/search?q=` (catalog results).
- **Analytics events:** `rfq_start` → `rfq_form_start` → `generate_lead` (method = rfq | cart | bom) ·
  `contact_submit`. _(Confirm any existing GA4/Ads events to preserve — see §7.3.)_
- **Server reference format:** `ASAP-XXXXXX` (e.g. `ASAP-K4F2A9`) — shown to user + logged to CRM.
- **Universal guarantees:** no dead-end search; only full-form/cart submit; re-entrancy guards on every
  submit; 15-minute-SLA reassurance at every conversion point.

---

## 4. Sitemap / Page Inventory

| # | Page | URL | Type | Audit status |
|---|------|-----|------|--------------|
| 1 | Home | / | home | ✅ audited (open questions pending) |
| 2 | Quality | /quality | informational (content + sidebar) | ✅ audited |
| 3 | About Us | /about-us/ | informational (content + sidebar) | ✅ audited |
| 4 | Military Aviation | /military-aviation/ | catalog / listing (table + sidebar) | ✅ audited |
| 5 | Hot Stock Parts | /top-aircraft-parts/ | catalog / listing (part-level table + sidebar) | ✅ audited |
| 6 | Blog | /blog/ | blog listing (card grid + blog sidebar) | ✅ audited |
| 7 | Contact Us | /contact-us/ | contact / lead form | ✅ audited |
| 8 | Aviation › Manufacturer | /aviation/manufacturer/ | directory index (A–Z + sidebar) | ✅ audited |
| 9 | Aviation › Hardware (Part Type) | /aviation/part-type/ | directory index (A–Z + sidebar) | ✅ audited |
| 10 | Aviation › Bearings | /aviation/bearings/ | directory index (A–Z + sidebar) | ✅ audited |
| 11 | Aviation › Fasteners | /aviation/fasteners/ | directory index (A–Z + sidebar) | ✅ audited |
| 12 | Aviation › AS Standard Parts | /aviation/as-standard-parts/ | catalog / listing (part-level table + sidebar) | ✅ audited |
| 13 | Aviation › BAC Standard Parts | /aviation/bac-standard-parts/ | catalog / listing (part-level table + sidebar) | ✅ audited |
| 14 | Aviation › MS Standard Parts | /aviation/ms-standard-parts/ | catalog / listing (part-level table + sidebar) | ✅ audited |
| 15 | Aviation › NAS Standard Parts | /aviation/nas-standard-parts/ | catalog / listing (part-level table + sidebar) | ✅ audited |
| 16 | Connector › Manufacturer | /connector/manufacturer/ | directory index (A–Z + sidebar) | ✅ audited |
| 17 | Connector › Part Type | /connector/part-type/ | directory index (A–Z + sidebar) | ✅ audited |
| 18 | NSN › Manufacturer | /nsn/manufacturer/ | directory index (A–Z + sidebar) | ✅ audited |
| 19 | NSN › NIIN Lookup | /niin-lookup/ | lookup landing (search + code grid + sidebar) | ✅ audited |
| 20 | NSN › Part Type | /nsn/part-type/ | directory index (A–Z + sidebar) | ✅ audited |
| 21 | NSN › Parts by FSC | /nsn/fscs/ | grouped taxonomy/reference table (full-width, no sidebar) | ✅ audited |
| 22 | NSN › Parts by NIIN | /nsn/niin-parts/ | directory index (numeric 0–9 grouping + sidebar) | ✅ audited |
| 23 | NSN › Parts by NSN | /nsn/nsn-parts/ | directory index (numeric 1–9 grouping + sidebar) | ✅ audited |
| 24 | NSN › CAGE Codes | /nsn/cage-codes/ | paginated reference table (CAGE→manufacturer + sidebar) | ✅ audited |
| 25 | Featured Parts › Aircraft Backshell Adapter Parts | /aircraft-backshell-adapter-parts/ | catalog / listing (curated featured set + sidebar) | ✅ audited |
| 26 | Featured Parts › Aircraft Refueler Parts | /aircraft-refueler-parts/ | catalog / listing (curated featured set + sidebar) | ✅ audited |
| 27 | Featured Parts › Aircraft Rubstrip Parts | /aircraft-rubstrip-parts/ | catalog / listing (curated featured set + sidebar) | ✅ audited |

_27 representative pages audited — covers every template. Leaf pages (per-part quote, blog post,
per-manufacturer/FSC/CAGE child lists) and minor static pages (policies, sitemap, 404) are noted in §7.4._

**Target pages (net-new / net-changed per §3 Core Flows — build in Phase 2, no live equivalent to audit):**

| Page / surface | Template | Flow |
|----------------|----------|------|
| Part detail (leaf) ⭐ | `<PartDetail>` (specs + Add-to-cart + compact RFQ) | A, C |
| RFQ cart / quote builder ⭐ | `<RfqCart>` + `<CartContactForm>` at `/cart` | C, D |
| Canonical RFQ form ⭐ | `<RfqForm>` at `/instant-rfq`, `/rfq/search` | A, B |
| Search results ⭐ | `/search?q=` (catalog match) | B |
| BOM review ⭐ | `<BomReviewTable>` (post-upload) | E |
| RFQ success / confirmation ⭐ | `<RfqSuccessPanel>` (`ASAP-XXXXXX` + SLA) | A |
| Command palette ⭐ | `<CommandPalette>` (global overlay) | B |

---

## 5. Reusable Component Inventory

> Recurring sections logged as candidate React components (with hinted props/data shape) so Phase 2 can
> build the component library directly from this audit. **[S]** = static, **[D]** = dynamic/DB-driven.
> Components marked ⭐ are **net-new per §3 Core Flows** (not on the live site).

| Component | Role | Data | Seen on |
|-----------|------|------|---------|
| `<TopBar>` | Logo, search, phone/email, Instant RFQ | [S]+[D] | Global |
| `<MainNav>` | Primary nav + mega-menus | [D] taxonomy | Global |
| `<PartSearch>` | Global part/manufacturer search | [D] | Global |
| `<RfqModal>` / `<RfqForm>` | The quote-request form (core conversion) | [D] submit | Global |
| `<BomUpload>` | Bulk parts-list / BOM file upload | [D] | Global + Home |
| `<CertBadges>` | Certification & membership seals | [S] | Global |
| `<SiteFooter>` | Footer link columns, trust callouts | [S] | Global |
| `<HeroRfq heading, subcopy, bgImage>` | Hero w/ short RFQ form (Part#, Qty, Email) | [S]+[D] | Home |
| `<StatsBanner items[]>` | 3-up credibility stats w/ imagery | [S] | Home |
| `<PartCard partNumber, manufacturer, image, ctaHref>` | Part tile → quote page | [D] | Home |
| `<PartCarousel title, items[]>` | Horizontally-scrolling part cards | [D] | Home (Best-Selling) |
| `<IntroCopyBlock copy, imageCollage>` | About/positioning text + photo collage | [S] | Home |
| `<ValueProps items[]>` | 4-up icon + label value propositions | [S] | Home |
| `<ManufacturerGrid logos[], featureImage>` | Manufacturer logos + link out | [D] | Home |
| `<InlineRfqForm>` | Compact "Submit a Quote" form block | [D] submit | Home |
| `<RecentlyOrdered items[]>` | 2-col list of recently-ordered parts | [D] | Home |
| `<LinkColumns title, columns[]>` | Multi-column link lists (part #s, mfrs, hardware) | [D] | Home |
| `<BomUploadBanner>` | Full-width CTA banner for BOM upload | [S] | Home + Quality |
| `<Breadcrumbs>` | `Home / …` trail | [S] | Inner pages |
| `<PageSidebar>` | Right rail on inner pages (wraps the below) | — | Inner pages |
| `<SidebarRfq>` | Compact RFQ box in sidebar | [D] submit | Inner pages |
| `<SidebarLinkList title, items[]>` | Reusable sidebar link block (mfrs / part types / credentials) | [D] | Inner pages |
| `<ContentBody>` | Main article/copy column on content pages | [S] | Quality (+ likely About, policies) |
| `<CertBadgeRow items[]>` | Row of large certification banner images | [S] | Quality |
| `<ChatWidget>` | Live-chat launcher | [D] | Global |
| `<CookieConsent>` | Cookie acceptance banner | — | Global |
| `<CatalogTable columns[], rows[]>` | Paginated listing table w/ per-row RFQ | [D] | Catalog pages (Military Aviation) |
| `<CatalogRow model, type, category, qty, rfqHref>` | One table row → quote page | [D] | Catalog pages |
| `<Pagination current, total>` | Page navigation for catalog tables | [D] | Catalog pages |
| `<PageIntro heading, copy>` | SEO intro copy block above a catalog table | [S] | Catalog pages |
| `<BlogGrid cards[]>` | 3-col responsive grid of post cards | [D] | Blog |
| `<BlogCard category, title, date, author, excerpt, href>` | Blog post teaser card | [D] | Blog |
| `<BlogSidebar>` | Blog rail: search + categories + recent + social | [D] | Blog (+ post pages) |
| `<BlogSearch>` | Search-within-blog input | [D] | Blog |
| `<BlogCategories items[]>` | Category filter links | [D] | Blog |
| `<RecentBlogs items[]>` | Recent-posts link list | [D] | Blog |
| `<TwitterFeed handle>` | Embedded X/Twitter feed | [D] external | Blog |
| `<ContactForm fields[]>` | General contact/lead form | [D] submit | Contact |
| `<AddressCard>` | Address + phone + email panel w/ photo | [S] | Contact |
| `<MapEmbed>` | Embedded Google Map of HQ | [D] external | Contact |
| `<AlphabetIndex sections[]>` | 0-9 / A-Z jump nav + View All | [S] | Directory pages |
| `<DirectoryLetterBlock letter, items[], viewAllHref>` | Per-letter grid of links + "View All" | [D] | Directory pages |
| `<InPageSearch placeholder>` | Filter/search within a directory ("by Manufacturer Name") | [D] | Directory pages |
| `<SeoContentBlock headings[], bullets[]>` | Long-form SEO intro w/ sub-headings + bullets | [S] | Directory / category pages |
| `<LookupLanding intro, searchBox, codeGrid>` | Educational copy + search + flat grid of codes → detail | [D] | NIIN Lookup (+ likely FSC/CAGE) |
| `<CodeGrid codes[], hrefPattern>` | Flat multi-column grid of numeric codes (no A–Z grouping) | [D] | Lookup pages |
| `<GroupedCodeTable groups[]>` | Taxonomy table grouped by header, rows = code + description + count | [D] | FSC page (likely CAGE) |
| ⭐ `<RfqForm variant, prefill>` | **Canonical** full RFQ form — AOG, Company Type, Need-By, progressive disclosure, re-entrancy guard; the only RFQ that submits (§3 Flow A) | [D] submit | Part detail, /instant-rfq, /rfq/search |
| ⭐ `<MiniRfqBar collects[], routesTo>` | Lightweight capture (part/qty/email or part#) that passes values by query param to the canonical form | [D] | Hero, catalog rows, sidebar |
| ⭐ `<AddToCartButton part>` | Adds a line to the RFQ cart (dual CTA alongside RFQ on every row) | [D] | Catalog rows, part detail |
| ⭐ `<RfqCart>` | Multi-part quote builder — scrolling line table, add-by-part-number draft row, dupe-fold, localStorage-persist | [D] submit | /cart |
| ⭐ `<CartContactForm>` | Sticky contact form that POSTs all cart lines as one RFQ | [D] submit | /cart |
| ⭐ `<CommandPalette>` | Cmd-K modal: zero-state + grouped typeahead (Parts/Pages) + no-dead-end resolver | [D] | Global |
| ⭐ `<SearchResolver>` | Shared routing brain: match → `/search?q=`, no-match → pre-filled quote | [D] logic | Global (header search + palette) |
| ⭐ `<PartDetail part>` | **Target leaf** — specs + trust + Add-to-cart + compact in-page RFQ | [D] | per-part pages |
| ⭐ `<BomReviewTable rows[]>` | Editable client-side BOM parse result (fix/pick/adjust/drop; invalid rows tinted) | [D] | BOM upload flow |
| ⭐ `<RfqSuccessPanel reference, sla>` | Post-submit confirmation: shows `ASAP-XXXXXX` + 15-min SLA | [S] | After any lead submit |
| `<FilterWithinResults>` | In-table filter/typeahead for catalog + directory tables (§3 Flow C) | [D] | Catalog / directory pages |

_See §7.1 for how these components map to the page/flow templates that power the whole site._

---

## 6. Page Audits

> One entry per page, using the agreed template. Describes the **live (as-is)** site; where §3 Core Flows
> change a page's behavior, the flow is the target (see the "as-is / legacy" notes).

<!-- Template:
### <Page name> — <URL>
- **Page type:**
- **Purpose & primary conversion goal:**
- **Sections (top → bottom):** (each = candidate component; note data source & reuse)
- **Functionality & interactive elements:**
- **Process / flow:**
- **Content inventory:** (headings, copy, part data, images, trust signals, SEO title/meta)
- **CRO / UX observations:**
- **User-supplied notes:** (not-visible behavior)
- **Open questions:**
-->

### Homepage — https://www.asap-supplychain.com/

- **Page type:** Home / landing.
- **SEO:** Title — "Aircraft Parts Supplier – Fast Quotes Online | ASAP Supply Chain". Meta description
  _[confirm — not exposed in HTML we fetched]_.
- **Purpose & primary conversion goal:** Establish credibility and route every visitor into an **RFQ**.
  Multiple RFQ entry points (top-bar button, hero form, mid-page inline form, exit popup) + BOM upload for
  bulk buyers. Part cards act as secondary funnels into per-part quote pages.

- **Sections (top → bottom):** _(each = candidate component; [S]=static, [D]=dynamic)_
  1. **Global TopBar + MainNav** — `<TopBar>`, `<MainNav>` (see §2).
  2. **Hero** — `<HeroRfq>` [S]+[D]: heading "Proudly Supporting The USA And Her Allies" over an
     aircraft/jet-engine photo; overlaid card "Submit an RFQ Form and Get an Interactive Online Quote"
     with a short form (**Part Number, Quantity, Email Address → Request For Quote**) and reassurance
     "Guaranteed quotes back within 15 minutes, 24/7 x 365".
  3. **Stats banner** — `<StatsBanner>` [S]: 3 tiles over warehouse imagery — **150+ Million Parts Sold**,
     **2+ Billion Parts Available for Aviation Aftermarket Spares / Board Level Components**,
     **60+ Thousand Happy Customers**.
  4. **Best-Selling Aircraft and NSN Parts** — `<PartCarousel>` of `<PartCard>` [D]: part image, part
     number, manufacturer (e.g. DYNC 10202-000-0-24 / GE Aviation; BACC13Y3A65 / Boeing;
     3100-30U9999LN / TE Connectivity; 22081-018 / Bell Helicopter; GRM155R71C104KA88D / Murata). Left/right
     carousel arrows. Cards link to per-part quote pages.
  5. **Intro / positioning copy** — `<IntroCopyBlock>` [S]: "An Unmatched Supply Chain for Aviation and
     Aircraft Parts" — 4 paragraphs (independent distributor, no-China policy, defense/OEM sourcing,
     AS9120B/ISO 9001/FAA AC 00-56B, ATA 100 shipping) + photo collage of warehouse/packing + an
     AS9120 seal graphic.
  6. **Value props** — `<ValueProps>` [S]: 4 icons — Guaranteed On-Time Delivery · Over 5100
     Manufacturers · Customized & User-Friendly Database · Complete Purchasing Solutions.
  7. **Trending List of Aviation Parts Manufacturers** — `<ManufacturerGrid>` [D]: logos (3M, Airbus,
     Allen-Bradley, Goodrich, Honeywell Aerospace, Eaton, Linear Technology, Littelfuse, TE Connectivity)
     beside a jet-engine feature image + vertical "MANUFACTURERS" label.
  8. **Submit a Quote (inline) + Recently Ordered Parts** — `<InlineRfqForm>` [D] ("Submit a Quote and
     We'll Get Back to You Shortly": Part Number, Quantity, Email Address → **INSTANT RFQ**, "Guaranteed
     quotes back within 15 minutes") beside `<RecentlyOrdered>` [D] 2-col list (Radios Altimeter Antenna,
     Adapter, Staking Tool Roller, Transducer Pressure Strn Gauge, Valve Safety Relief, Radios Altimeter
     Antenna, Strap Assembly Main Rotor, Tape Insulation Electrical — each w/ part #), over a technical
     line-drawing.
  9. **Three link-list blocks** — `<LinkColumns>` [D]: **Mostly Quoted Aircraft Parts Numbers** (part #s),
     **Top Aircraft Parts Manufacturers** (Tripp Lite, Avdweb Mfg Inc, Eurocopter France, Hosler Inc, Dbon
     Elco Inc, Axis Systems Inc, Hydraflow, Grinnell Corp, Freightliner Corp, Lipe Corp…), **Top Selling
     Aviation Hardware** (Compressor, Stud Bonded, Jumper Assy, Pressure Switch, Relay, Dipstick,
     Controller, Ignition System, Smoke Detector, Bearing Ball…). Each links to category/part pages.
  10. **Certifications & Memberships** — `<CertBadges>` [S]: row of seals (Inc 500, ASA, NBAA, ITAR,
      Visual Compliance, FAA, ESD, AS9100, NIST 800-171, 2024/2025 awards…).
  11. **BOM upload banner** — `<BomUploadBanner>` [S]: "If You Have Multiple Parts Requirement, You Can
      Upload Your Parts List or BOM Here!" + **Upload File Here** button, over a facility photo.
  12. **Global SiteFooter + LegalDisclaimer** (see §2).

- **Functionality & interactive elements:** global search; 3 distinct RFQ forms (hero short form, inline
  mid-page form, top-bar Instant RFQ → modal); part-card links to quote pages; manufacturer/part/hardware
  link lists; carousel controls on best-sellers; BOM/parts-list file upload; exit-intent RFQ popup;
  survey link; browser-extension downloads.
- **Process / flow:** Visitor lands → trust signals (stats, certs, no-China pledge) → chooses a path:
  (a) type a part into hero/inline form → RFQ; (b) click a part card → per-part quote page → RFQ;
  (c) upload a BOM for bulk; (d) call/email. Everything converges on the RFQ.
- **Content inventory:** captured per-section above (headings, copy, part data, manufacturer logos, trust
  badges, imagery). Heavy reliance on dynamic part/manufacturer data.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: multiple low-friction RFQ entry points; concrete reassurance ("quotes back in 15 min, 24/7");
    dense trust signals; clear no-China / made-in-USA differentiator.
  - Watch: page is very long and link-dense (SEO-driven link lists may dilute the primary RFQ CTA);
    three near-identical RFQ forms could be consolidated/clarified; hero headline is patriotic messaging,
    not a value/UVP statement — test a benefit-led headline; heavy stock imagery; certification logos are
    tiny/low-contrast; mobile stacking of the dense link columns needs review; "Recently Ordered / Mostly
    Quoted" lists add credibility but bury the fold — evaluate placement.
- **User-supplied notes _(please fill in)_:** see Open Questions.
- **Open questions:**
  1. **RFQ submit behavior:** where do the hero/inline/modal forms POST? What's the success state
     (thank-you page, inline confirmation, email)? Which fields are required/validated? Any CAPTCHA?
  2. **Global search:** does it autocomplete? Where do results land (dedicated results page URL)?
  3. **BOM upload:** accepted file types, size limit, and post-upload flow?
  4. Are the "Best-Selling / Recently Ordered / Mostly Quoted / Top Manufacturers" lists **live/dynamic**
     (DB or API driven) or hand-curated? What's the data source for Phase 2?
  5. Is there an **exit-intent popup** on the homepage and what does it contain?
  6. Any analytics goals / conversion events currently tracked on this page (GA4, Ads, etc.)?
  7. Meta description + any structured data (schema.org) we should preserve for SEO?

---

### Quality — https://www.asap-supplychain.com/quality

- **Page type:** Informational / trust page — classic two-column layout (main content + `<PageSidebar>`).
- **SEO:** Title — "Our Quality Assurance Policies – ASAP Supply Chain". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Reduce buyer risk by proving quality/compliance rigor, then
  convert via the sidebar `<SidebarRfq>` and the BOM banner. This is a **trust-building** page whose CRO
  job is to reassure procurement/compliance buyers and keep an RFQ one click away in the rail.

- **Sections (top → bottom):** _(main column + right sidebar)_
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `<Breadcrumbs>`: `Home / Quality`.
  3. **Main content** — `<ContentBody>` [S], heading "Quality":
     - Intro: "Every part that leaves our facility carries our name which is why quality at ASAP
       Semiconductor goes beyond meeting industry standards to consistently exceeding statutory and
       regulatory requirements."
     - 7 bulleted commitments (bold label + copy): **Trained Specialists** (zero-guesswork purchasing);
       **Rigorous Inspection** (32-point QC before dispatch); **Regulatory Compliance** (48 CFR
       252.246-7007 & 7008 counterfeit-prevention); **Warranty Protection** (30-day form/fit/function
       warranty); **Full Order Visibility** (track RFQ → delivery); **Verified Sourcing** (full origin
       transparency); **China-Free Supply Chain** (no Chinese grey markets / unauthorized brokers).
  4. **Certification banners** — `<CertBadgeRow>` [S]: six large badge images — AS9120B & ISO 9001:2015 ·
     AS 6081:2012 · ESD S20.20-2014 · FAA AC 00-56B Accreditation · NIST 800-171 Compliant · ISO
     9001:2015 & AS9120 certificate.
  5. **Right sidebar** — `<PageSidebar>`:
     - `<SidebarRfq>` "Send Instant RFQ" [D]: Enter Part Number, Quantity, Email Address → **Get A Quote**.
       _(Note: sidebar variant shows 3 fields; the hero/modal variant shows 6 — reconcile in Phase 2.)_
     - `<SidebarLinkList>` "Top Aerospace Industry Manufacturers" [D]: Tripp Lite, ATR, Persistent Systems
       LLC, Leidos Inc, Allied Wire and Cable Inc, Surefire LLC, Dow Elco Inc, Elma Electronic Inc, Howell
       Electric, Diamond Reo Trucks Inc, Leach International, SAI Hydraulics Inc, Unipower LLC, Pulsetech
       Products, Simmonds Precision, Sealtron Inc, Daniels Manufacturing, Caton Connector Corp, Aviation
       Ground Equipment Corp.
     - `<SidebarLinkList>` "Popular Aircraft Part Types" [D]: Smoke Detector, Charger Battery, Hilok,
       Compressor, Adhesive, Mechanical Helicopter Transmission, Gyroscope Displacement, Pressure Switch,
       Transmitter, Relay, Jumper Assy, Inertial Reference Unit, Stud Bonded, Primer, Cushion Seat, Timer,
       Controller, Pitot Tube, Switch Engine, Ignition System.
     - `<SidebarLinkList>` "Complete Aerospace and NSN Parts Purchasing Platform" [D] (credential list w/
       seals): AS9120B & ISO 9001:2015 · Aviation Suppliers Association Member · FAA AC 00-56B Accredited ·
       AS 6081:2012 · ESD S20.20-2014.
  6. **Certifications & Memberships strip** — `<CertBadges>` [S] (§2, same as homepage).
  7. **BOM upload banner** — `<BomUploadBanner>` [S] (§2).
  8. **Global SiteFooter + LegalDisclaimer** (§2).

- **Functionality & interactive elements:** sidebar RFQ form; sidebar link lists → category/part pages;
  global search & Instant RFQ (top bar); BOM upload; chat widget; cookie banner. Page itself is static
  content — no page-specific interactivity beyond the shared conversion components.
- **Process / flow:** Buyer reads quality/compliance proof → the persistent right-rail RFQ + BOM banner
  keep conversion within reach → or navigates via sidebar link lists into manufacturer/part-type pages.
- **Content inventory:** captured per-section above. Note the compliance specifics (48 CFR references,
  32-point inspection, 30-day warranty) are strong, differentiated copy worth preserving verbatim.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: concrete, credible claims (specific regulations, 32-point QC, warranty) — better than vague
    trust copy; RFQ kept in-view via sidebar; China-free angle reinforced.
  - Watch: sidebar link lists are SEO scaffolding, low value to a human on a *quality* page — they push
    the RFQ box up but add clutter; the six large cert banners **duplicate** the certifications strip
    lower down (redundant); RFQ field-count differs between sidebar (3) and modal (6) — inconsistent;
    long, unbroken bullet list could use icons/visual hierarchy; body copy says "ASAP **Semiconductor**"
    while the site brand is "ASAP **Supply Chain**" — brand-naming inconsistency to resolve.
- **User-supplied notes _(pending)_:** covered by global open questions (RFQ submit, chat provider, etc.).
- **Open questions:**
  1. Are the sidebar link lists identical site-wide or page-specific/personalized?
  2. Should the redesign keep the duplicated cert displays (banners + strip) or consolidate to one?
  3. Confirm brand naming: "ASAP Supply Chain" vs "ASAP Semiconductor" usage rules.

> **Resolved (partial):** The right sidebar on About Us is **identical** to Quality → sidebar link lists
> (`<SidebarLinkList>` blocks) appear **global/site-wide**, not page-specific. Confirm if any page varies.

---

### About Us — https://www.asap-supplychain.com/about-us/

- **Page type:** Informational / company page — standard inner-page template (content + `<PageSidebar>`).
- **SEO:** Title/meta _[confirm — not exposed in fetch]_.
- **Purpose & primary conversion goal:** Explain who ASAP Supply Chain is and why to trust them (scale,
  accreditation, no-China promise, person-to-person service), then convert via the sidebar RFQ / BOM
  banner. Trust + positioning page.

- **Sections (top → bottom):** _(main column + shared right sidebar)_
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / About Us`.
  3. **Main content** — `<ContentBody>` [S], heading "About ASAP Supply Chain":
     - Intro: positioned as "the most accessible one-stop-shop purchasing platform serving the civil and
       defense markets within aviation, commercial, and marine industries" — next-gen procurement,
       combined information-logistics catalogs + supply-chain networks.
     - **"Utilize Asap To:"** bullets — cross-reference parts by CAGE/NSN/NIIN/FSC/part type/aircraft
       type/mil-spec/FAA standards; fulfill **AOG** & mission-critical requirements; secure instant
       competitive quotes; obtain long-lead-time & hard-to-find parts fast; **download the ASAP
       Semiconductor App (App Store & Google Play)**.
     - **"Our Values"** — quality assurance at every level, exceeds export-compliance specs, parts from
       top manufacturers + verified **PMAs**, compliant to form/fit/function, **NO CHINA SOURCING** promise.
     - **"Customer-focused Solutions"** — "strategic purchasing partner," person-to-person communication,
       responsive account management; owned/operated by ASAP Semiconductor LLC; AS9120B, ISO 9001:2015,
       FAA AC 0056B accredited; **99.6 PPIRS** from certified agencies; **100% supplier ratings**.
  4. **Right sidebar** — `<PageSidebar>` (identical to Quality): `<SidebarRfq>` + the 3 `<SidebarLinkList>`
     blocks (Top Aerospace Industry Manufacturers, Popular Aircraft Part Types, Complete Aerospace and NSN
     Parts Purchasing Platform).
  5. **Certifications & Memberships strip** — `<CertBadges>` (§2).
  6. **BOM upload banner** — `<BomUploadBanner>` (§2).
  7. **Global SiteFooter + LegalDisclaimer** (§2).

- **Functionality & interactive elements:** sidebar RFQ; sidebar link lists; global search/Instant RFQ;
  BOM upload; chat; cookie banner. Static content page otherwise. **New feature surfaced:** a native
  **mobile app** (App Store + Google Play) — track for Phase 2 (link/handling in redesign).
- **Process / flow:** Reads positioning + credentials → converts via sidebar RFQ / BOM banner, or explores
  via sidebar link lists.
- **Content inventory:** per-section above. Strong differentiators to preserve: one-stop civil+defense,
  AOG support, PMA sourcing, no-China promise, 99.6 PPIRS, 100% supplier ratings.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: concrete proof points (PPIRS score, supplier ratings, accreditations); clear ICP language
    (AOG, mil-spec, defense).
  - Watch: content is a wall of text with sub-headings but no visual hierarchy/imagery — high-value story
    told flatly; again "ASAP Semiconductor" vs "ASAP Supply Chain" naming mix (App is branded
    "Semiconductor"); no team/facility photos or timeline that a strong About page usually leverages for
    trust; the giant sidebar link lists dominate a page that should be story-led.
- **User-supplied notes _(pending)_:** global open questions apply.
- **Open questions:**
  1. Is the **mobile app** still live/maintained? Should the redesign keep promoting it (and under which
     brand name)?
  2. Are the "99.6 PPIRS" / "100% supplier ratings" claims current and safe to reuse verbatim?

---

### Military Aviation — https://www.asap-supplychain.com/military-aviation/

- **Page type:** Catalog / listing page — **first instance of the catalog template**: SEO intro copy +
  paginated `<CatalogTable>` in the main column, shared `<PageSidebar>` on the right. This template almost
  certainly repeats across Aviation / Connector / NSN / Featured / Hot Stock category pages.
- **SEO:** Title — "Browse Military Aircraft Hardware Parts". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Let buyers browse aircraft-model → components and submit an RFQ
  per model. Conversion = clicking a row's **RFQ** button (dozens of entry points, one per row) or the
  sidebar RFQ. Also heavy SEO landing page for military-aircraft part queries.

- **Sections (top → bottom):**
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / Military Aviation`.
  3. **Page intro** — `<PageIntro>` [S], heading "Military Aircraft Parts and Components Catalog":
     SEO copy — "Have you been searching for parts and components for military aircraft? At ASAP
     Semiconductor, we carry over six billion new, used, and obsolete components…"; defines military
     aircraft (fixed-/rotary-wing), combat vs non-combat types; standard trust/close copy (AS9120B, ISO
     9001:2015, FAA AC 00-56B, no-China, "quote back within 15 minutes").
  4. **Catalog table** — `<CatalogTable>` [D], columns: **Aircraft Model · Aircraft Type · Category · QTY
     · RFQ**. QTY shows **"Avl"** (available; no per-row quantity input — quantity is entered after the
     RFQ click). Each row has its own **RFQ** button → per-model quote page. ~70+ rows.
     - Sample rows: A-10 Thunderbolt II (fighter), EP-3 Ares II (special mission), RC-135V/W Rivet Joint
       (air force), T-38 Talon (air force), QF-4 Aerial Target (drones), NU-1B Otter (navy), KC-10
       Extender (transport), E-3 Sentry/AWACS (air force), C-5 Galaxy (transport), U-2 Dragon Lady…
  5. **Pagination** — `<Pagination>` [D]: "Displaying Page: 1 of 2" with page 1 · 2 controls.
  6. **Right sidebar** — `<PageSidebar>` (same global sidebar: `<SidebarRfq>` + 3 `<SidebarLinkList>`).
  7. **Certifications & Memberships strip** — `<CertBadges>` (§2).
  8. **BOM upload banner** — `<BomUploadBanner>` (§2).
  9. **Global SiteFooter + LegalDisclaimer** (§2).

- **Functionality & interactive elements:** per-row RFQ buttons (bulk of the conversion surface);
  pagination; sidebar RFQ + link lists; global search/Instant RFQ; BOM upload; chat; cookie banner.
  No column sorting/filtering/search *within* the table observed. _[confirm: are rows sortable/filterable?]_
- **Process / flow:** Buyer scans aircraft models → clicks RFQ on the relevant model → lands on a quote
  page (part/model-specific) → submits. Row destination URL pattern _[confirm]_.
- **Content inventory:** intro SEO copy + a long dynamic table of aircraft models/types/categories. Data
  is clearly **DB-driven**.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: dense inventory-breadth signal; every row is an RFQ entry point; good SEO surface.
  - Watch: **no in-table search/sort/filter** on a 70+ row table = poor findability (a filter/typeahead is
    an obvious CRO+UX win); QTY "Avl" is vague (no real stock number); table is visually monotonous (rows
    of identical red RFQ buttons) — hierarchy/scan-ability is weak; pagination hides half the list;
    mobile rendering of a 5-col table needs a card/responsive pattern; intro copy again says "ASAP
    Semiconductor" not "Supply Chain."
- **User-supplied notes _(pending)_:** global open questions apply.
- **Open questions:**
  1. ✅ **Resolved:** a row's **RFQ** button leads to a **per-part "request a quote" page** scoped to
     that specific part/model. _(Still to confirm: exact URL pattern.)_
  2. Is the catalog data live inventory or a static SEO list? What's the data source/API for Phase 2?
  3. Do buyers actually want to browse by aircraft model, or is search the primary discovery path?
     (affects whether we invest in table filtering vs. a search-first redesign.)

---

### Hot Stock Parts — https://www.asap-supplychain.com/top-aircraft-parts/

- **Page type:** Catalog / listing page — **part-level variant** of the catalog template (vs. the
  aircraft-model level on Military Aviation). SEO intro + paginated `<CatalogTable>` + shared sidebar.
  (Nav label "Hot Stock Parts"; breadcrumb/heading use "Top Aircraft Parts".)
- **SEO:** Title _[confirm — likely "Highly Purchased Aircraft Parts"]_. Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Surface high-demand / in-stock parts and drive a **per-part RFQ**.
  Very large SEO surface (37 pages of part numbers). Conversion = row RFQ button or sidebar RFQ.

- **Sections (top → bottom):**
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / Top Aircraft Parts`.
  3. **Page intro** — `<PageIntro>` [S], heading "Trending List of Aviation Parts and Components":
     "84432-11, D5290, CFS1412HA, M12088-5-2S, AMC-1B are just a few of the products… library of top
     aircraft parts. ASAP Supply Chain has become the leading one stop shop… over 6 billion items… only
     independent distributor with a strict No China sourcing policy… quickest lead-times…"
  4. **Catalog table** — `<CatalogTable>` [D], columns: **Part Number · Manufacturer · Part Description ·
     QTY · RFQ**. **QTY shows real numeric stock** (e.g. 768, 969, 30, 252, 698, 1000). Manufacturer may
     be "NA". Each row → per-part quote page via its own **RFQ** button.
     - Sample rows: 84432-11 / NA / spring / 768; D5290 / Desco Corp / gauge pressure / 969; CFS1412HA /
       Delta / obsolete electronic parts / 30; M12088-5-2S / Air Cruisers Company LLC / tape / 252; AMC-1B
       / United Electric Controls / switch / 698; SP47E / Messier Dowty / washer / 69; 8917548-B / NA /
       connector / 1000.
  5. **Pagination** — `<Pagination>` [D]: "Displaying Page: 1 of 37" (1 2 3 … 8 » — deep).
  6. **Right sidebar** — `<PageSidebar>` (global: `<SidebarRfq>` + 3 `<SidebarLinkList>`).
  7. **Certifications & Memberships strip** — `<CertBadges>` (§2).
  8. **BOM upload banner** — `<BomUploadBanner>` (§2).
  9. **Global SiteFooter + LegalDisclaimer** (§2).

- **Functionality & interactive elements:** per-row RFQ buttons; deep pagination (37 pages); sidebar RFQ +
  link lists; global search/Instant RFQ; BOM upload; chat; cookie banner. Again **no in-table
  search/sort/filter** observed.
- **Process / flow:** Buyer scans/searches part numbers → clicks a row's RFQ → per-part quote page →
  submits. Likely also an SEO entry point where visitors land from a part-number Google search.
- **Content inventory:** intro SEO copy + a very large dynamic table of part#/manufacturer/description/qty.
  Clearly **DB-driven live-ish inventory** (real quantities present).
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: real stock quantities build confidence; part descriptions aid scanning; massive long-tail SEO.
  - Watch: **37 pages with no filter/sort/typeahead** is a severe findability problem — nobody paginates
    to page 20; search-within must be a redesign priority; many "NA" manufacturers look low-quality;
    identical red-button rows are visually exhausting; no indication of price/lead-time on the row;
    mobile: 5-col dense table needs responsive cards; "QTY" header is ambiguous (available qty vs. MOQ) —
    clarify. Consider whether "Hot Stock" should be a curated, smaller high-intent list rather than a 37-
    page dump.
- **User-supplied notes _(pending)_:** global open questions apply.
- **Open questions:**
  1. Difference between "Hot Stock Parts" (nav) and this "Top Aircraft Parts" URL/heading — same thing?
     Should the redesign unify the naming?
  2. ✅ **Resolved:** row RFQ → a **per-part quote page** for that specific part number (part pre-filled).
     _(Still to confirm: exact URL pattern.)_
  3. Is QTY the available stock, and is it truly live? Should we display lead-time/price too?

---

### Blog — https://www.asap-supplychain.com/blog/

- **Page type:** Blog listing / content hub — **new template**: card grid (`<BlogGrid>`) + a **blog-specific
  sidebar** (`<BlogSidebar>`, different from the product `<PageSidebar>` — no RFQ box). Individual blog
  post pages are a separate sub-template (not yet audited).
- **SEO:** Title — "Aviation Industry Blogs | ASAP Supply Chain". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Top-of-funnel SEO / thought-leadership to capture organic search
  and build authority. **No direct RFQ mechanism on the page** — conversion relies only on the global top
  bar. Primary goal here is engagement (read post) → eventually funnel to RFQ.

- **Sections (top → bottom):**
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / Blog`.
  3. **Heading** — "Aviation Industry Blogs | ASAP Supply Chain" + "Displaying Page: 1 of 13".
  4. **Post grid** — `<BlogGrid>` of `<BlogCard>` [D], 3 columns × 4 rows (12 per page). Each card:
     category tag (e.g. "Aerospace News" / "Aviation News"), title, "Posted on <date>", author "David
     Sherman", 1–2 line excerpt, **Learn More →** link. Sample titles: "NSN Parts Sourcing Guide…", "PMA
     Parts vs OEM Parts: Aviation Buyers Guide", "How to Submit an RFQ to ASAP Supply Chain", "What Is
     ASAP Supply Chain and How It Serves Aerospace Buyers", "How Is Aircraft Cabin Lighting Used to
     Improve Passenger Comfort", "Proven Ways to Overcome MRO Supply Chain Challenges…".
  5. **Pagination** — `<Pagination>`: page 1 of 13 (« 1 2 3 … 10 »).
  6. **Right sidebar** — `<BlogSidebar>` [D]:
     - `<BlogSearch>` — "Blog Search…" input.
     - `<BlogCategories>` — Aerospace news · Aviation News · electrical connector parts · Helicopter News ·
       Uncategorized.
     - `<RecentBlogs>` — 5 latest post links.
     - `<TwitterFeed handle="@ASAPSupplyChain">` — embedded tweets widget.
  7. **Certifications & Memberships strip** — `<CertBadges>` (§2).
  8. **Global SiteFooter + LegalDisclaimer** (§2). _(Note: **no BOM upload banner** on this template.)_

- **Functionality & interactive elements:** blog search; category filtering; pagination; recent-posts
  links; Twitter embed; card "Learn More" links to post pages. No RFQ/BOM on-page.
- **Process / flow:** Organic visitor lands on a post (from search) or browses grid → reads → **weak path
  to conversion** (only the global top-bar Instant RFQ). Blog cards themselves have no CTA beyond "Learn
  More".
- **Content inventory:** 12 cards/page × 13 pages (~150 posts). Categories skew "Aerospace/Aviation
  News". Single author (David Sherman). No card thumbnails/images (text-only cards).
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: real content depth for SEO; useful buyer-intent topics ("How to Submit an RFQ", "PMA vs OEM")
    that can be converted well.
  - Watch: **biggest CRO gap so far — the blog has no RFQ/lead capture** (no sidebar RFQ, no in-article
    CTA, no BOM banner). High-intent posts like "How to Submit an RFQ" should end with a strong RFQ CTA;
    add contextual CTAs / related-parts links per post in the redesign. Cards are **text-only** (no
    imagery) → visually flat and low CTR; category taxonomy is messy ("Aerospace news" vs "Aviation News"
    overlap, "Uncategorized" exposed); dates span 2023–2026 (freshness varies); Twitter embed is a
    third-party/perf/consent liability — reconsider.
- **User-supplied notes _(pending)_:** global open questions apply.
- **Open questions:**
  1. Is the blog a priority channel for the redesign (invest in it) or maintenance-only?
  2. Confirm the individual **blog post page** layout (does it get a sidebar? any RFQ/related-parts CTA?)
     — please send one post next if the blog matters for CRO.
  3. Should we rationalize the category taxonomy and add post thumbnails?

---

### Contact Us — https://www.asap-supplychain.com/contact-us/

- **Page type:** Contact / general lead-capture form (secondary conversion path to the RFQ flow).
- **SEO:** Title — "Contact ASAP Supply Chain for Aviation & NSN Parts Support". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Capture general inquiries (not part-specific) and expose direct
  contact channels (phone/email/address). Secondary conversion — the RFQ funnel is for part quotes; this
  form is for questions/relationships.

- **Sections (top → bottom):**
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / Contact Us`.
  3. **Heading + intro** — "Contact Asap Supply Chain" / "We'd love to hear from you if you have any
     questions about aircraft parts or services. Complete the form below and one of our representatives
     will contact you."
  4. **Left panel** — `<AddressCard>` [S]: facility photo (Anaheim building) + **Address** 1341 South
     Sunkist Street, Anaheim, CA 92806 · **24/7** +1 (714) 705-4780 · sales@asap-supplychain.com.
  5. **Contact form** — `<ContactForm>` [D], note "**\*** Required Fields Are Compulsory". Fields (2-col):
     First Name\*, Last Name\*, City\*, Select Your Country\* (dropdown), Email\*, Phone\*, Postal Code\*,
     Address (optional), Enter Comments (optional textarea). Consent checkbox: "\* All quotes / sales are
     subject to ASAP Semiconductor's **Terms and Conditions**" (linked). **SUBMIT** button.
     _[confirm: submit endpoint, success/thank-you state, validation, anti-spam/CAPTCHA]_
  6. **Map** — `<MapEmbed>` [D]: embedded Google Map of HQ (was loading/blank in capture).
  7. **Certifications & Memberships strip** — `<CertBadges>` (§2).
  8. **BOM upload banner** — `<BomUploadBanner>` (§2).
  9. **Global SiteFooter + LegalDisclaimer** (§2).

- **Functionality & interactive elements:** contact form w/ required-field validation + country
  dropdown + consent checkbox; map embed; global search/Instant RFQ; BOM banner; chat; cookie banner.
- **Process / flow:** Visitor with a general question fills the form → rep follows up. Part-specific
  buyers are better served by the RFQ flow (this page doesn't have part fields).
- **Content inventory:** heading/intro copy, address block, form fields, T&C link.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: clear channels (24/7 phone, email, address), form is straightforward.
  - Watch: **7 required fields** for a general inquiry is heavy friction — Postal Code/City/Country
    required to ask a question is excessive; reduce to essentials (name, email, message) to lift
    completion. Field labels use placeholder-only (no persistent labels) → accessibility + usability
    issue (labels vanish on input). No inline validation cues visible. Map failed/loaded slowly →
    perf/reliability. Consent line references "ASAP **Semiconductor**" again (brand mix). Consider
    merging/clarifying "Contact" vs "RFQ" so users pick the right path quickly.
- **User-supplied notes _(pending)_:** global open questions apply (esp. form submit behavior).
- **Open questions:**
  1. Where does the contact form submit, and what's the success state? Is it a different destination/CRM
     than the RFQ forms?
  2. Are all 7 asterisked fields truly required server-side, or can we trim them?

---

### Aviation › Manufacturer (directory index) — https://www.asap-supplychain.com/aviation/manufacturer/

- **Page type:** **Directory index** — new template: SEO intro + in-page search + A–Z alphabetical index
  of manufacturers, with the standard product `<PageSidebar>` on the right. This is the **parent/landing
  for the "Aviation → Manufacturer" dropdown**; individual manufacturer links drill into that
  manufacturer's parts (a catalog-style child page — not yet audited).
- **SEO:** Title — "Aviation Manufacturer Directory | ASAP Supply Chain". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Help buyers find parts **by manufacturer** and act as a large SEO
  surface for manufacturer-name queries. Conversion = drill to a manufacturer → RFQ, or use sidebar/top
  RFQ. Heavy long-form SEO copy targets procurement/defense/MRO search intent.

- **Sections (top → bottom):**
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / Aviation / Manufacturer`.
  3. **SEO intro** — `<SeoContentBlock>` [S], heading "Trending List Aviation Parts Manufacturers":
     - Intro: positions ASAP as a trusted distributor of flight-critical hardware / Mil-Spec / aircraft
       parts, "vetted parts from global OEMs, FAA-approved producers, and defense contractors."
     - **"What is an Approved Aviation Manufacturer Directory?"** — a cataloging system for B2B
       procurement teams, defense engineers, and MROs to source by OEM.
     - **"Industry Applications & Global Sourcing Capabilities"** bullets: Commercial Aviation (airframe,
       avionics, flight controls); Defense Logistics (military & Mil-Spec); AOG Emergency Dispatch (24/7);
       Cross-Referencing (CAGE codes, MPNs, NSNs).
     - **"Why Procurement Teams Rely on ASAP Supply Chain"**: Certified Quality Systems (AS9120B, ISO
       9001:2015, FAA AC 00-56B); Supply Chain Integrity (No China Sourcing Pledge); Full Traceability
       (documentation + Certificates of Conformance).
     - **"Need an Urgent Quote for OEM Aviation Parts?"** — "Submit an online RFQ now to receive target
       pricing, lead times, and availability within 15 minutes."
  4. **In-page search** — `<InPageSearch>` [D]: "Search by Manufacturer Name" input + red search button.
  5. **Alphabet index** — `<AlphabetIndex>` [S]: jump nav `0-9 A B C … Z` + a **View All**.
  6. **Per-letter blocks** — `<DirectoryLetterBlock>` [D]: for each letter, a multi-column grid of
     manufacturer name links + a per-letter **View All**. Samples: 3M Manufacturing, Amphenol Aerospace,
     Bombardier Aerospace, Honeywell, Kaman Aerospace Corporation, Lord Corporation, Parker Symetrics,
     Timken Aerospace Inc, Tyco Electronics AMP, Zodiac Avox. (Hundreds of manufacturers total.)
  7. **Right sidebar** — `<PageSidebar>` (global: `<SidebarRfq>` + 3 `<SidebarLinkList>`).
  8. **Certifications & Memberships strip** — `<CertBadges>` (§2).
  9. **BOM upload banner** — `<BomUploadBanner>` (§2).
  10. **Global SiteFooter + LegalDisclaimer** (§2).

- **Functionality & interactive elements:** in-page manufacturer search (with clear/× and search button);
  alphabet jump links; per-letter "View All"; manufacturer links → manufacturer catalog pages; sidebar
  RFQ + link lists; global search/Instant RFQ; BOM; chat; cookie banner.
- **Process / flow:** Buyer searches or jumps by letter → clicks a manufacturer → that manufacturer's
  parts (catalog child page) → per-part quote page → RFQ.
- **Content inventory:** substantial long-form SEO copy (good keyword surface) + a very large A–Z link
  index. Manufacturer list is **DB-driven**.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: an **actual in-page search exists here** (unlike the catalog tables!) — good pattern to
    propagate site-wide; clear buyer-intent SEO copy; logical drill path.
  - Watch: enormous flat A–Z wall of links is hard to scan and heavy on the page (perf + cognitive load);
    consider search-first with lazy-loaded letters or type-ahead; heading "Trending List…" is inaccurate
    (it's a full directory, not trending); duplicate search concepts (top-bar RFQ search vs. this
    manufacturer search) may confuse; long SEO copy pushes the actual directory far down — balance SEO
    vs. task; mobile: multi-column link grid needs a responsive rethink.
- **User-supplied notes _(pending)_:** see below + global open questions.
- **Open questions:**
  1. What does a **manufacturer link** lead to — a per-manufacturer catalog table (like Military/Hot
     Stock) filtered to that OEM? Please confirm/send one so I can log the child template.
  2. What does per-letter **"View All"** open — a full letter listing page?
  3. Are the other Aviation dropdown items (hardware, bearings, fasteners, standard parts) the same
     directory-index template, or catalog tables? (You're sending them next — I'll confirm.)

> **Resolved (partial):** Aviation → "Aviation Hardware" (`/aviation/part-type/`) uses the **same
> directory-index template** → confirmed the Aviation dropdown items share this template (see page #9).

---

### Aviation › Hardware / Part Type (directory index) — https://www.asap-supplychain.com/aviation/part-type/

- **Page type:** **Directory index** — same template as page #8 (Manufacturer), indexing **part types**
  instead of manufacturers. (Nav label "Aviation Hardware" → page titled "Aviation Part Types Listing" →
  URL `/aviation/part-type/`: a **three-way naming mismatch** to resolve in the redesign.)
- **SEO:** Title — "Aviation Part Type Directory | ASAP Supply Chain". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Let buyers find parts **by component function/type** ("search by
  what it is, not who made it") and serve as SEO surface for part-type queries. Same conversion path:
  drill to a part type → parts → per-part quote → RFQ, or sidebar/top RFQ.

- **Structure:** Identical to page #8 — reuses `<SeoContentBlock>`, `<AlphabetIndex>`,
  `<DirectoryLetterBlock>`, `<PageSidebar>`, `<CertBadges>`, `<BomUploadBanner>`, footer. Differences:
  - **Breadcrumbs:** `Home / Aviation / Part Type`.
  - **SEO intro** (`<SeoContentBlock>`), heading "Aviation Part Types Listing": connects procurement pros
    to "thousands of standardized product categories," AOG-ready, fully traceable. Sub-sections:
    - **"Why Search by Part Type?"** — six categories: Aircraft hardware & structural components; Aviation
      fasteners & standard parts; Aircraft bearings & mechanical assemblies; Electronic & avionics
      components; OEM aviation parts & replacement components; NSN parts for military/government.
    - **"What is an Aviation Part Type Directory?"** — search by component function rather than guessing
      manufacturer names.
    - **"Source with Confidence"** — supplier network → competitive pricing.
  - **A–Z index** of **part-type names** (not manufacturers). Samples: "01 29 03 bracket", "A/M logic
    KCP220 PZL M28", "B1045 F356 HMR3", "C/A elev A/P servo", "D679 4 OH/exch empty", "E0535 W5 100KJ
    leaktight connector", "Fab front panel BD", "Gage location", "H036 spreader", "I/O proc U69".
  - **In-page search:** _[confirm — the Manufacturer page had a "Search by Manufacturer Name" box; this
    part-type page may or may not include the equivalent "Search by Part Type" box. Worth standardizing.]_

- **Functionality:** alphabet jump nav + per-letter "View All"; part-type links → part-type catalog child
  pages; shared sidebar/RFQ/BOM/chat/cookie. Otherwise same as page #8.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Same directory-index issues as page #8 (huge flat A–Z wall, SEO copy pushes index down, mobile
    multi-column links).
  - **The part-type entries look raw/machine-generated** ("01 29 03 bracket", "I/O proc U69") — these are
    barely human-readable categories, hurting scannability and trust; a cleaned, human taxonomy of part
    types would be a strong UX/CRO improvement.
  - **Search inconsistency:** Manufacturer directory has an in-page search but this one may not —
    standardize a search-first pattern across all directory pages.
  - Naming mismatch (Hardware vs Part Type vs Part Types Listing) — unify.
- **Open questions:**
  1. Confirm whether this page has an in-page "Search by Part Type" box (standardize if not).
  2. What does a **part-type link** open — a catalog table of parts of that type? (Same question as the
     manufacturer drill-down.)

---

### Aviation › Bearings (directory index) — https://www.asap-supplychain.com/aviation/bearings/

- **Page type:** **Directory index** — same template as #8/#9, scoped to **bearing part types**
  (effectively the part-type directory filtered to bearings, i.e. a category-specific directory).
- **SEO:** Title — "Browse Aircraft Bearings Part Listing". Meta description _[confirm]_.
- **Structure:** Identical to #8/#9 (`<SeoContentBlock>` + `<AlphabetIndex>` + `<DirectoryLetterBlock>` +
  `<PageSidebar>` + `<CertBadges>` + `<BomUploadBanner>` + footer). Deltas:
  - **Breadcrumbs:** `Home / Aviation / Bearings`.
  - **Heading/intro:** "Aircraft Bearings Part Types List" — "ASAP Supply Chain is your sourcing solution
    for the aircraft bearings and other aviation hardware parts you need." + standard trust/no-China/
    accreditation close + "submitting an RFQ today."
  - **A–Z index of bearing-type names.** Samples: "9503000113\bearing,ball", "8231 timken bearing", "8
    bearing and sleeve assy", "azimuth bearing", "bearing assy,rh elevator trim tab", "cup, bearing outb",
    "duplex bearing", "eyelet assy,bearing end".
  - **In-page search:** _[confirm — ambiguous; the box detected may just be the global top-bar RFQ search.
    Same standardization question as #9.]_
- **CRO / UX observations:** Same directory-index issues as #8/#9. Entries again look **raw/machine-
  generated** with odd formatting ("9503000113\bearing,ball", backslashes, inconsistent casing) — a clear
  data-quality/UX problem to clean in the redesign. Confirms bearings is a **sub-type of the part-type
  taxonomy** surfaced as its own dropdown item.
- **Open questions:** same as #9 (link destination = bearing-type catalog?; standardize in-page search).

---

### Aviation › Fasteners (directory index) — https://www.asap-supplychain.com/aviation/fasteners/

- **Page type:** **Directory index** — same template as #8–#10, scoped to **fastener part types**.
- **SEO:** Title _[confirm]_. Heading "Aircraft Fastener Parts Listing".
- **Structure:** Identical template. Deltas:
  - **Breadcrumbs:** `Home / Aviation / Fasteners`.
  - **Intro:** "If you are looking for aviation fasteners and other aircraft hardware parts, look no
    further than ASAP Supply Chain…" (lists sample fastener part numbers) + standard trust/no-China/
    accreditation close + "submit an RFQ today and receive a competitive quote."
  - **A–Z index of fastener-type names.** Samples: "8630 3426\Fastener", "840 2.0 Inch Loop Fastener",
    "Attachment Fasteners", "Button,Snap,Fastener", "Dzus Fasteners", "Eyelet,Snap Fastener",
    "Fastener,Landing Gear Panel", "Hook Fastener", "Nylon Fastener", "Zipper Fastener".
  - **In-page search:** none visible (alphabet index only) — reinforces that only the Manufacturer
    directory (#8) had a dedicated in-page search; the rest rely on A–Z browsing. **Inconsistent.**
- **CRO / UX observations:** Same directory-index issues; entries again raw/machine-generated
  ("8630 3426\Fastener"). Confirms **Fasteners = another part-type sub-category** as its own dropdown item.
- **Open questions:** same as #9.

> **Pattern (Aviation dropdown) — updated after #12:** The dropdown **mixes two templates.**
> Manufacturer (#8), Hardware/Part-Type (#9), Bearings (#10), Fasteners (#11) = **directory-index**
> template (one `<DirectoryIndex taxonomy>` component). **AS Standard Parts (#12) = catalog-table**
> template instead (like Military Aviation / Hot Stock). So the redesign needs BOTH a `<DirectoryIndex>`
> and a `<CatalogTable>` behind the Aviation menu, not one. My earlier prediction that Standard Parts
> would be a directory index was **wrong** — corrected here.

---

### Aviation › AS Standard Parts — https://www.asap-supplychain.com/aviation/as-standard-parts/

- **Page type:** **Catalog / listing** (part-level table) — NOT a directory index. Same
  `<CatalogTable>` template as Military Aviation (#4) and Hot Stock (#5), with the standard product
  sidebar. Lists Aerospace Standard (AS) part numbers.
- **SEO:** Title/heading — "Aerospace Standard Parts Catalog | AS Parts List". Meta description _[confirm]_.
- **Purpose & primary conversion goal:** Browse/RFQ AS-standard part numbers. Enormous SEO surface
  (**925 pages**). Conversion = per-row RFQ → per-part quote page, or sidebar RFQ.

- **Sections (top → bottom):**
  1. **Global TopBar + MainNav** (§2).
  2. **Breadcrumbs** — `Home / Aviation / AS Standard Parts`.
  3. **Heading** — "Aerospace Standard Parts Catalog | AS Parts List" + "Displaying Page: 1 of 925".
     _(Note: no long SEO intro copy block here — jumps almost straight to the table.)_
  4. **Catalog table** — `<CatalogTable>` [D], columns: **Part No · Description · Manufacturer ·
     Availability · RFQ**. Availability shows **"Avl"** (not numeric qty, unlike Hot Stock #5 which showed
     real numbers). Part No links are AS-prefixed (e.g. AS21919WCE04, AS104QJ0404, AS9714D4-4,
     ASAC7PPGS2, AS3217-219). Manufacturer often "NA". Each row → per-part quote page via **RFQ** button.
     - Sample rows: AS21919WCE04 / clamp assembly / kapco valtec; AS104QJ0404 / NA / rolls royce corp;
       AS9714D4-4 / rivet / bombardier aerospace; AS3217-219 / ring / pratt and whitney; ASI D50 E50 / NA
       / raytheon aircraft; AS516726 / ferrule / intl aero engines; AS115-10K0720 / hose / boeing aircraft.
  5. **Pagination** — `<Pagination>`: "1 of 925" (« 1 2 3 … 10 »). Extremely deep.
  6. **Right sidebar** — `<PageSidebar>` (global: `<SidebarRfq>` + 3 `<SidebarLinkList>`).
  7. **(No cert strip / BOM banner / footer visible in capture — page/table dominates; assume global
     footer + cert strip render below as elsewhere.)** _[confirm]_

- **Functionality:** per-row RFQ buttons; deep pagination (925 pages); sidebar RFQ + link lists; global
  search/Instant RFQ; chat; cookie banner. **No in-table search/sort/filter** — same problem as #4/#5.
- **Process / flow:** scan/land on AS part number → row RFQ → per-part quote page → submit.
- **Content inventory:** giant DB-driven table of AS part numbers + description + manufacturer.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - **925 pages with only pagination = the worst findability instance yet.** Search/filter is
    non-negotiable in the redesign; nobody browses to page 900.
  - "Avl" availability is vague here (Hot Stock showed real numbers — inconsistent; standardize what
    "Availability/QTY" means and show real data or lead-time).
  - Many "NA" manufacturers/descriptions → data-quality/trust concern.
  - No intro/context copy — thin for SEO vs. the directory pages; and visually a monotonous red-button
    table; needs responsive/card treatment on mobile.
- **Open questions:**
  1. Confirm cert strip / BOM banner / footer render below the table (capture cut off).
  2. Is "Availability = Avl" meaningful, or should it show real stock/lead-time like Hot Stock?
  3. Given 925 pages, is this meant to be *browsed* at all, or purely an SEO/landing surface reached via
     search? (Drives whether we keep the browse table or go search-first.)

---

### Aviation › BAC Standard Parts — https://www.asap-supplychain.com/aviation/bac-standard-parts/

- **Page type:** **Catalog / listing** (part-level table) — same `<CatalogTable>` template as AS Standard
  Parts (#12), scoped to **BAC (Boeing Aircraft Company) standard parts**. So "Standard Parts" in the
  Aviation menu splits into at least two catalog pages (AS and BAC), likely one per standards body.
- **SEO:** Title/heading — "BAC Standard Parts - Boeing Aircraft Company (BAC) Standard Parts Catalog".
- **Structure:** Identical to #12. Deltas:
  - **Breadcrumbs:** `Home / Aviation / BAC Standard Parts`.
  - **Table columns:** Part No · Description · Manufacturer · Availability · RFQ. Availability = **"Avl"**
    (again non-numeric). Part No are BAC-prefixed (e.g. BAC30HE8-23X, BACU24BS2020D, BAC3031,
    BACC63DC21-75PN). Manufacturer often "NA" or "boeing aircraft/company", "kapco valtec".
  - **Pagination:** **"1 of 1679"** — even deeper than #12 (the largest catalog seen so far).
  - Confirmed cert strip + BOM banner + footer render below the table (visible in this capture) —
    **resolves #12's open question**: catalog pages DO include the standard cert strip / BOM banner /
    footer.
- **Functionality:** per-row RFQ; deep pagination (1679 pages); shared sidebar/RFQ/BOM/chat/cookie. **No
  in-table search/sort/filter** (same critical gap).
- **CRO / UX observations:** Same as #12, more extreme — **1,679 pages** is unbrowsable; search/filter
  mandatory; "Avl" vague; many "NA" fields. Strongly suggests these giant standard-parts catalogs are
  **SEO/long-tail landing surfaces**, not human browse destinations → redesign should treat them as
  search-first (or noindex/consolidate low-value pages).
- **Open questions:**
  1. How many "standard parts" catalog variants exist (AS, BAC, … NAS/MS/AN?) — enumerate for the sitemap.
  2. Same as #12: standardize Availability meaning; decide browse-table vs. search-first.

---

### Aviation › MS Standard Parts — https://www.asap-supplychain.com/aviation/ms-standard-parts/

- **Page type:** **Catalog / listing** (part-level table) — same `<CatalogTable>` template as #12/#13,
  scoped to **MS (Military Standard) standard parts**. Third confirmed standard-parts catalog variant.
- **SEO:** Title/heading — "MS Standard Parts & Components Catalog".
- **Structure:** Identical template. Deltas:
  - **Breadcrumbs:** `Home / Aviation / MS Standard Parts`.
  - **Columns:** Part No · Description · Manufacturer · Availability · RFQ. Availability = **"Avl"**. Part
    No are MS-prefixed (e.g. MS250143-36DA, MS27424E10F42PN, MS24469-141). Manufacturer mostly "NA" /
    "other aircraft parts".
  - **Pagination:** **"1 of 7319"** — new maximum (≈7,300 pages).
- **CRO / UX observations:** Same as #12/#13, now at extreme scale (**7,319 pages**). Reinforces that the
  standard-parts catalogs (AS/BAC/MS/…) are massive long-tail SEO surfaces. Redesign approach = search-
  first + smart pagination/indexing strategy; do not rebuild as a human browse table.
- **Open questions:** confirms multiple standard-parts variants (AS #12, BAC #13, MS #14) — still to
  enumerate any others (NAS/AN/etc.). Otherwise same as #12/#13.

> **Standard-parts catalogs summary:** AS (925 pp) · BAC (1,679 pp) · MS (7,319 pp) · NAS (2,808 pp) —
> all the same `<CatalogTable>` template, differing only by standards-body prefix & dataset. Treat as ONE
> component with a `standard`/dataset param. Total ≈12,700+ paginated pages across these four — a strong
> argument for search-first + SEO-index review in Phase 2. (Possibly more variants: AN/etc.)

---

### Aviation › NAS Standard Parts — https://www.asap-supplychain.com/aviation/nas-standard-parts/

- **Page type:** **Catalog / listing** (part-level table) — same `<CatalogTable>` template as
  #12–#14, scoped to **NAS (National Aerospace Standard) parts**. Fourth standard-parts variant.
- **SEO:** Title/heading — "National Aerospace Standard (NAS) Components Catalog".
- **Structure:** Identical. Deltas: breadcrumb `Home / Aviation / NAS Standard Parts`; NAS-prefixed part
  numbers (NAS1703T10, NAS1399D4-2, NAS1581C377P…); Availability = **"Avl"**; manufacturer mostly "NA" /
  "national aerospace standards co". **Pagination "1 of 2808"**.
- **CRO / UX / open questions:** identical to #12–#14 (see summary block above). No new patterns.

---

### Connector › Manufacturer (directory index) — https://www.asap-supplychain.com/connector/manufacturer/

- **Page type:** **Directory index** — same template as Aviation → Manufacturer (#8), scoped to
  **connector/electrical-connector manufacturers**. Confirms the **Connector menu mirrors the Aviation
  menu** (parallel Manufacturer + Part-Type structure).
- **SEO:** Title _[confirm]_. Heading "Electrical Connector Parts Manufacturers List".
- **Structure:** Identical to #8 (`<SeoContentBlock>` + `<InPageSearch>` + `<AlphabetIndex>` +
  `<DirectoryLetterBlock>` + `<PageSidebar>` + cert strip + BOM banner + footer). Deltas:
  - **Breadcrumbs:** `Home / Connector / Manufacturer`.
  - **Intro:** "ASAP Supply Chain is a premier parts distributor for the connector hardware and more you
    need…" + standard no-China / AS9120B / ISO 9001 / "dedicated account manager" / "submit an instant
    RFQ" close.
  - **In-page search PRESENT:** "Search by Manufacturer Name" box (with ×/clear + red search button) —
    like #8. _(So both Manufacturer directories have search; the part-type/bearings/fasteners ones
    don't — inconsistency still stands.)_
  - **A–Z index of connector manufacturers.** Samples: 328 Support Services, Amphenol Industrial,
    Amphenol RF, Bourns, Corning Gilbert, Delta Electronics, ITT Cannon, Kaman Aerospace Corp, Molex, TE
    Connectivity Hd, Tyco Electronics, Winchester Electronics, Zierick Manufacturing Corp.
- **CRO / UX observations:** Same directory-index notes as #8. Connector manufacturer names are
  **cleaner/more human-readable** than the raw part-type entries (good). Reinforces: build ONE
  `<DirectoryIndex taxonomy>` component serving Aviation + Connector menus.
- **Open questions:**
  1. Does a connector-manufacturer link lead to a per-manufacturer catalog table (like #12–#15) or a
     filtered part list? (Same drill-down question as #8.)
  2. Connector menu's other item (Part Types) — expect same directory-index template; confirm when sent.

> **Resolved:** Connector → Part Type (#17) is the same directory-index template → **Connector menu =
> Manufacturer + Part Type**, structurally identical to the Aviation menu's directory pages.

---

### Connector › Part Type (directory index) — https://www.asap-supplychain.com/connector/part-type/

- **Page type:** **Directory index** — same template as #8/#9/#16, scoped to **connector part-type
  categories**. Completes the Connector menu (Manufacturer #16 + Part Type #17).
- **SEO:** Title _[confirm]_. Heading "Browse Electrical Connector Components Catalog".
- **Structure:** Identical template. Deltas:
  - **Breadcrumbs:** `Home / Connector / Part Type`.
  - **Intro** (`<SeoContentBlock>`): "ASAP Supply Chain is a website owned and operated by ASAP
    Semiconductor, a leader in parts distribution and a proud member of the ASA…" + standard no-China /
    accreditation / instant-RFQ close.
  - **A–Z index of connector component categories** — **clean, human-readable** (unlike Aviation
    part-type entries): Antenna, Attenuators Interconnects, Automotive, Accessories, Coaxial Cables,
    Circular Connectors, Din Connectors, Fiber Optic Accessories, Headers, I/O Modules, RF Interconnects,
    Terminal Blocks, Usb Connectors, Wire And Cable Crimpers, Zero Ohm Jumpers, etc.
  - **In-page search:** none visible (alphabet index only) — matches the pattern (only Manufacturer
    directories have in-page search).
- **CRO / UX observations:** Same directory-index notes. **Data quality is good here** — these are proper
  human category names, so the Connector taxonomy is a model for how the Aviation part-type taxonomy
  should be cleaned up. Otherwise identical consolidation opportunity (one `<DirectoryIndex>` component).
- **Open questions:** same drill-down question (category link → catalog table?). No new patterns.

---

### NSN › Manufacturer (directory index) — https://www.asap-supplychain.com/nsn/manufacturer/

- **Page type:** **Directory index** — same template as #8/#16, scoped to **NSN parts manufacturers**.
  Third menu (Aviation, Connector, NSN) that opens with a Manufacturer directory. The NSN-specific
  lookup tools (NIIN / FSC / CAGE) are expected to be the *other* NSN dropdown items (not yet sent).
- **SEO:** Title _[confirm]_. Heading "Top NSN Parts Manufacturer List".
- **Structure:** Identical to #8/#16. Deltas:
  - **Breadcrumbs:** `Home / NSN / Manufacturer`.
  - **Intro:** "ASAP Supply Chain makes it simple for our customers to find the NSN parts they need…" +
    references to purchasing partners (e.g. 21st Century Optics Inc, 3M Unitek Corporation, 3G Systems)
    + standard no-China / account-management / instant-RFQ close.
  - **In-page search PRESENT:** "Search by Manufacturer Name" box (pattern holds: Manufacturer
    directories have search).
  - **A–Z index of NSN manufacturers** — clean/human names (21st Century Optics Inc, Aitken Inc, Allen
    Corp, Boeing Co, Curtiss Wright, Eaton Corp, Honeywell, McKesson, Raytheon, etc.).
- **CRO / UX observations:** Same directory-index notes as #8/#16. Data quality good (real company names).
  Same consolidation: one `<DirectoryIndex taxonomy>` component now serves **three** menus.
- **Open questions:**
  1. Same drill-down question (manufacturer link → catalog table filtered to that mfr?).
  2. **NSN's specialized items — NIIN lookup, FSC, CAGE code — are the ones likely to introduce a NEW
     template (interactive lookup tools rather than directory/catalog). Prioritize sending one of those
     next** so I can capture any genuinely new page type.

---

### NSN › NIIN Lookup — https://www.asap-supplychain.com/niin-lookup/

- **Page type:** **Lookup landing** — a semi-new template: educational SEO copy + in-page code search +
  a flat grid of NIIN codes linking to detail/quote pages. NOT a true interactive tool (no inline
  data-return); functionally it's search + browse → per-code detail. Note the **top-level URL
  `/niin-lookup/`** (not `/nsn/niin-lookup/`) — routing/IA inconsistency vs. the `/nsn/manufacturer/` item.
- **SEO:** Title _[confirm]_. Heading "NIIN Lookup".
- **Sections (top → bottom):**
  1. Global TopBar + MainNav (§2).
  2. Breadcrumbs — `Home / NIIN Lookup`.
  3. **Educational intro** — `<SeoContentBlock>` [S]: explains what a National Item Identification Number
     (NIIN) is — last 9 digits of an NSN, NATO-agreed, first 2 digits = country code (00–99), etc. Good
     informational/SEO content. + standard "ASAP is FAA AC 00-56B / AS9120B / ISO 9001 … Submit an RFQ"
     close.
  4. **In-page search** — `<InPageSearch>` [D]: "Search by Niin" input (× clear + red search button).
  5. **NIIN code grid** — `<CodeGrid>` [D], heading "National Item Identification Number [NIIN] Lookup":
     a flat ~6-column grid of 9-digit NIIN codes (e.g. 005507826, 012859652, 015879504, 999664054…), each
     linking to a NIIN detail/quote page. **No descriptions, no columns, no A–Z grouping** — just codes.
  6. Right sidebar — `<PageSidebar>` (global product sidebar).
  7. Cert strip (§2) → BOM banner (§2) → footer (§2).
- **Functionality:** NIIN search box; browse grid of NIIN links; sidebar RFQ; global search/RFQ; BOM;
  chat; cookie. The "lookup" is really search + a curated browse grid, not a live decoder.
- **Process / flow:** Buyer enters/clicks a NIIN → NIIN detail/quote page → RFQ. Strong SEO landing for
  NIIN-number searches.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: genuinely useful educational copy (good E-E-A-T/SEO); a real search box present.
  - Watch: the code grid is **opaque to humans** — a wall of bare 9-digit numbers with no
    part/description context gives a visitor nothing to choose between (pure SEO artifact); consider
    hiding/deprioritizing the grid for humans and leaning on search; a real **NIIN→NSN/part decoder tool**
    (enter NIIN, get item name/FSC/part matches) would be a strong CRO/UX upgrade vs. the static grid;
    top-level URL should move under `/nsn/` for IA consistency.
- **Open questions:**
  1. Do FSC and CAGE lookups use this same lookup-landing template (search + code grid)? Send one to
     confirm — likely yes.
  2. What does a NIIN code link open — a NIIN detail page or a pre-filled quote? Confirm the leaf template.
  3. Is there appetite for a real interactive NIIN/NSN decoder in the redesign, or keep it as SEO landing?

---

### NSN › Part Type (directory index) — https://www.asap-supplychain.com/nsn/part-type/

- **Page type:** **Directory index** — same template as #9/#17/#20, scoped to **NSN part-type categories**.
- **SEO:** Title _[confirm]_. Heading "NSN Part Types Online Listing".
- **Structure:** Identical template. Deltas: breadcrumb `Home / NSN / Part Type`; standard intro (browse
  parts by NSN, part number, part type, manufacturer, CAGE code + no-China/accreditation/RFQ close);
  A–Z index of NSN part-type names (semi-readable: "Adapter Assy Bottom", "Antenna Control Mod", "Bearing
  Assy Mfg", "Clamping Fixture", "Dowel Link Turbine", "Gear Sector Actuato", "Holder Fan", …); no in-page
  search box (alphabet only).
- **CRO / UX:** Same directory-index notes; entries again somewhat truncated/machine-ish (mid-tier data
  quality between the clean Connector list and the raw Aviation list). No new patterns.
- **Open questions:** same drill-down question; FSC & CAGE remain (expect FSC/CAGE = lookup-landing like
  NIIN #19).

> **NSN menu so far:** Manufacturer (#18, directory) · NIIN Lookup (#19, lookup-landing) · Part Type
> (#20, directory) · Parts by FSC (#21, grouped taxonomy table). Remaining: **CAGE**.

---

### NSN › Parts by FSC — https://www.asap-supplychain.com/nsn/fscs/

- **Page type:** **Grouped taxonomy / reference table** — a new template. **Full-width, NO right sidebar**
  (differs from every other inner page so far). A hierarchical table of Federal Supply Classes grouped
  under Federal Supply Group headers. Not the NIIN bare-grid; this has real structure + descriptions +
  counts.
- **SEO:** Title — "Federal Supply Groups (FSG) and Classes (FSC) Lookup". Heading — "Federal Supply
  Group (FSG) and Class (FSC) Codes Catalog".
- **Purpose & primary conversion goal:** Browse the NSN taxonomy by supply class, then drill into a
  class's parts listing → RFQ. Big structured SEO surface for FSG/FSC queries.
- **Sections (top → bottom):**
  1. Global TopBar + MainNav (§2).
  2. Breadcrumbs — `Home / NSN / Part Type` (heading is FSC — _confirm breadcrumb label_).
  3. Intro copy [S]: "Browse ASAP Supply Chain's FSG and FSC catalog… extensive inventory of aviation
     hardware… quick lead-times… US, Canada, UK shipping."
  4. **Grouped taxonomy table** — `<GroupedCodeTable>` [D]: FSG section headers (e.g. "FSG 12: Fire
     Control Equipment", "FSG 15: Aircraft and Airframe Structural Components", "FSG 16: Aircraft
     Components and Accessories", "FSG 28: Engines Turbines and Components"), each containing FSC rows:
     **FSC code · description · part count**. Each **FSC code links to a per-class parts listing page**,
     URL pattern `/nsn/fscs/<code>-<slug>/` (e.g. `/nsn/fscs/1210-fire-control-directors/`).
     - Sample rows: 1210 / Fire Control Directors / 2,655 · 1620 / Aircraft Landing Gear Components /
       24,448 · 1650 / Aircraft Hydraulic Vacuum and De-icing System Components / 54,380 · 2840 / Gas
       Turbines and Jet Engines Aircraft… / 75,677 · 3110 / Bearings Antifriction Unmounted / 225,065 ·
       4730 / Hose Pipe Tube Lubrication and Railing Fittings / 437,873 · 5935 / Connectors Electrical /
       656,332 · 5962 / Microcircuits Electronic / 355,988.
  5. Cert strip (§2) → BOM banner (§2) → footer (§2). _(No product sidebar.)_
- **Functionality:** browsable grouped taxonomy; FSC links → per-FSC catalog listing page (a
  `<CatalogTable>` filtered to that class → per-part quote → RFQ). No in-page search box (relies on
  global header search).
- **Process / flow:** Buyer browses by supply group/class → clicks an FSC → parts in that class →
  per-part quote → RFQ. **This reveals a clean drill-down chain**: FSC index → FSC catalog listing →
  per-part quote.
- **Content inventory:** structured FSG/FSC taxonomy with real part counts (counts reconfirm huge scale —
  e.g. 656k electrical connectors, 438k hose/tube fittings).
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: **this is the best-structured browse page on the site** — real descriptions + counts + logical
    grouping. Far more useful than the NIIN bare-grid or the raw part-type lists. Good model for how NSN
    browse should work.
  - Watch: no in-page search/filter on a long taxonomy (could add a quick filter); no sidebar means the
    persistent RFQ box is missing here (minor CRO gap vs. other pages — consider keeping a slim RFQ CTA);
    the "Lookup" vs "Catalog" naming differs between title and heading again.
- **Open questions:**
  1. Confirm the per-FSC listing page (`/nsn/fscs/<code>-<slug>/`) is a standard `<CatalogTable>` — likely
     yes; send one if convenient.
  2. Confirm breadcrumb label for this page (title says FSC; breadcrumb may say Part Type).

---

### NSN › Parts by NIIN — https://www.asap-supplychain.com/nsn/niin-parts/

- **Page type:** **Directory index — numeric variant.** Same directory-index pattern as #8/#16/#18 but
  grouped by **leading digit (0–9)** instead of A–Z. Standard product sidebar present.
- **SEO:** Title _[confirm]_. Heading "National Item Identification Numbers Search".
- **⚠️ Overlaps with #19 (NIIN Lookup, `/niin-lookup/`).** The site has **two separate NIIN browse pages**:
  #19 = educational copy + search + flat code grid; #22 = grouped-by-digit index with "View All" per
  block. Redundant IA — **consolidation candidate** for the redesign (one canonical NIIN browse/lookup).
- **Structure:**
  - Breadcrumbs — `Home / NSN / NIIN Parts`.
  - Intro [S]: "If you are looking for a competitive, personalized quote for NIIN parts such as
    000000045…" + standard six-billion-parts / no-China / FAA AC 00-56B / AS9120B / ISO 9001 / Instant-RFQ
    close.
  - **Numeric jump nav:** `0 1 2 3 4 5 6 7 8 9` + View All (like `<AlphabetIndex>` but digits).
  - **Per-digit blocks** — `<DirectoryLetterBlock>` numeric variant: "NIIN start by 0", "…by 1", … each a
    2-col grid of NIIN codes shown formatted + raw (e.g. `00-000-0045 (000000045)`), with a per-block
    **View All**. Each NIIN links to a NIIN detail/quote page.
  - Right sidebar `<PageSidebar>` → cert strip → BOM banner → footer.
- **CRO / UX observations _(flags for redesign)_:**
  - Same directory-index issues; NIIN codes are opaque bare numbers (no descriptions) — low human value,
    pure SEO surface.
  - **Biggest flag: duplicate NIIN pages (#19 vs #22)** — confusing IA, splits SEO authority, doubles
    maintenance. Redesign should merge into a single NIIN experience (ideally a real search/decoder).
  - Redundant numeric "View All" leads deeper into more opaque number lists.
- **Open questions:**
  1. Why two NIIN pages (#19 `/niin-lookup/` vs #22 `/nsn/niin-parts/`)? Which is canonical / gets traffic?
  2. NIIN code link destination — detail page vs. pre-filled quote? (Same leaf question.)

---

### NSN › Parts by NSN — https://www.asap-supplychain.com/nsn/nsn-parts/

- **Page type:** **Directory index — numeric variant** (same as #22), grouped by leading digit
  ("NSN Start by 1"…"9"), indexing full 13-digit NSN codes instead of NIINs. Standard product sidebar.
- **SEO:** Title _[confirm]_. Heading "Explore National Stock Number (NSN) Catalog".
- **Structure:** Identical to #22. Deltas: breadcrumb `Home / NSN / NSN Parts`; numeric jump nav
  `1–9`; per-digit blocks of NSN codes shown formatted + raw (e.g. `1680-01-587-9504 (1680015879504)`),
  each with **View All**; each NSN links to an NSN detail/quote page.
- **CRO / UX observations:** Same as #22 — opaque bare-number lists, low human value, pure SEO surface.
  **Adds to the NIIN/NSN redundancy problem:** the site now has NIIN Lookup (#19), Parts by NIIN (#22),
  AND Parts by NSN (#23) — **three overlapping bare-number browse indexes**. Strong consolidation
  candidate: one unified NSN/NIIN search experience instead of three SEO number-walls.
- **Open questions:** same leaf question (code → detail vs. quote). No new patterns.

> **NSN menu:** Manufacturer (#18) · NIIN Lookup (#19) · Part Type (#20) · Parts by FSC (#21) · Parts by
> NIIN (#22) · Parts by NSN (#23). Remaining dropdown item(s): **CAGE / Parts by CAGE** (expected
> directory-index numeric or grouped-table variant).
>
> **NSN redundancy note:** #19/#22/#23 are three overlapping bare-number indexes (NIIN×2 + NSN) — plus
> FSC (#21) is the one well-structured browse. Redesign should consolidate the number-walls and keep the
> FSC-style structured browse as the model.

---

### NSN › CAGE Codes — https://www.asap-supplychain.com/nsn/cage-codes/

- **Page type:** **Paginated reference table** — CAGE Code → Manufacturer mapping. Two-up columns of
  (CAGE Code · Manufacturer) pairs, paginated; standard product sidebar. A blend of the catalog-table
  (pagination) and reference-lookup patterns; no per-row RFQ button (rows link out, likely to that
  CAGE's / manufacturer's parts).
- **SEO:** Title _[confirm]_. Heading "Explore Inventory of CAGE Code".
- **Structure:**
  - Breadcrumbs — `Home / NSN / CAGE Codes`.
  - Intro [S]: "Owned and operated by ASAP Semiconductor, ASAP Supply Chain is an industry-leading
    distributor of new and aftermarket components for the aerospace and defense industries…" +
    cross-reference CAGE↔NSN-manufacturers, no-China, Instant-RFQ close.
  - **Reference table** — columns **CAGE Code · Manufacturer** (e.g. 04044 / Mustet W E Co; 3L8H6 / J and
    P Klumb Industries Inc; 32163 / Great Plains Industries Inc; 63112 / Viking Refrigerators Inc). Two
    such column-pairs side by side. **"Displaying Page: 1 of 544."** CAGE code links → per-CAGE / per-
    manufacturer parts page. _[confirm link destination]_
  - Right sidebar `<PageSidebar>` → cert strip → BOM banner → footer.
- **Functionality:** paginated browse (544 pages); CAGE→manufacturer lookup; sidebar RFQ; global search;
  BOM; chat; cookie. No in-table search/filter (same recurring gap).
- **CRO / UX observations _(flags for redesign)_:** more useful than the bare NIIN/NSN grids (has
  manufacturer names), but **544 pages with no filter/search** = same findability problem; a
  CAGE↔manufacturer lookup is inherently a search task, so this begs a search box, not 544 pages of
  pagination. Reinforces the site-wide **search-first** mandate.
- **Open questions:** CAGE code link destination (per-CAGE parts catalog? manufacturer page?).

> **✅ NSN menu COMPLETE (7 items):** Manufacturer (#18, directory) · NIIN Lookup (#19, lookup-landing) ·
> Part Type (#20, directory) · Parts by FSC (#21, grouped table) · Parts by NIIN (#22, numeric directory)
> · Parts by NSN (#23, numeric directory) · CAGE Codes (#24, paginated reference table).

---

### Featured Parts › Aircraft Backshell Adapter Parts — https://www.asap-supplychain.com/aircraft-backshell-adapter-parts/

- **Page type:** **Catalog / listing** (part-level table) — same `<CatalogTable>` template as Military
  (#4), Hot Stock (#5), and the standard-parts catalogs (#12–#15), but scoped to a **curated "featured"
  product set** (backshell adapters). First item of the **Featured Parts** dropdown. Standard product
  sidebar present. Top-level URL (`/aircraft-backshell-adapter-parts/`, not under a `/featured-parts/`
  path) — IA/routing note.
- **SEO:** Title _[confirm]_. Heading "Aircraft Backshell Adapter Parts Listing".
- **Purpose & primary conversion goal:** Landing/catalog for a specific high-value part family (backshell
  adapters) — an SEO + merchandising page targeting that niche, funneling to per-part RFQ. "Featured
  Parts" appear to be hand-picked part families ASAP wants to rank/sell for.

- **Sections (top → bottom):**
  1. Global TopBar + MainNav (§2).
  2. Breadcrumbs — `Home / Aircraft Backshell Adapter Parts`.
  3. **Intro copy** [S]: "Explore aircraft backshell adapter parts catalog… accessories such as CH637-10A,
     BT-5415L, CH3898-03, CH637-14B, CH3893-14…" + "Unlike other companies, we answer all RFQs within 15
     minutes… dedicated account manager… Submit an RFQ to get started." (Standard trust/close.)
  4. **Catalog table** — `<CatalogTable>` [D], columns: **Part No · Manufacturer · Description · QTY ·
     RFQ**. QTY = **"Avl"**. Manufacturer mostly "Daniels" / "Beta Technics" / "Rustech" / "Glenair" (this
     family skews to a few makers). Description repetitive ("Aluminum Adapter Tool", "Jam Nut Socket",
     occasional long descriptive notes). Each row → per-part quote page via **RFQ** button.
     - Sample rows: CH637-10A / Daniels / Aluminum Adapter Tool; BT-5415L / Beta Technics / Beta Technics
       Adapter Set For HAC-81011 Series I And II Plugs; CH3898-03 / Daniels / Aluminum Adapter Tool;
       CH3893-14 / Daniels / Aluminum Adapter Tool; BFJ-102 / Daniels / Jam Nut Socket.
  5. **Pagination** — `<Pagination>`: "Displaying Page: 1 of 2" (small/curated, unlike the huge catalogs).
  6. Right sidebar `<PageSidebar>` → cert strip → BOM banner → footer.

- **Functionality:** per-row RFQ; small pagination (2 pages); sidebar RFQ + link lists; global search/RFQ;
  BOM; chat; cookie. No in-table search/filter (fine at this size).
- **Process / flow:** Buyer lands (often via SEO for "backshell adapter") → scans the curated list →
  row RFQ → per-part quote → submit.
- **Content inventory:** intro SEO copy + a curated DB-driven table of a single part family.
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: focused, curated, short (2 pages) — this is how catalog browse *should* feel vs. the
    thousand-page standard-parts dumps; good niche SEO landing.
  - Watch: descriptions are repetitive/low-info ("Aluminum Adapter Tool" over and over) → weak
    differentiation between rows; QTY "Avl" vague again; no imagery for a "featured" merchandising page
    (a featured family could benefit from a hero image/spec highlights to lift conversion); the table is
    visually identical to every other catalog — "featured" isn't visually distinguished.
- **User-supplied notes _(pending)_:** global open questions apply.
- **Open questions:**
  1. How many Featured Parts dropdown items are there, and are they ALL this catalog template (curated
     part families)? (You're sending them — I'll confirm.)
  2. Should "Featured Parts" get richer merchandising treatment (imagery, specs, why-featured) in the
     redesign, or stay as plain catalog tables?

---

### Featured Parts › Aircraft Refueler Parts — https://www.asap-supplychain.com/aircraft-refueler-parts/

- **Page type:** **Catalog / listing** (part-level table) — same `<CatalogTable>` template, second
  **Featured Parts** item, curated to the aircraft-refueler part family. Standard product sidebar. Again
  a top-level URL (`/aircraft-refueler-parts/`).
- **SEO:** Title _[confirm]_. Heading "Access Aircraft Refueler Parts and Components List".
- **Purpose & primary conversion goal:** Niche SEO/merchandising landing for aircraft-refueler parts,
  funneling to per-part RFQ.
- **Sections (top → bottom):**
  1. Global TopBar + MainNav (§2).
  2. Breadcrumbs — `Home / Aircraft Refueler Parts`.
  3. **Intro copy** [S]: "Aircraft refueling refers to an operation constrained by aircraft-to-transport
     fuel… Explore our aircraft refueler parts procurement partner… part numbers such as T8DO-3A, T8DO4,
     SS63PSU-8, SHODO60125, and RTOO2445HH…" + standard trust/no-China/FAA/AS9120B/ISO/15-min RFQ close.
  4. **Catalog table** — `<CatalogTable>` [D], columns: **Part No · Description · QTY · RFQ** — **NOTE: no
     Manufacturer column** (differs from #25 which had one). QTY = **"Avl"**. Descriptions are varied and
     more informative here (functional names + "Decal" items). Each row → per-part quote page via **RFQ**.
     - Sample rows: 4202105 / Spool; RH3212RMLA / Fluid Regulator; 100643A / Large Number Remote Display;
       HGX2 / 60gpm Meter Register; 99RU6312 / 1.5" Reel Swivel Joint; 1015029 / Interlock Hook;
       DECAL-026 / Nfpa #1 Decal.
  5. **Pagination** — `<Pagination>`: "Displaying Page: 1 of 2" (curated/short).
  6. Right sidebar `<PageSidebar>` → cert strip → BOM banner → footer.
- **Functionality:** per-row RFQ; small pagination; sidebar RFQ; global search/RFQ; BOM; chat; cookie.
- **Content inventory:** intro SEO copy + curated DB-driven table (part + description + qty).
- **CRO / UX observations _(flags for redesign — not fixes)_:**
  - Strong: focused, curated, informative descriptions; good niche SEO landing.
  - **Key data-model finding:** catalog tables use **inconsistent column sets** — #25 had Part No ·
    Manufacturer · Description · QTY · RFQ; #26 drops Manufacturer; Military (#4) used Aircraft Model ·
    Type · Category · QTY · RFQ. The redesign's `<CatalogTable>` should accept a **configurable columns
    schema** (show manufacturer only when present) rather than hard-coding columns per page.
  - Watch: many rows are "Decal" items mixed with functional parts (odd merchandising for a "featured"
    family); QTY "Avl" vague again; no imagery/merchandising, same as #25.
- **User-supplied notes _(pending)_:** global open questions apply.
- **Open questions:** same as #25 (how many Featured Parts items; merchandising treatment?). Plus:
  confirm whether the missing Manufacturer column is intentional per family or just sparse data.

---

### Featured Parts › Aircraft Rubstrip Parts — https://www.asap-supplychain.com/aircraft-rubstrip-parts/

- **Page type:** **Catalog / listing** (part-level table) — same `<CatalogTable>` template, third
  **Featured Parts** item, curated to the aircraft-rubstrip part family. Standard product sidebar.
  Top-level URL (`/aircraft-rubstrip-parts/`).
- **SEO:** Title _[confirm]_. Heading "Inventory Aircraft Rubstrip Parts".
- **Purpose & primary conversion goal:** Niche SEO/merchandising landing for aircraft rubstrip parts →
  per-part RFQ.
- **Sections (top → bottom):**
  1. Global TopBar + MainNav (§2).
  2. Breadcrumbs — `Home / Aircraft Rubstrip Parts`.
  3. **Intro copy** [S]: "Top selling aircraft rubstrip parts 1021685-140, 1002293-07(2p08…) stocked by
     ASAP Supply Chain…" + standard trust / AOG / no-China / 15-min RFQ close.
  4. **Catalog table** — `<CatalogTable>` [D], columns: **Part No · Description · QTY · RFQ** (no
     Manufacturer, same as #26). QTY = **"Avl"**. Descriptions are terse and repetitive ("Rubstrip",
     "Rubstrip Endbay", "Rubstrip Assy"…). Each row → per-part quote page via **RFQ**.
     - Sample rows: 1021685-140 / Hatch Aft Rubstrip E/G Rh; 1002293-07(2p08) / Rubstrip Assy Armrest;
       1013368-306obfq / Frt Rubstrip; 4512000806060O / Rubstrip Endbay.
  5. **Pagination** — `<Pagination>`: "Displaying Page: 1 of 9" (mid-size — larger than #25/#26's 2 pages).
  6. Right sidebar `<PageSidebar>` → cert strip → BOM banner → footer.
- **Functionality / flow:** per-row RFQ; pagination (9 pages); shared sidebar/RFQ/BOM/chat/cookie. Same
  funnel as other catalogs.
- **CRO / UX observations _(flags for redesign)_:** Same as #26 — no Manufacturer column, "Avl" vague,
  terse repetitive descriptions ("Rubstrip" over and over → poor row differentiation), no merchandising/
  imagery for a "featured" family. Reinforces the **configurable-columns** requirement and the
  **featured-parts merchandising** question. No new template.
- **Open questions:** same as #25/#26.

> **Featured Parts menu so far:** all three seen (#25 Backshell Adapters, #26 Refueler, #27 Rubstrip) are
> the **catalog-table template** with curated part families at top-level URLs. Expect remaining Featured
> Parts items to be the same. Consolidation: one `<CatalogTable>` w/ configurable columns + a curated
> dataset per family. Open: total count of Featured Parts items + whether they deserve richer
> merchandising than a plain table.

---

## 7. Synthesis — Templates, Key Findings & Phase-2 Readiness

### 7.1 Template → build map (what to actually build)

The entire site collapses into **global chrome + ~10 page/flow templates**. Build these once as
components; every page becomes a template + a dataset. ⭐ = net-new per §3 Core Flows.

| Template | Build as | Powers (menus/pages) | Reuse note |
|----------|----------|----------------------|------------|
| Home | Bespoke page composition | `/` | Assembles shared components + mini-forms |
| Content + sidebar | `<ContentPage>` | Quality, About Us, (likely policies) | Body slot + `<PageSidebar>` |
| Catalog table | `<CatalogTable columns[] data>` | Military, Hot Stock, AS/BAC/MS/NAS Std Parts, Featured Parts, per-FSC/mfr child lists | **Configurable columns**; **per-row dual CTA (RFQ + Add-to-cart)** + `<FilterWithinResults>` (§3 Flow C); ~12,700+ pages are just data |
| Directory index | `<DirectoryIndex mode="alpha\|numeric" data>` | Aviation/Connector/NSN Manufacturer & Part-Type, Bearings, Fasteners, Parts-by-NIIN/NSN | Jump-nav + alpha pills + in-page search |
| Grouped taxonomy table | `<GroupedCodeTable>` | Parts by FSC | Best browse model; reuse for CAGE |
| Lookup landing | `<LookupLanding>` | NIIN Lookup | **Consolidate** into search/directory |
| Blog listing / post | `<BlogGrid>` + `<BlogSidebar>` (+ post template) | Blog | Add lead-capture CTAs |
| ⭐ Part detail (leaf) | `<PartDetail>` | per-part pages (target) | Specs + trust + Add-to-cart + compact RFQ; **conversion core** |
| ⭐ RFQ cart / quote builder | `<RfqCart>` + `<CartContactForm>` | `/cart` | No prices; localStorage; POST all lines as one RFQ |
| Contact / lead form | `<ContactForm>` + `<AddressCard>` + `<MapEmbed>` | Contact Us | `/api/contact`; trim required fields |
| ⭐ Command palette (overlay) | `<CommandPalette>` + `<SearchResolver>` | global | Cmd-K; no-dead-end resolver |

**Global chrome (every page):** `<TopBar>` · `<MainNav>` · `<PartSearch>` (scoped) · ⭐`<CommandPalette>` ·
`<RfqModal>`/⭐`<RfqForm>` (canonical) · `<PageSidebar>` (`<SidebarRfq>` + `<SidebarLinkList>`×3) ·
`<BomUpload>`/`<BomUploadBanner>` · `<CertBadges>` · `<ChatWidget>` · `<CookieConsent>` · `<Breadcrumbs>` ·
`<SiteFooter>` · `<LegalDisclaimer>`. See §2 (elements) and §5 (full component inventory).

### 7.2 Cross-cutting CRO / UX findings (ranked)

1. **Findability is the biggest problem — go search-first.** Standard-parts catalogs are 925 / 1,679 /
   7,319 / 2,808 pages with pagination only; Hot Stock 37; CAGE 544. No in-table search/sort/filter
   anywhere except the Manufacturer directories. **Fix:** universal search + faceted filtering; treat the
   giant catalogs as SEO-index surfaces, not human browse; review indexing/canonical strategy.
2. **The part-detail leaf is the conversion linchpin.** Target (§3 Flow A/C) = specs + trust + **dual CTA
   (Add-to-cart + compact in-page RFQ)** + 15-min reassurance. Design it first in Phase 2. (Supersedes the
   live site's simple "request a quote" page.)
3. **One canonical RFQ form + mini-form hand-off (§3 Flow A).** Replaces today's 3–4 inconsistent
   submitting forms (hero/inline/sidebar 3-field, modal 6-field, contact 7-required). Mini-forms pass
   values by query param (no retype); only the full form + cart submit; AOG checkbox, Company Type +
   Need-By lead-qual, progressive disclosure, server reference (`ASAP-XXXXXX`), re-entrancy guards,
   persistent labels (current placeholder-only labels are an a11y problem), inline validation.
3b. **Add the net-new conversion surfaces (§3 Flows B–E):** RFQ cart / multi-part quote builder,
   Add-to-cart on every row, Cmd-K command palette with no-dead-end resolver, and client-side BOM parser
   with editable review table.
4. **Give the blog lead capture.** No RFQ/CTA on blog listing; high-intent posts dead-end. Add contextual
   RFQ CTAs + related-parts links; add thumbnails; clean category taxonomy.
5. **Consolidate redundant NSN browse pages** (NIIN Lookup #19, Parts-by-NIIN #22, Parts-by-NSN #23 =
   three overlapping bare-number walls). One canonical NSN/NIIN search experience; keep the FSC-style
   structured browse as the model.
6. **Merchandise Featured Parts** (currently indistinguishable from any catalog table) — imagery, specs,
   why-featured; prime CRO real estate.
7. **Trim redundancy & fix data quality:** certifications shown twice on some pages; machine-generated
   part-type names ("01 29 03 bracket") vs clean Connector taxonomy; many "NA" manufacturers; "Avl" vs
   real quantity inconsistency.
8. **Brand-name consistency:** "ASAP Supply Chain" vs "ASAP Semiconductor" used interchangeably in body
   copy, T&C, and the mobile app name — define usage rules.
9. **Mobile & performance:** dense 5-col tables and multi-column link grids need responsive/card patterns;
   third-party embeds (Twitter feed, Google map) are perf/consent liabilities.
10. **IA/routing consistency:** mixed URL patterns (top-level `/aircraft-refueler-parts/`, `/niin-lookup/`
    vs nested `/aviation/...`, `/nsn/...`); nav-label vs heading vs URL mismatches (Hot Stock/Top Aircraft
    Parts; Aviation Hardware/Part Type).

### 7.3 Consolidated open questions for the client (blockers to resolve before/early in Phase 2)

**Conversion mechanics (highest priority):**
- **Confirm the §3 contract against the ASAP backend/CRM:** endpoints (`/api/rfq`, `/api/contact`),
  event names (`rfq_start`, `rfq_form_start`, `generate_lead`, `contact_submit`), and the `ASAP-XXXXXX`
  reference format are carried from the prior playbook — verify the backend will implement them as-is.
- Where do RFQ/cart/BOM leads and contact messages **route in the CRM/email**? Single pipeline or split?
- Any existing **GA4/Ads conversion events** to preserve alongside the §3 event taxonomy.

**Data & platform:**
- Data source/API for parts, catalogs, "recently ordered", search (drives Next.js data-fetching).
- Is catalog QTY ("Avl" vs numbers) live inventory? Show price/lead-time?
- Are the giant catalogs meant to be browsed or are they SEO surfaces (affects keep-vs-noindex)?

**Content & scope:**
- Sidebar link lists — confirmed global; any page-specific variants?
- Mobile app — still live? keep promoting? under which brand?
- Blog — strategic priority or maintenance-only?
- Analytics/conversion events currently tracked (GA4, Ads) so we don't lose measurement.
- SEO to preserve: meta descriptions, schema.org, canonical/redirect map for the ~12,700+ catalog URLs.

### 7.4 Not yet audited (deliberate gaps)
- **Live per-part quote page** — capture to reconcile with the target `<PartDetail>` leaf (§3).
- **Thank-you / RFQ confirmation** page on the live site (target = `<RfqSuccessPanel>`, §3 Flow A).
- **Individual blog post** page (detail template).
- **Per-manufacturer / per-FSC / per-CAGE child listings** (assumed `<CatalogTable>`; confirm URL patterns).
- Remaining static pages: policies/legal, Sitemap, Featured Products, Survey, 404.
- **Net-new surfaces have no live equivalent** (cart, palette, BOM review, search results) — specified in
  §3 + the "Target pages" table in §4; nothing to audit, they get designed fresh.

### 7.5 Phase-2 readiness

This audit + the §3 Core Flows are sufficient to begin the redesign. Recommended next steps:
1. **Confirm §7.3 conversion contract** with the client/backend (unblocks the RFQ rebuild).
2. **Design the §3 conversion spine first** — `<PartDetail>` leaf + canonical `<RfqForm>` + `<RfqCart>`
   (highest CRO leverage; the whole funnel depends on them).
3. **Establish the component library** from §5 + §7.1 (Next.js/React): global chrome, the
   `<CatalogTable>` / `<DirectoryIndex>` engines that power the most URLs, then the ⭐ net-new components.
4. **Wire the §3 flows** (mini-form → canonical form hand-off, `<SearchResolver>` no-dead-end rule,
   cart localStorage, BOM client-side parse) with the analytics events from §3.
5. **Adopt search-first IA** + a SEO-preservation/redirect plan before touching the catalog URLs.

---

*End of Phase-1 audit + Core-Flows baseline. Content/content-types per §1–§6; interaction per §3.
Ready to proceed to Phase 2 (redesign).*
