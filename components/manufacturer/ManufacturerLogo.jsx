// Shared logo mark for a manufacturer record — used by the homepage marquee
// card and by the identity band on /manufacturer/[slug], so the careful
// per-logo cropping lives in exactly one place.
//
// `box` is the visible crop; the <img> is scaled to the full export canvas
// (cW×cH) and offset (mL/mT) so only the artwork shows and every mark reads at
// the same optical size, flush-left. See MFR_LOGO_BOX in lib/data/manufacturers.js.
//
// The logo is decorative: the manufacturer's name is always rendered as real
// text beside it, so alt="" avoids a doubled screen-reader announcement.
export default function ManufacturerLogo({ m, className = "" }) {
  if (!m.logo) return null;

  if (m.logoBox) {
    return (
      <span
        className={`relative block overflow-hidden ${className}`}
        style={{ width: `${m.logoBox.w}px`, height: `${m.logoBox.h}px` }}
      >
        <img
          src={m.logo}
          alt=""
          loading="lazy"
          decoding="async"
          style={{
            position: "absolute",
            left: `${m.logoBox.mL}px`,
            top: `${m.logoBox.mT}px`,
            width: `${m.logoBox.cW}px`,
            height: `${m.logoBox.cH}px`,
            maxWidth: "none",
          }}
        />
      </span>
    );
  }

  return (
    <img
      src={m.logo}
      alt=""
      width={m.w}
      height={m.h}
      loading="lazy"
      decoding="async"
      className={`h-auto max-h-full w-auto max-w-full object-contain object-left ${className}`}
    />
  );
}
