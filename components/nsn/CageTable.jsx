"use client";

// CAGE reference table (§6) — CAGE → manufacturer, two-up, filterable + paged.
// Reinforces the search-first mandate: a lookup, not 544 pages of pagination.
import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { cageCodes } from "@/lib/data/taxonomy";
import { manufacturerHref } from "@/lib/data/manufacturers";

const PER_PAGE = 12;

export default function CageTable() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const query = q.trim().toLowerCase();

  const filtered = useMemo(
    () => (query ? cageCodes.filter((c) => c.cage.toLowerCase().includes(query) || c.manufacturer.toLowerCase().includes(query)) : cageCodes),
    [query],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const rows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const half = Math.ceil(rows.length / 2);
  const cols = [rows.slice(0, half), rows.slice(half)];

  return (
    <div>
      <div className="field-group gap-2 px-3 py-2.5">
        <Icon name="search" size={16} className="text-muted" />
        <label className="sr-only" htmlFor="cage-filter">Filter CAGE codes</label>
        <input id="cage-filter" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Filter by CAGE code or manufacturer…" className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none" />
      </div>

      <div className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2">
        {cols.map((col, ci) => (
          <table key={ci} className="w-full border-collapse bg-bg text-left">
            <thead>
              <tr className="border-b border-border-strong bg-surface">
                <th scope="col" className="px-4 py-2.5 text-label font-medium uppercase tracking-label text-muted">CAGE</th>
                <th scope="col" className="px-4 py-2.5 text-label font-medium uppercase tracking-label text-muted">Manufacturer</th>
              </tr>
            </thead>
            <tbody>
              {col.map((c) => (
                <tr key={c.cage} className="border-b border-border last:border-b-0 hover:bg-surface/60">
                  {/* Two destinations, one per column: the code opens a
                      CAGE-scoped quote, the name opens that manufacturer's
                      parts page (a name means the same thing site-wide). */}
                  <td className="px-4 py-3">
                    <Link href={`/rfq/search?type=CAGE Code&partno=${encodeURIComponent(c.cage)}`} className="font-mono text-body-sm font-medium text-ink hover:text-accent">{c.cage}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={manufacturerHref(c.manufacturer)} className="text-body-sm text-muted hover:text-accent">{c.manufacturer}</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>

      {pageCount > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={current === 1} className="btn btn-ghost btn-sm"><Icon name="arrow" size={14} className="rotate-180" /> Prev</button>
          <span className="text-body-sm text-muted">Page {current} of {pageCount} · 544 in full catalog</span>
          <button onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={current === pageCount} className="btn btn-ghost btn-sm">Next <Icon name="arrow" size={14} /></button>
        </nav>
      )}
    </div>
  );
}
