import Reveal from "@/components/ui/Reveal";
import VideoFacade from "@/components/sections/VideoFacade";

// Full-bleed photographic band (DESIGN.md §5.4 "full-bleed hero" archetype,
// reused mid-page). A single decisive photograph running edge to edge, with a
// forest scrim carrying an overlaid caption — the rhythm break that keeps a
// long content page from reading as an unbroken column of type.
//
// The scrim is a real legibility floor, not decoration: it only covers the
// bottom third and the caption sits on ~14:1 cream-on-forest inside it.
//
// The photo is genuine facility documentation, not stock aviation romance
// (PRODUCT.md anti-references) — which is why the caption states where and what
// it is rather than gesturing at a mood.

export default function PhotoBand({
  src,
  srcSmall,
  alt,
  width,
  height,
  caption,
  captionMeta,
  // Above-the-fold bands pass priority so the LCP image isn't lazy-loaded.
  priority = false,
  // 21/9 is the default cinematic strip; `aspect` overrides for taller crops.
  aspect = "aspect-[16/9] sm:aspect-[21/9]",
  // Cropping a 3:2 photograph to 21:9 throws away a lot of height, so the band
  // needs to be told where the subject actually is. Defaults to centre.
  objectPosition,
  // Optional { id, label, start } — turns the band into an ambient video that
  // rests on its own first frame and plays silently while the pointer is on it,
  // with no player chrome. The photograph becomes the frame underneath: what
  // paints first, and what stays if the film cannot start.
  // See components/sections/VideoFacade.jsx.
  // A band that carries video should also pass aspect="aspect-[16/9]": YouTube
  // frames are 16:9, and the default 21:9 strip would letterbox the player.
  video,
}) {
  return (
    <Reveal variant="fade" as="section" className="relative bg-[var(--forest-900)]">
      <figure className={`relative w-full overflow-hidden ${aspect}`}>
        <img
          src={src}
          srcSet={srcSmall ? `${srcSmall} 900w, ${src} 1600w` : undefined}
          sizes="100vw"
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          style={objectPosition ? { objectPosition } : undefined}
          className="h-full w-full object-cover"
        />

        {/* Deliberately BEFORE the <figcaption>, not after it: a <figure> is only
            allowed flow content followed by one figcaption (or the reverse), so
            appending anything after the caption stops it being the figure's
            caption. Stacking is done with z-index instead — a z-10 element paints
            above a later positioned sibling at z-index:auto, so the video layer
            still sits over both the scrim and the caption, and hit-testing
            follows that same paint order. */}
        {video ? <VideoFacade {...video} /> : null}

        {caption ? (
          <>
            {/* Bottom scrim only — the photograph stays the subject. It runs
                deeper and denser on narrow screens, where the caption wraps to
                three or four lines and can otherwise land on a bright part of
                the frame with nothing behind it.
                The narrow-screen stop sits at 60%, not the 50% default: with the
                caption on two lines its TOP line rides about 70% of the way up
                the scrim, and on the old curve that height had already faded to
                ~0.29 alpha. Measured against the facility frame's white wall
                (rgb 216,212,214) that put 17px cream at 2.42:1 — under the 4.5:1
                floor for text this size, which is not large text by WCAG at
                weight 500. Holding 0.8 alpha until 60% brings the same line to
                ~5.6:1. The wide-screen curve is unchanged (it already measured
                6.7:1 there) and is pinned to 50% so this doesn't move it. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[88%] bg-gradient-to-t from-[rgba(7,44,44,0.95)] via-[rgba(7,44,44,0.8)] via-60% to-transparent sm:h-[55%] sm:from-[rgba(7,44,44,0.88)] sm:via-[rgba(7,44,44,0.42)] sm:via-50%"
            />
            {/* Colours come from the fixed palette scale rather than the
                semantic theme tokens: data-theme="dark" would also paint a
                solid forest background over the photograph it is captioning.
                Cream on the scrimmed image clears AA comfortably.
                NB: use the named `text-cream-100` utility, not
                `text-[var(--cream-100)]` — Tailwind can't tell whether an
                arbitrary `text-[…]` is a colour or a font-size, and silently
                drops the colour. */}
            <figcaption className="container-max absolute inset-x-0 bottom-0 pb-6 sm:pb-8">
              <p className="max-w-measure text-balance text-subhead font-medium text-cream-100 sm:text-h3">
                {caption}
              </p>
              {captionMeta ? (
                <p className="mt-1.5 font-mono text-body-sm text-sage-300">{captionMeta}</p>
              ) : null}
            </figcaption>
          </>
        ) : null}
      </figure>
    </Reveal>
  );
}
