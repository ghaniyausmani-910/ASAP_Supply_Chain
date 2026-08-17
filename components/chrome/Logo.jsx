import Link from "next/link";
import BrandMark from "./BrandMark";
import { site } from "@/lib/data/site";

// Logo lockup — mark + wordmark + parent-brand subline.
//
// Locked spec: Archivo 600, uppercase. Wordmark tracks +0.02em; the subline
// tracks +0.08em and is JUSTIFIED to the wordmark's width, so both lines end
// flush (matching the legacy lockup).
//
// That justification is a hard-coded constant rather than a runtime
// measurement, because the face and both strings are fixed: the wordmark's
// advance is 10.404/em and the subline's is 20.504/em, so
//
//     subline size = wordmark size x (10.404 / 20.504) = x 0.5074
//
// Measured with public/brand/build-variations.mjs. Changing the face, either
// tracking value, or either string invalidates it — re-measure there.
const SUBLINE_RATIO = 0.5074;

// Sizes ride on CSS custom properties so one element tree covers every
// breakpoint — no duplicate <Link>, which would put two "home" links in the
// a11y tree.
//
// The subline is dropped at small sizes rather than scaled down: at a 16px
// wordmark it computes to 8.1px, under the ~9px floor where tracked uppercase
// stops being readable.
//
// The header waits for xl. The full lockup is 258px against the compact 205px,
// and the main bar already overflows at 1024px on its own — measured with the
// previous logo in place, so it predates this component (the search field's
// w-full basis plus 364px of cart/AOG/RFQ/drawer controls exceeds the
// container). Promoting the lockup at lg would add 53px to an existing
// overflow; at xl there is real room. The compact lockup below xl is still the
// full mark + wordmark, only without the subline.
// Mark-to-wordmark ratio sits around 2.4x, up from the ~2.15x used with the
// previous mark. The current artwork is thin-stroke line art rather than solid
// mass, so at the old ratio it read visibly lighter than Archivo 600 beside it;
// the extra size restores equal weight. The header is capped by the 68px bar
// (a 48px mark leaves 10px of breathing room), so the footer, which has no such
// ceiling, goes slightly larger.
const VARIANTS = {
  header: {
    size: "[--mark:38px] [--wm:16px] xl:[--mark:48px] xl:[--wm:20px]",
    subline: "hidden xl:block",
  },
  footer: {
    size: "[--mark:44px] [--wm:18px] sm:[--mark:56px] sm:[--wm:22px]",
    subline: "hidden sm:block",
  },
};

export default function Logo({ variant = "header", className = "" }) {
  const v = VARIANTS[variant] ?? VARIANTS.header;
  return (
    <Link
      href="/"
      aria-label={`${site.name} — home`}
      className={`group inline-flex flex-none items-center ${v.size} ${className}`}
      style={{ gap: "calc(var(--mark) * 0.21)" }}
    >
      <BrandMark
        className="text-accent transition-colors group-hover:text-ink"
        style={{ height: "var(--mark)" }}
      />
      <span className="flex flex-col items-start font-wordmark font-semibold uppercase leading-none text-ink">
        {/* Negative margin cancels the trailing letter-space so the element box
            ends at the last glyph, keeping the lockup's bounding box tight. */}
        <span
          className="whitespace-nowrap"
          style={{ fontSize: "var(--wm)", letterSpacing: "0.02em", marginRight: "-0.02em" }}
        >
          {site.name}
        </span>
        <span
          className={`whitespace-nowrap text-muted ${v.subline}`}
          style={{
            fontSize: `calc(var(--wm) * ${SUBLINE_RATIO})`,
            letterSpacing: "0.08em",
            marginRight: "-0.08em",
            marginTop: "calc(var(--wm) * 0.22)",
          }}
        >
          {site.tagline}
        </span>
      </span>
    </Link>
  );
}
