"use client";

// The signature editorial data-viz motif (DESIGN.md §6): rows of thin bars,
// one in the accent, thin dotted connectors. The highlighted bar uses
// bg-accent/text-accent, so it is forest on cream bands and lime on forest
// bands (never lime-on-cream). Bars grow on scroll-into-view with an ease-out
// curve; reduced-motion shows them at full length. Each bar carries a text
// value (color is never the only signal, §8.2).

import { useEffect, useRef, useState } from "react";

export default function DataBars({ rows, className = "" }) {
  const ref = useRef(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setPlay(true); return; }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (setPlay(true), io.disconnect())),
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const max = Math.max(...rows.map((r) => r.value));

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <div className="grid gap-3">
        {rows.map((r, i) => {
          const pct = Math.max(6, Math.round((r.value / max) * 100));
          return (
            <div key={r.label} className="grid grid-cols-[1fr_auto] items-center gap-3">
              <div className="min-w-0">
                <div className="flex items-center justify-between">
                  <span className="truncate text-body-sm text-ink">{r.label}</span>
                  <span className={`ml-2 shrink-0 font-mono text-body-sm ${r.highlight ? "text-accent" : "text-muted"}`}>{r.display}</span>
                </div>
                <div className="mt-1.5 h-2 w-full bg-border">
                  <div
                    className={`h-full origin-left ${r.highlight ? "bg-accent" : "bg-pine-600"}`}
                    style={{
                      width: play ? `${pct}%` : "3%",
                      transition: `width var(--dur-slow) var(--ease-out)`,
                      transitionDelay: `${i * 90}ms`,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
