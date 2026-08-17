"use client";

// Directory index (§5 <DirectoryIndex>): jump-nav (A–Z or 0–9) + alpha pills +
// in-page search + per-group link blocks. A no-match routes to a pre-filled
// quote (no dead end).

import { useMemo, useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";

export default function DirectoryIndex({ mode = "alpha", groups, searchPlaceholder = "Search…" }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const visibleGroups = useMemo(() => {
    if (!q) return groups;
    return groups
      .map((g) => ({ ...g, items: g.items.filter((it) => it.label.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [groups, q]);

  const totalMatches = visibleGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div>
      {/* Jump nav */}
      <div className="flex flex-wrap gap-1">
        {groups.map((g) => (
          <a
            key={g.key}
            href={`#group-${g.key}`}
            className="flex h-[36px] w-[36px] items-center justify-center border border-border text-body-sm font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-bg"
          >
            {g.key}
          </a>
        ))}
      </div>

      {/* In-page search */}
      <div className="field-group mt-4 gap-2 px-3 py-2.5">
        <Icon name="search" size={16} className="text-muted" />
        <label className="sr-only" htmlFor="dir-search">{searchPlaceholder}</label>
        <input
          id="dir-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none"
        />
      </div>

      {q && (
        <p className="mt-3 text-body-sm text-muted">
          {totalMatches} match{totalMatches === 1 ? "" : "es"}
          {totalMatches === 0 && (
            <>
              {" "}— <Link href={`/rfq/search?partno=${encodeURIComponent(query)}`} className="text-accent underline">request a quote for “{query}” →</Link>
            </>
          )}
        </p>
      )}

      {/* Groups */}
      <div className="mt-6 grid gap-8">
        {visibleGroups.map((g) => (
          <section key={g.key} id={`group-${g.key}`} aria-labelledby={`h-${g.key}`} className="scroll-mt-40">
            <div className="flex items-baseline justify-between border-b border-border-strong pb-2">
              <h2 id={`h-${g.key}`} className="text-h3 font-medium text-ink">
                {mode === "numeric" ? g.label : g.key}
              </h2>
              <span className="text-body-sm text-muted">{g.items.length}</span>
            </div>
            <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((it) => (
                <li key={it.href + it.label}>
                  <Link href={it.href} className={`block border-b border-border py-2 text-body-sm text-muted hover:text-accent ${mode === "numeric" ? "font-mono" : ""}`}>
                    {it.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
