# ASAP Supply Chain — Design Direction

> **Status:** Locked direction (v1). **Register:** Brand / marketing site with data-dense product surfaces.
> **Inspiration source:** [vooma.com](https://www.vooma.com/) — extracted live, adapted for aviation/defense parts.
> **Tokens:** [`design-system/tokens.css`](design-system/tokens.css) (source of truth) ·
> [`tokens.json`](design-system/tokens.json) (DTCG) · [`tailwind.preset.js`](design-system/tailwind.preset.js).
> **Pairs with:** [`SITE-AUDIT.md`](SITE-AUDIT.md) — the audit is *what to build*; this is *how it looks*.

---

## 1. The direction in one line

**Editorial Utility** — a cream editorial canvas, deep-forest-green dark bands, and a single
signal lime, set in one grotesque typeface with **zero corner radius**. Confident,
technical, and quiet where it should be loud. It reads like a well-made instrument, not a SaaS
template — which is exactly right for a B2B aviation/defense parts distributor whose whole job is
trust + precision + one conversion (the RFQ).

Why it fits ASAP: the utilitarian grotesque + tabular rhythm suits **data-dense catalog tables and
part-detail specs**; the sharp corners and hairline rules read as **engineering-grade, not
consumer-soft**; the restrained palette lets the **lime accent own every CTA** (Book a demo → *Submit RFQ*),
so conversion actions are unmissable on every page.

---

## 2. What we extracted from Vooma (the evidence)

Measured from the live site, not eyeballed:

| Signal | Vooma's value | What we took |
|---|---|---|
| **Body canvas** | `rgb(248,250,240)` cream | Same cream as the default light canvas |
| **Dark sections** | `rgb(7,44,44)` forest + `rgb(37,84,83)` pine | Same — dark bands for rhythm & emphasis |
| **Accent / CTA** | `rgb(255,95,2)` orange (+ square arrow button) | Adapted: we use lime `#d0ffa8` as the single accent (theme-flipped — see §3), not orange |
| **Secondary surface** | `rgb(230,230,209)` sand | Same — alternate light band |
| **Muted text** | `rgb(97,102,89)` olive (light) · `rgb(181,185,166)` sage (dark) | Same two mutes, one per theme |
| **Rare highlight** | `rgb(208,255,168)` lime · `rgb(125,225,223)` teal | Lime promoted to THE accent; teal kept as the sparing data accent |
| **Typeface** | **FK Grotesk**, variable 100–900, only **400 + 500** used | Same face + the 400/500 discipline |
| **Display type** | 52–67px, weight 500, line-height ~1.08, tracking **−0.03em** | Same tight-tracked display |
| **Labels/eyebrows** | UPPERCASE, weight 500, tracking **+0.08–0.1em** | Same tracked-caps label style |
| **Corner radius** | **0px** everywhere (3–4px only on micro UI) | Sharp corners as an identity rule |
| **Section rhythm** | ~118px vertical padding | `--space-12` (7.5rem), fluid `--section-py` |
| **Elevation** | Mostly flat; rare soft shadow on floating UI | Flat by default; two shadow tokens only |
| **Motif** | Editorial data-viz (bar rows, one bar in orange), thin dotted connectors | Adopt as our illustration language; the emphasized bar uses our accent (forest on cream / lime on forest) |

**Not copied:** Vooma's logo, copy, imagery, and their exact CTA text-on-orange (which fails
contrast — we fixed it, see §4). We took the *system*, not the *content*.

---

## 3. Color

**Strategy: Committed.** One saturated dark (forest) carries the emphasis bands, one cream carries
the canvas, and lime is the ≤10% accent that means "act here." This is deliberately **not** the
timid warm-near-white AI default — the cream is a *committed canvas* paired with a saturated forest
and a high-voltage lime signal; warmth is carried by contrast, not by a beige-on-beige page.

**The accent flips by theme — this is the core rule.** Lime `#d0ffa8` is a high-luminance color: on
the cream canvas a solid lime chip is only ~1.1:1 and effectively vanishes. So lime is expressed as
the *content* color on light and the *surface* color on dark:

