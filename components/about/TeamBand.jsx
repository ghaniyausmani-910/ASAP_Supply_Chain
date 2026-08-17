import Reveal from "@/components/ui/Reveal";

// "The people behind the quote" band.
//
// Asymmetric on purpose (DESIGN.md §5.1): one tall portrait frame anchors the
// left, and the heading plus two landscape frames fill the right — so this
// reads as an art-directed composition rather than a three-up photo strip.
//
// The photographs are genuine ASAP facility documentation and the alt text
// describes what is happening, not who is in frame: nobody here is named or
// captioned as an individual, which keeps the section accurate without
// attaching claims to identifiable people.

function Frame({ src, srcSmall, alt, width, height, className = "" }) {
  return (
    <figure className={`overflow-hidden bg-surface ${className}`}>
      <img
        src={src}
        srcSet={srcSmall ? `${srcSmall} 900w, ${src} 1600w` : undefined}
        sizes="(min-width: 1024px) 40vw, 100vw"
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    </figure>
  );
}

export default function TeamBand({ heading, lede, portrait, landscapes, functions }) {
  return (
    <div className="grid gap-x-[var(--gutter)] gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      {/* LEFT — the tall frame. Aspect is fixed so the column reserves its space
          before the image decodes (no layout shift). */}
      <Reveal variant="fade">
        <Frame {...portrait} className="aspect-[4/5] w-full lg:h-full lg:aspect-auto lg:min-h-[32rem]" />
      </Reveal>

      {/* RIGHT — copy, then a two-up of landscape frames. */}
      <div className="flex flex-col justify-between gap-10">
        <div>
          <Reveal variant="up">
            <h2 className="max-w-[20ch] text-balance text-h2 font-medium text-ink">{heading}</h2>
          </Reveal>
          <Reveal variant="up" delay={80}>
            <p className="mt-5 max-w-measure text-pretty text-body-lg text-muted">{lede}</p>
          </Reveal>

          {functions?.length ? (
            <Reveal variant="up" delay={160}>
              <dl className="mt-9 grid gap-px border-t border-border bg-border sm:grid-cols-2">
                {functions.map((f) => (
                  <div key={f.label} className="bg-bg pr-5 pt-5">
                    <dt className="text-subhead font-medium text-ink">{f.label}</dt>
                    <dd className="mt-1.5 text-body-sm text-muted">{f.body}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ) : null}
        </div>

        <Reveal variant="fade" delay={120} className="grid gap-px bg-border sm:grid-cols-2">
          {landscapes.map((img) => (
            <Frame key={img.src} {...img} className="aspect-[3/2]" />
          ))}
        </Reveal>
      </div>
    </div>
  );
}
