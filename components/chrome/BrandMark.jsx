// The ASAP Supply Chain brand mark.
//
// Source artwork: public/images/Logo.png — 380x380, transparent, and a single
// flat colour. Because it is monochrome, it is painted through a CSS mask
// rather than drawn as an <img>: the PNG supplies only the alpha channel and
// `background-color: currentColor` supplies the colour.
//
// That is what makes the approved palette work with no extra assets. The mark
// inherits whatever colour the caller sets, so <Logo>'s existing
// `text-accent` gives the system's theme flip for free — forest on cream,
// lime on the forest bands — and the hover state, the cream-on-forest
// alternate, and ink-for-print all fall out of the same one file. There is no
// per-colour artwork that could drift.
//
// Contract: fill the given height, take colour from `currentColor`.
//
// Note: this is raster. At the sizes used (38–56px against a 380px source) it
// is comfortably past retina, but the mark should still be vectorized
// eventually — for print, and so a favicon could be generated from it. It
// cannot serve as the favicon as-is: measured at 16px only 1.6% of the icon
// area carries near-opaque ink, because thin strokes do not survive the
// downscale. app/icon.svg holds the solid simplified cube for that.

const SRC = "/images/Logo.png";
const ASPECT = 1; // 380 x 380

export default function BrandMark({ className = "", style }) {
  return (
    <span
      aria-hidden="true"
      className={`block flex-none ${className}`}
      style={{
        aspectRatio: String(ASPECT),
        backgroundColor: "currentColor",
        WebkitMaskImage: `url(${SRC})`,
        maskImage: `url(${SRC})`,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        ...style,
      }}
    />
  );
}