- **Light (cream) sections:** the accent surface (CTA button, chips, badges) is **forest** with a
  **cream** label/glyph → `#f8faf0` on `#072c2c` ≈ **14.2:1** ✓ AAA. (Bright lime read too weak as a
  label here, so cream carries the text; lime lives on the dark bands.)
- **Dark (forest) sections:** the accent surface is **solid lime** with **forest** content → forest
  on `#d0ffa8` ≈ **13:1** ✓ AAA.

Lime is **never** placed on cream. The `--color-accent` / `--color-accent-hover` / `--color-on-accent`
trio encodes this flip, so every accent surface follows automatically.

### Palette

| Role | Token | Hex | Notes |
|---|---|---|---|
| Canvas (light) | `--color-bg` | `#f8faf0` | Default page background |
| Surface (light) | `--color-surface` | `#e6e6d1` | Alt bands, panels |
| Canvas (dark) | `--color-bg` *(dark)* | `#072c2c` | Forest — emphasis sections |
| Surface (dark) | `--color-surface` *(dark)* | `#255453` | Pine — raised dark panels |
| Ink (light) | `--color-ink` | `#000000` | Primary text — **19:1** on cream |
| Ink (dark) | `--color-ink` *(dark)* | `#f8faf0` | Cream text — **~15:1** on forest |
| Muted (light) | `--color-muted` | `#616659` | Secondary text — **~5.3:1** ✓ AA |
| Muted (dark) | `--color-muted` *(dark)* | `#b5b9a6` | Secondary text — **~6.9:1** ✓ AA |
| **Accent surface** | `--color-accent` | forest `#072c2c` (light) / lime `#d0ffa8` (dark) | **Every primary CTA, only.** |
| On-accent content | `--color-on-accent` | cream `#f8faf0` (light) / forest `#072c2c` (dark) | The label/glyph on the accent surface — **≈14.2:1 / ≈13:1** ✓ AAA |
| Accent hover | `--color-accent-hover` | forest `#0d3a39` (light) / lime `#bff08a` (dark) | Subtle darkening |
| Lime-on-cream | `--lime-700` | `#4d7c0f` | The **only** lime usable as text/bar on light (≈4.3:1) — e.g. stat numbers |
| Data accent | `--teal-400` | `#7de1df` | Charts, focus ring on dark |
| Required marker | `--color-required` | red `#c1121f` (light) / `#ff9b93` (dark) | The `*` on required field labels — **≈5.8:1 / ≈7.3:1** ✓ AA. Nothing else. |

### Rules
- **The lime accent is sacred.** It appears on primary CTAs and *nothing else* decorative. If
  everything is the accent, nothing is the RFQ button. Second-tier actions use outlined/ghost buttons.
- **Lime never touches cream.** Bright lime `#d0ffa8` is a dark-surface-only color. On light bands the
  accent is a forest surface with a **cream** label; if you truly need lime *as ink* on cream, use the
  deep `--lime-700 #4d7c0f` (≈4.3:1, AA-large), never the bright lime.
- Never gray-on-color. Mutes are theme-specific (olive on light, sage on dark) and pre-verified AA.
- **Red is not an accent.** It carries exactly two meanings. (1) `--color-required` — so the required
  `*` is scannable against a page of near-black labels; the `*` glyph still carries the meaning, so
  the color is reinforcement, not the signal (1.4.1). (2) `--color-emergency` — the **AOG Services**
  CTA, where red is literal (aircraft-on-ground). Never for emphasis, ordinary CTAs, or decoration:
  a second red control would spend the signal the first one relies on.
- Dark bands are for **rhythm and emphasis** (hero, stats, "platform" sections), not for whole pages.
- *Orange `#ff5f02` is retired* — kept as a primitive for provenance/rollback only, referenced by nothing.

---

## 4. Typography

**One family: FK Grotesk** (variable, 100–900). Two weights only: **400** body, **500** everything
structural (headings, labels, buttons). This single-face discipline is what makes it feel designed,
not assembled.

