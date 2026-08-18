"use client";

// Configurable catalog table (§3 Flow C / §5). Real <table> with <th scope>,
// per-row dual CTA (RFQ + Add-to-cart), filter-within-results, client-side
// pagination. `columns` is a schema so each catalog shows only the columns it has.

import { useMemo, useState } from "react";
import Icon from "@/components/ui/Icon";
import RfqButton from "@/components/rfq/RfqButton";
import AddToCartButton from "@/components/rfq/AddToCartButton";

const PER_PAGE = 12;

function rowToPart(row, rowType) {
  if (rowType === "model") {
    return { partNumber: row.model, manufacturer: row.category, description: `${row.type}, ${row.model}` };
  }
  return { partNumber: row.partNumber, manufacturer: row.manufacturer || "", description: row.description || "" };
}

export default function CatalogTable({ columns, rows, rowType, totalPages }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => columns.some((c) => String(r[c.key] ?? "").toLowerCase().includes(q)));
  }, [rows, columns, query]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const pageRows = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <div>
      {/* Filter within results */}
      <div className="field-group flex-col items-stretch gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2 border-b border-border pb-2 sm:border-b-0 sm:pb-0">
          <Icon name="filter" size={16} className="text-muted" />
          <label className="sr-only" htmlFor="catalog-filter">Filter results</label>
          <input
            id="catalog-filter"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Filter within results…"
            className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none"
          />
        </div>
        <p className="text-body-sm text-muted">
          {filtered.length.toLocaleString()} match{filtered.length === 1 ? "" : "es"}
          {totalPages ? ` · ${totalPages.toLocaleString()} pages in full catalog` : ""}
        </p>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto border border-border">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border-strong bg-surface">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={`px-4 py-3 text-label font-medium uppercase tracking-label text-muted ${c.align === "center" ? "text-center" : ""}`}>
                  {c.label}
                </th>
              ))}
              <th scope="col" className="px-4 py-3 text-right text-label font-medium uppercase tracking-label text-muted">
                Action
              </th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => {
              const part = rowToPart(row, rowType);
              return (
                <tr key={`${part.partNumber}-${i}`} className="border-b border-border transition-colors last:border-b-0 hover:bg-surface/60">
                  {columns.map((c) => (
                    <td key={c.key} className={`px-4 py-3 align-middle ${c.align === "center" ? "text-center" : ""}`}>
                      {c.primary && rowType !== "model" ? (
                        <a href={`/part/${encodeURIComponent(row[c.key])}`} className={`${c.mono ? "font-mono" : ""} text-body-sm font-medium text-ink hover:text-accent`}>
                          {row[c.key]}
                        </a>
                      ) : c.key === "qty" ? (
                        <span className="inline-flex items-center gap-1.5 text-body-sm text-muted">
                          <span aria-hidden className="h-1.5 w-1.5 bg-accent" /> {row[c.key]}
                        </span>
                      ) : (
                        <span className={`${c.mono ? "font-mono" : ""} text-body-sm ${c.primary ? "font-medium text-ink" : "text-muted"}`}>
                          {row[c.key] || "N/A"}
                        </span>
                      )}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <AddToCartButton part={part} />
                      <RfqButton part={part} />
                    </div>
                  </td>
                </tr>
              );
            })}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + 1} className="px-4 py-10 text-center text-body text-muted">
                  No rows match “{query}”. <a href={`/rfq/search?partno=${encodeURIComponent(query)}`} className="text-accent underline">Request a quote instead →</a>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pageCount > 1 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={current === 1} className="btn btn-ghost btn-sm">
            <Icon name="arrow" size={14} className="rotate-180" /> Prev
          </button>
          <span className="text-body-sm text-muted">Page {current} of {pageCount}</span>
          <button onClick={() => setPage((p) => Math.min(pageCount, p + 1))} disabled={current === pageCount} className="btn btn-ghost btn-sm">
            Next <Icon name="arrow" size={14} />
          </button>
        </nav>
      )}
    </div>
  );
}
