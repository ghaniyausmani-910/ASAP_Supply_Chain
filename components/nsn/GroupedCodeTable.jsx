"use client";

// Grouped taxonomy table (§6 FSC — the best-structured browse). FSG headers →
// FSC rows (code + description + part count). Filterable; each code links to a
// per-class listing.
import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { fscGroups, fscHref } from "@/lib/data/taxonomy";

export default function GroupedCodeTable() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const groups = useMemo(() => {
    if (!query) return fscGroups;
    return fscGroups
      .map((g) => ({
        ...g,
        classes: g.classes.filter(
          (c) => c.code.includes(query) || c.description.toLowerCase().includes(query),
        ),
      }))
      .filter((g) => g.classes.length > 0);
  }, [query]);

  return (
    <div>
      <div className="field-group gap-2 px-3 py-2.5">
        <Icon name="search" size={16} className="text-muted" />
        <label className="sr-only" htmlFor="fsc-filter">Filter FSG / FSC</label>
        <input id="fsc-filter" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by code or description…" className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none" />
      </div>

      <div className="mt-6 grid gap-8">
        {groups.map((g) => (
          <section key={g.fsg}>
            <h2 className="bg-ink px-4 py-2.5 text-subhead font-medium text-bg">{g.fsg}</h2>
            <div className="overflow-x-auto border border-t-0 border-border">
              <table className="w-full min-w-[560px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border-strong bg-surface">
                    <th scope="col" className="px-4 py-2.5 text-label font-medium uppercase tracking-label text-muted">FSC</th>
                    <th scope="col" className="px-4 py-2.5 text-label font-medium uppercase tracking-label text-muted">Description</th>
                    <th scope="col" className="px-4 py-2.5 text-right text-label font-medium uppercase tracking-label text-muted">Parts</th>
                  </tr>
                </thead>
                <tbody>
                  {g.classes.map((c) => (
                    <tr key={c.code} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface/60">
                      <td className="px-4 py-3">
                        <Link href={fscHref(c.code, c.description)} className="font-mono text-body-sm font-medium text-ink hover:text-accent">{c.code}</Link>
                      </td>
                      <td className="px-4 py-3">
                        <Link href={fscHref(c.code, c.description)} className="text-body-sm text-muted hover:text-accent">{c.description}</Link>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-body-sm text-ink">{c.count.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
        {groups.length === 0 && (
          <p className="py-8 text-center text-body text-muted">No classes match “{q}”.</p>
        )}
      </div>
    </div>
  );
}