### Licensing & fallback
FK Grotesk is a **commercial** typeface (Florian Karsten Studios) — Vooma serves its own licensed
copy; we must license our own to ship it, **not** hotlink theirs. Until licensed, the stack falls
through to **General Sans** (Fontshare, free for commercial use — the closest open grotesque), then
Inter, then system. The stack is already wired in `--font-sans`; swap in the licensed `@font-face`
and everything inherits.

```css
/* app/globals.css — once licensed */
@font-face {
  font-family: "FK Grotesk";
  src: url("/fonts/FKGrotesk-Variable.woff2") format("woff2");
  font-weight: 100 900;      /* variable */
  font-display: swap;
}
```

Part numbers, NSNs, and CAGE codes use `--font-mono` (IBM Plex Mono) for column alignment and
scannability in catalog tables.

### Scale (base 16px)

| Token | Size | Weight | Tracking | Use |
|---|---|---|---|---|
| `--fs-display` | `clamp(2.75→4.75rem)` | 500 | −0.03em | **Home hero only** — see below |
| `--fs-h1` | `clamp(2.25→3.25rem)` | 500 | −0.025em | Inner-page titles, big stats |
| `--fs-h2` | `clamp(1.75→2.25rem)` | 500 | −0.025em | Section headings |
| `--fs-h3` | `1.375rem` | 500 | −0.025em | Card / feature titles |
| `--fs-subhead` | `1.0625rem` | 500 | −0.025em | Feature headings (Vooma's 17px) |
| `--fs-body-lg` | `1.25rem` | 400 | 0 | Hero sub / lead paragraph |
| `--fs-body` | `1rem` | 400 | 0 | Body |
| `--fs-label` | `0.75rem` | 500 | **+0.08em UPPER** | Eyebrows, meta, buttons |

### One display step, one place

`--fs-display` (4.75rem / 76px) is the site's loudest voice and belongs to the **home hero alone**.
Inner pages are page titles one rung below it and use `--fs-h1`; their section headings step down
again to `--fs-h2`. That gives a 1.44 ratio between title and section heading, and it keeps the
display step meaning something.

This is a measure decision as much as a hierarchy one. In the inner-page hero the headline sits in a
~640px column, and at 76px that's ~13 characters a line — the headline stacked to four lines and
read as a wall rather than a sentence. At `--fs-h1` the same copy lands at ~24ch over three lines.

| Surface | Title | Section headings |
|---|---|---|
| Home | `--fs-display` | `--fs-h1` |
| Inner pages (About · Quality · Contact · Blog) | `--fs-h1` | `--fs-h2` |

`<StatRow>` figures stay at `--fs-h1` deliberately: they are the band's *content*, not a heading, and
a stat row whose numbers are its largest element is the correct reading order for that band.

### Rules
- Display/headings: weight **500**, tight **−0.03/−0.025em** tracking, `text-wrap: balance`.
- Labels/eyebrows: UPPERCASE + **positive** tracking. This is the one place caps + tracking is on-brand.
  **But do not stamp an eyebrow on every section** (see §7 anti-patterns) — use it for meta/labels, not
  as reflexive scaffolding.
- Prose capped at `--measure` (68ch); `text-wrap: pretty` on long copy.
- Display `clamp()` max stays ≤ 4.75rem — confident, not shouting.

---

## 5. Layout system — grids, rhythm & section archetypes

Studied from Vooma's live DOM, not guessed. The layout is as much the brand as the color is.

### 5.1 Structural principles
- **Sharp corners (`--radius-none: 0`) are the identity.** Buttons, cards, inputs, images, tables —
  all square. 3–4px radius is reserved for tiny toggles/chips only. This single rule does more brand
  work than any color.
- **Flat by default.** Structure comes from **hairline rules** and **background bands**, not drop
  shadows. Two shadow tokens exist only for genuinely floating UI (menus, sticky RFQ bar).
- **Full-bleed bands, narrow content.** Sections are edge-to-edge color bands; the *content* inside
  sits in a **narrow centered column** (`--container-text`, ~54rem/858px) for headings and prose.
  Wide content (nav, catalog tables, multi-column grids) uses `--container-max` (1280). Hero/data
  bands can go `--container-wide` (1440) or true full-bleed.
- **Left-aligned, not centered.** Headlines, sub-copy, and CTAs align left (Vooma centers only the
  tracked-caps "trusted by" label). Centered hero text is off-brand here.
- **Section rhythm:** `--section-py` (`clamp(4rem, 8vw, 7.5rem)`) top & bottom, and **alternate the
  band color** — cream → sand → forest → cream — for cadence instead of boxing everything in cards.

### 5.2 The two grid moves (this is the signature)
1. **Hairline-separated cells.** A flex/grid with `gap: var(--grid-hairline)` (1px) sitting on a
   `--color-border` background, so each cell is divided by a single thin rule. Vooma uses this for the
   logo cloud, feature rows, and stat rows. It's the crisp, utilitarian, zero-radius look — **use it
   instead of a gap-and-shadow card grid.**
   ```css
   .hairline-grid { display: grid; gap: var(--grid-hairline); background: var(--color-border);
     grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
   .hairline-grid > * { background: var(--color-bg); padding: var(--space-6); }
   ```
2. **Asymmetric `1fr 2fr` splits.** Two-column sections use a **narrow label column + wide content
   column**, not 50/50. Good for eyebrow→body, section-heading→feature-list, spec-label→spec-value.

- **Cards are a last resort.** Prefer bands, tables, and hairline-separated cells. **Never nest cards.**
  ASAP is table-heavy — lean into full-width rows with per-row dual CTA (audit Flow C).

### 5.3 Global chrome
- **Nav:** fixed, ~73px tall, three-part — logo left · centered link cluster · outlined CTA right.
  Transparent over the hero, solid cream on scroll. Square outlined "Submit RFQ" button (not the
  accent — reserve the solid accent for in-page primary CTAs so the nav doesn't compete).
- **Persistent floating CTA:** Vooma keeps a small square pill bottom-right ("Speak to an AI agent").
  ASAP equivalent: a persistent **"Submit RFQ" / phone** pill — supports the no-dead-end funnel.
- **Footer:** stacked, full-width, on a forest band — and the page's **last conversion catch**, not a
  sitemap. Five hairline-ruled tiers, composition adapted from motion.dev's footer:
  1. **Quick-quote band** — `1fr 1fr` split: display headline + SLA left, a rule-only part-number
     field (`.field-underline`, mono `>` prompt) + solid-lime **Submit RFQ** right, with the BOM
     upload as the secondary link beneath. It is a native `GET` form to `/rfq/search`, so the whole
     footer stays a **server component** and the quote entry survives with JavaScript off.
  2. **Five even link columns** — Company · Browse · Popular Lookups · Legal · Contact. Column
     titles are cream ink; links are sage and brighten to cream on hover, so the heading is the
     strong element and the list recedes.
  3. **Trust callouts** — three hairline-separated cells (§5.2 move 1).
  4. **Meta** — wordmark + copyright left, payment chips right.
  5. **Legal disclaimer** — quiet, 13px, full width.

  Only tier 1 carries an eyebrow and only tier 1 animates (a single `<Reveal>`); column titles are
  labels, not kickers. There is deliberately **no separate pre-footer CTA band** — a second forest
  band making the same ask directly above this one read as one undifferentiated dark slab.

### 5.4 Section archetypes → ASAP templates (from `SITE-AUDIT.md` §0)
| Vooma archetype | Composition | Maps to ASAP template |
|---|---|---|
| Full-bleed hero | BG image + forest overlay, left display headline low-left, sub + accent CTA pair | **Home** hero (mini-RFQ entry) |
| Trusted-by band | Centered caps label + hairline-separated logo cells on forest | Trust/certs strip (AS9120B, ISO, FAA) |
| Problem/data band | Big left headline + editorial data-viz (bar rows, 1 accent, dotted connectors) | Home value-prop / stats sections |
| Dark product band | Eyebrow + headline + stat row (`1fr` cells, hairline gaps) + CTA | **Part detail** trust/spec band; Home "why ASAP" |
| Feature cell grid | Hairline-separated cells, subhead + body each | Capabilities / service grid; Quality page |
| Asymmetric `1fr 2fr` | Label column + content column | Spec tables, About, Content+sidebar template |
| Full-width table | Hairline rows, mono part #s, per-row CTA | **Catalog table** & **directory index** engines |

> When building any page, pick the archetype first, then fill it with the audit's content for that
> template. Same tokens + these archetypes = the whole site.

### 5.5 Banded inner pages (About · Quality · Contact · Blog)

The content-plus-right-rail shell was replaced on these four pages with the same band composition
the home page uses. Structure adapted from
[holocene.eu/raw-material-inventory](https://www.holocene.eu/raw-material-inventory); every token,
weight, and colour is ours.

Shared components live in `components/sections/`:

| Component | What it is | Notes |
|---|---|---|
| `<Band>` | Full-bleed section wrapper | `tone="cream" \| "sand" \| "forest"`; `tight` halves the top padding when a band continues the thought above it |
| `<SplitHero>` | Title left, lede + CTA right, full-width spec strip beneath both | Asymmetric `1.15fr / 1fr`; never centred. Title is `--fs-h1` (§4). The spec strip spans the container rather than sitting in the right column — inside it, that column ran far taller than the headline and left a void under the title |
| `<PhotoBand>` | Edge-to-edge photograph with a scrimmed caption | `priority` for the first one on a page (LCP); `objectPosition` when the subject isn't centred |
| `<SectionHead>` | Narrow label column + wide heading column | Collapses to one column when `label` is omitted — an empty label column reads as a mistake |
| `<HairlineCells>` | The §5.2 cell grid | `numbered` only where the list is a real sequence |
| `<StatRow>` | Hairline figure row | Sans, not mono — mono is for identifiers that align in a column (§4) |
| `<ComparisonTable>` | Three-way comparison | A real `<table>`; caller passes `highlightClassName` to suit the band tone |

**Band rhythm rules**

- Alternate tones; never run two identical tones together.
- **A page never ends on a forest band.** The footer is already forest and makes the same
  conversion ask; stacking two reads as one undifferentiated slab (§5.3). These pages close on
  `<CertBadges>` (sand) instead.
- One accent CTA per page. The hero owns it; everything below is ghost or a plain link.

**`.hairline-cells` vs `.hairline-grid`** — `.hairline-grid` draws its rules with the container's
background showing through a 1px gap, which means any grid track the items *don't* fill paints as a
stray grey block (five articles across four auto-fit columns leaves three). Use `.hairline-cells`
wherever the item count can't be guaranteed to fill the last row: it draws each cell's rule as an
outward 1px shadow, so rules stay continuous and empty tracks stay invisible.

> **Tailwind gotcha:** `text-[var(--some-token)]` is ambiguous — Tailwind can't tell a colour from a
> font-size and silently drops it. Use the named palette utility (`text-cream-100`) or
> `text-[color:var(--x)]`.

### 5.6 The article page — the one banded-page exception

`/blog/[slug]` is the only page that does **not** alternate band tones, and the exception is
deliberate. Composition adapted from
[holocene.eu/news-and-events](https://www.holocene.eu/news-and-events) (asymmetric title/lede hero →
container-width banner → narrow sticky rail beside a wide body); the reading measure is explicitly
*not* theirs — their body column runs ~95ch of mid-grey at 1.3 leading.

This also answers the open question left at `SITE-AUDIT.md` §796 (*does the blog post page get a
sidebar? any RFQ/related-parts CTA?*): a rail, yes, but a contents-and-conversion rail rather than
the old search-and-categories one; and the RFQ ask lives in that rail, not in a mid-article band.

- **Hero, banner and prose are one unbroken cream field.** An article is one document, not a sequence
  of sections; striping it into three tones fights the read. The single tone change is a **sand
  end-cap** that closes the surface before the forest footer — so the "never end on forest" rule
  above still holds.
- **The body column is wider than the reading measure on purpose.** Prose blocks cap at `--measure`
  (68ch ≈ 792px at `--fs-body-lg`); structural blocks — pull-quote, spec table, inline image, note —
  run the full ~915px column and so **break out to the right of the text**. That uses the slack a
  capped measure leaves inside `--container-max` instead of leaving dead margin, and it makes
  "read this" and "scan this" look different before either is read.
- **`--lh-prose` (1.6), not `--lh-body` (1.5).** 1.5 is a UI leading. Over a thousand words at 20px it
  sets the lines too close to track down a 68ch measure. Applied per element, because Tailwind's
  `text-body-lg` carries its own line-height and a utility beats an inherited value.
- **The lede caps at `57ch`, not 68ch.** `ch` scales with font-size, so 57ch at 24px and 68ch at 20px
  resolve to the same physical width — the standfirst's right edge lands on the paragraphs' edge and
  stays there if the typeface changes.
- **The page's one accent CTA is in the rail.** §5.5 gives the hero the accent CTA; on an article the
  hero's job is to be read, so the ask moves to the rail (and, below `lg`, into the end-cap).
- **Prose gets no reveals.** A uniform fade on every paragraph is exactly the tell §6 warns about.
  Motion on this page is the hero's existing entrance plus the ToC's current-section transition.

| Component | What it is | Notes |
|---|---|---|
| `<ArticleBody>` | Renders the typed block array | Server component. Owns the measure/breakout contract above. Four inline marks — `[label](/href)`, `**strong**`, `*em*`, `` `code` `` — parsed to React nodes, never `dangerouslySetInnerHTML` |
| `<ArticleToc>` | In-article contents | Client. Two renderings at mutually exclusive breakpoints: a native `<details>` disclosure below `lg`, a sticky rail above it. Deliberately **unnumbered** — a `01 / 02 / 03` index is the §7 numbered-marker trope |
| `<ArticleRail>` | ToC + the RFQ ask | Renders nothing for the ToC under two headings; the rule and offset below it are conditional to match |

**Post bodies are typed blocks**, not `string[]` — schema documented at the head of
`lib/data/blog.js`: `lede · p · h2 · h3 · list · quote · specs · note · image`. Heading `id`s are
derived from heading text (`slugifyHeading`), so a ToC entry can't drift from its section. **Read time
is computed from word count, never authored** — the old hardcoded values claimed "4 min read" over a
60-word post, and on a brand whose argument is that its claims can be checked, that is the wrong kind
of rounding error.

**Scroll-spy implementation note.** The current-section mark measures heading offsets in document
space **once** and does arithmetic against `window.scrollY` on scroll. Both obvious alternatives were
tried and fail the same way: an `IntersectionObserver` defers its callbacks in a hidden document, and
a `requestAnimationFrame` throttle stops running there outright — so a reader returning to the tab
found the mark pointing at the section they left. Offsets are re-measured on `resize`, on
`visibilitychange`, and via a `ResizeObserver` on `<body>` (a late-loading image changes them).

---

## 6. Motion

- **Ease-out only.** Default `--ease-out` (ease-out-expo, `cubic-bezier(0.16,1,0.3,1)`). No bounce, no
  elastic — this brand is precise, not playful.
- Durations: `--dur-fast` (hover/press) · `--dur` (reveals) · `--dur-slow` (section transitions).
- Reveals **enhance an already-visible default** — never gate content on a JS class (headless/SEO
  renderers must see the content). Vooma's scroll-reveal hid content from our own crawl; don't repeat that.
- Signature motion: the **data-viz bar motif** — rows of thin bars, one animating to the accent. Stagger
  within a list is fine; a uniform whole-page fade is the tell to avoid.
- `prefers-reduced-motion` alternative is already in `tokens.css` base.

---

## 7. Anti-patterns (do not ship)

- ❌ **Rounded corners** anywhere structural — breaks the whole identity.
- ❌ **Bright lime on the cream canvas** — ~1.1:1, effectively invisible; the accent flips to a forest
  surface on light. Use `--lime-700` if lime *ink* is truly needed on cream.
- ❌ **The accent used decoratively** — it's the RFQ signal; dilution kills conversion clarity.
- ❌ **An eyebrow/kicker on every section** — one tracked-caps label as a meta system is voice; on
  every heading it's AI grammar. Vary the cadence.
- ❌ **Gradient text, glassmorphism, side-stripe borders, hero-metric templates** — all banned.
- ❌ **Beige-on-beige** — muted text must be olive/sage (verified AA), not a lighter cream.
- ❌ **Everything in a card grid** — this is a bands-and-tables system.

---

## 8. Accessibility — built in and verified (WCAG 2.2 AA)

Accessibility is a **token-level guarantee**, not a per-page afterthought. Every color role was
contrast-tested with a script (`scratchpad/contrast.mjs`); the numbers below are measured, not guessed.

### Contrast — every text pairing passes AA (measured)

| Pairing | Ratio | Result |
|---|---|---|
| Ink on cream (light body) | **19.9:1** | AAA |
| Muted olive on cream | **5.6:1** | AA |
| Muted olive on sand surface | **4.7:1** | AA |
| Cream label on forest (CTA on light) | **~14.2:1** | AAA |
| Forest on lime (CTA on dark) | **~13:1** | AAA |
| Cream on forest (dark body) | **14.2:1** | AAA |
| Muted sage `#c9ccbe` on forest | **9.2:1** | AAA |
| Muted sage `#c9ccbe` on pine surface | **5.2:1** | AA |
| Deep lime `#4d7c0f` on cream (stat numbers) | **~4.3:1** | AA |

**What changed for a11y (vs the raw Vooma extraction):**
- Dark muted was lightened `#b5b9a6 → #c9ccbe` so secondary text clears **4.5:1 on pine panels too**
  (the raw sage was only 4.2:1 on pine — a fail for body text).
- The accent flips by theme so lime never sits on cream (a bright lime chip on cream is ~1.1:1). On
  light the CTA is a forest surface with a **cream** label (≈14.2:1); on dark it's solid lime with
  forest text (≈13:1).

### Color is never the only signal (1.4.1)
- The data-viz "one accent bar" always carries a **text label / value**, never color alone.
- Form errors use an **icon + text**, not just a colored border. Stock status shows the **word**
  ("Avl", qty), not a colored dot alone.
- Links in body copy get an underline or weight change, not just color (and bright lime is
  **banned on light** — ~1.1:1; use `--lime-700` if lime ink is truly needed there).

### Focus is always visible (2.4.7 / 2.4.11 / 1.4.11)
- Focus ring uses a **high-contrast color** — forest on light (14.2:1), teal on dark (9.8:1) —
  **never lime**, which fails the 3:1 non-text rule on cream. The lime halo is decorative
  only. 3px ring + 2px offset keeps it clear and un-clipped.
- `forced-colors` (Windows High Contrast) is handled: the OS palette wins and a `CanvasText` focus
  ring is preserved.

### Interactive boundaries (1.4.11)
- Inputs, ghost buttons, and other control edges use `--color-border-control` (≥3:1), **not** the
  faint decorative `--color-border` (which is exempt only because it's purely a separator).

### Motion, contrast preferences, targets
- `prefers-reduced-motion`: all animation/scroll reduced to ~0ms (in `tokens.css` base).
- `prefers-contrast: more`: mutes snap toward ink and borders strengthen automatically.
- **Touch targets ≥ 44×44px** (2.5.8). Table-row RFQ buttons must meet this — pad them; don't ship
  the tiny visual size.
- Body stays **16px** minimum (no mobile zoom trigger); line-height 1.5 and the token spacing survive
  the **1.4.12 Text Spacing** override without clipping.

### Build-time checklist (per component / template)
- [ ] Semantic HTML + landmarks (`<header> <nav> <main> <footer>`), one `<h1>`, ordered headings.
- [ ] All interactive elements keyboard-operable; visible focus; logical tab order.
- [ ] Icon-only buttons have `aria-label`; the square arrow CTA is not the only affordance.
- [ ] Images have `alt`; decorative motifs (bars, dotted connectors) are `aria-hidden`.
- [ ] Forms (RFQ, contact): `<label>` for every field, errors announced (`aria-describedby`,
      `aria-invalid`), not color-only. Required fields marked in text.
- [ ] Tables use `<th scope>`; the catalog table is a real `<table>`, not divs.
- [ ] Reveal animations enhance already-visible content (never gate visibility on JS — also protects SEO).
- [ ] Test: keyboard-only pass, and a screen-reader pass on the RFQ flow (the north-star conversion).

---

## 9. Component starters (semantic tokens only)

```css
/* Primary CTA — the RFQ button. Square. Accent flips by theme (forest+lime on
   light, solid lime on dark) via the semantic trio; this rule needs no branch. */
.btn-primary {
  background: var(--color-accent);
  color: var(--color-on-accent);
  font: var(--fw-medium) var(--fs-label)/1 var(--font-sans);
  letter-spacing: var(--ls-label);
  text-transform: uppercase;
  padding: var(--space-3) var(--space-5);
  border: none;
  border-radius: var(--radius-none);
  transition: background var(--dur-fast) var(--ease-out);
}
.btn-primary:hover { background: var(--color-accent-hover); }

/* AOG emergency CTA — the ONE red control on the site, beside the RFQ button.
   Deliberately SECONDARY: outlined, so Instant RFQ keeps the visual lead and
   red reads as a signal, not a rival primary. Fills on hover. Flips by theme
   (deep red on cream, light red on forest) like the accent trio does.
   Precedes its label with an 8px currentColor dot — decorative, aria-hidden;
   "AOG Services" is the accessible name on its own. */
.btn-emergency {
  background: transparent;
  color: var(--color-emergency);
  border: var(--border-hairline) solid var(--color-emergency);
}
.btn-emergency:hover {
  background: var(--color-emergency-hover);
  color: var(--color-on-emergency);
  border-color: var(--color-emergency-hover);
}

/* Secondary — outline, inherits theme ink. */
.btn-ghost {
  background: transparent;
  color: var(--color-ink);
  border: var(--border-hairline) solid var(--color-border-control);
  border-radius: var(--radius-none);
  padding: var(--space-3) var(--space-5);
  text-transform: uppercase;
  letter-spacing: var(--ls-label);
  font-size: var(--fs-label);
  font-weight: var(--fw-medium);
}

/* Eyebrow / meta label */
.eyebrow {
  font-size: var(--fs-label); font-weight: var(--fw-medium);
  letter-spacing: var(--ls-label); text-transform: uppercase;
  color: var(--color-muted);
}

/* Dark emphasis band — just add the attribute; every token flips. */
/* <section data-theme="dark" class="section"> … </section> */
.section { padding-block: var(--section-py); }
.section > .container { max-width: var(--container-max); margin-inline: auto; padding-inline: var(--gutter); }
```

---

## 10. How to consume the tokens

1. Import once: `@import "../design-system/tokens.css";` in `app/globals.css`.
2. **React/Next + Tailwind:** add `design-system/tailwind.preset.js` to `presets`. Use semantic
   utilities (`bg-bg text-ink`, `bg-accent text-on-accent`, `p-section`, `rounded-none`).
3. **Plain CSS / CSS Modules:** reference `var(--color-*)`, `var(--fs-*)`, `var(--space-*)` directly.
4. **Theming:** drop `data-theme="dark"` (or `class="theme-dark"`) on any section — all semantic
   tokens flip. No per-component dark variants needed.
5. **Design tooling:** import `tokens.json` (DTCG) into Style Dictionary / Figma Tokens.

> **Rule:** components reference **semantic** tokens (`--color-ink`), never primitives
> (`--cream-100`). Primitives change; roles stay. This is what keeps the system rebrandable.

---

*Extracted and documented via `/impeccable extract` + `/impeccable document`. Keep this file and the
token files in sync; update both when the direction evolves.*
