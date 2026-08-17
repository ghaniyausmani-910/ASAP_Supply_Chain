import Reveal from "@/components/ui/Reveal";
import Icon from "@/components/ui/Icon";
import { introCopy } from "@/lib/data/home";

// Positioning copy (§6.5) — asymmetric label column + content column (DESIGN §5.2).
const SEALS = ["AS9120B", "ISO 9001:2015", "FAA AC 00-56B"];

export default function IntroCopy() {
  return (
    <section className="bg-bg py-section" aria-labelledby="intro-copy">
      <div className="container-max grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <Reveal>
          <h2 id="intro-copy" className="text-h1 font-medium text-ink">{introCopy.heading}</h2>
          <div className="mt-6 grid gap-px border border-border bg-border">
            {SEALS.map((s) => (
              <div key={s} className="flex items-center gap-3 bg-bg px-4 py-3">
                <Icon name="shield" size={18} className="text-accent" />
                <span className="text-body-sm font-medium text-ink">{s}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={120}>
          <div className="grid gap-5">
            {introCopy.paragraphs.map((p) => (
              <p key={p.slice(0, 24)} className="text-body-lg text-ink-soft">{p}</p>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
