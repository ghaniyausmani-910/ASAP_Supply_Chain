"use client";

// ⌘K command palette (§3 Flow B — net-new). Focus-trapped modal on a two-column
// body: the wide LEFT column carries the query surface (recent searches →
// popular searches when there's no history → live typeahead once typing), and
// the narrow RIGHT column carries Quick Actions, which stay put the whole time.
// Both columns are reachable from the keyboard: ↑/↓ walk a column, ←/→ (and Tab)
// cross between them. Enter on a no-match reads "request a quote" — the
// no-dead-end resolver.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useUI } from "@/lib/ui-context";
import Icon from "@/components/ui/Icon";
import { searchParts, pagesIndex } from "@/lib/data/parts";
import { resolveSearch } from "@/lib/search-resolver";
import { readRecentSearches, recordSearch, clearRecentSearches, popularSearches } from "@/lib/recent-searches";

const QUICK_ACTIONS = [
  { label: "Submit an RFQ", sub: "Quoted in 15 minutes", href: "/instant-rfq", icon: "arrow" },
  { label: "Upload a BOM", sub: "CSV or Excel", href: "/instant-rfq#bom", icon: "upload" },
  { label: "Browse parts by FSC", sub: "Federal supply classes", href: "/nsn/fscs", icon: "filter" },
  { label: "Military aviation", sub: "Platform catalog", href: "/military-aviation", icon: "shield" },
  { label: "RFQ cart", sub: "Review your list", href: "/cart", icon: "cart" },
  { label: "Contact us", sub: "Talk to a sourcing rep", href: "/contact-us", icon: "phone" },
];

// Rows the zero state aims for: what fits the panel's fixed body height
// (400px ÷ ~54px per row, less two section labels) without scrolling. The
// typing state is free to overflow and scroll — the zero state shouldn't.
const ZERO_STATE_ROWS = 6;

function SectionLabel({ children, action }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 pb-2 pt-4">
      <p className="text-micro uppercase tracking-label text-muted">{children}</p>
      {action}
    </div>
  );
}

export default function CommandPalette() {
  const { paletteOpen, closePalette } = useUI();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [recents, setRecents] = useState([]);
  const [pos, setPos] = useState({ col: 0, row: 0 });
  const inputRef = useRef(null);
  const panelRef = useRef(null);

  const query = q.trim();
  const parts = useMemo(() => (query ? searchParts(q, 6) : []), [q, query]);
  const pages = useMemo(
    () => (query ? pagesIndex.filter((p) => p.label.toLowerCase().includes(query.toLowerCase())).slice(0, 4) : []),
    [q, query],
  );

  // LEFT column — one of three states, never more than one at a time.
  const left = useMemo(() => {
    if (query) {
      const list = [
        ...parts.map((p) => ({
          label: p.partNumber,
          sub: p.manufacturer,
          href: `/part/${encodeURIComponent(p.partNumber)}`,
          kind: "part",
          group: "Parts",
          mono: true,
        })),
        ...pages.map((p) => ({ ...p, kind: "page", group: "Pages" })),
      ];
      const { href } = resolveSearch(q, "part");
      list.push({
        label: parts.length ? `See all results for “${query}”` : `Request a quote for “${query}”`,
        href,
        kind: "resolver",
        group: parts.length ? "" : "No catalog match",
      });
      return list;
    }
    // Zero state: history first, then popular searches to fill out the column.
    // One or two recents shouldn't leave the panel's tall left side empty, and
    // the popular block is what a first-time visitor sees on its own.
    const seen = new Set(recents.map((e) => e.label.toLowerCase()));
    const filler = popularSearches.filter((e) => !seen.has(e.label.toLowerCase()));
    return [
      ...recents.map((e) => ({ ...e, group: "", kind: "recent" })),
      ...filler.slice(0, Math.max(0, ZERO_STATE_ROWS - recents.length)).map((e) => ({
        ...e,
        group: recents.length ? "Popular searches" : "",
        kind: "recent",
      })),
    ].map((e) => ({ ...e, sub: e.meta }));
  }, [q, query, parts, pages, recents]);

  const columns = useMemo(() => [left, QUICK_ACTIONS.map((a) => ({ ...a, kind: "action" }))], [left]);
  const activeItem = columns[pos.col]?.[pos.row];

  // Anything the visitor actually searched for is remembered; opening a Quick
  // Action or a Pages hit is navigation, not a search, so it isn't.
  const go = useCallback(
    (item) => {
      if (!item?.href) return;
      if (item.kind === "part") recordSearch({ label: item.label, href: item.href, meta: item.sub, mono: true });
      else if (item.kind === "resolver") recordSearch({ label: query, href: item.href, meta: parts.length ? "Search" : "Quote request" });
      else if (item.kind === "recent") recordSearch(item);
      router.push(item.href);
      closePalette();
    },
    [router, closePalette, query, parts.length],
  );

  // Selection resets to the top of the left column whenever the result set changes.
  useEffect(() => { setPos({ col: 0, row: 0 }); }, [q]);

  // Open: reset query, pull history, focus, lock scroll. Deliberately depends on
  // `paletteOpen` ALONE — adding `left`/`pos` here would wipe `q` on every keystroke.
  useEffect(() => {
    if (!paletteOpen) return;
    setQ("");
    setPos({ col: 0, row: 0 });
    setRecents(readRecentSearches());
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    document.body.style.overflow = "hidden";
    return () => { clearTimeout(t); document.body.style.overflow = ""; };
  }, [paletteOpen]);

  // Keyboard model: ↑/↓ within a column, ←/→ and Tab across columns (the row
  // index is carried over and clamped, so crossing never lands on nothing).
  useEffect(() => {
    if (!paletteOpen) return;
    const move = (dCol, dRow) =>
      setPos(({ col, row }) => {
        const nextCol = Math.min(Math.max(col + dCol, 0), columns.length - 1);
        const len = columns[nextCol].length;
        if (!len) return { col, row };
        return { col: nextCol, row: Math.min(Math.max(dCol ? row : row + dRow, 0), len - 1) };
      });

    const onKey = (e) => {
      switch (e.key) {
        case "Escape": closePalette(); break;
        case "ArrowDown": e.preventDefault(); move(0, 1); break;
        case "ArrowUp": e.preventDefault(); move(0, -1); break;
        case "ArrowRight": e.preventDefault(); move(1, 0); break;
        case "ArrowLeft": e.preventDefault(); move(-1, 0); break;
        case "Tab": e.preventDefault(); move(e.shiftKey ? -1 : 1, 0); break;
        case "Enter": e.preventDefault(); go(columns[pos.col]?.[pos.row]); break;
        default: break;
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [paletteOpen, columns, pos, go, closePalette]);

  // Keep the highlighted row in view when the keyboard walks past the fold.
  useEffect(() => {
    panelRef.current
      ?.querySelector('[data-palette-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [pos]);

  if (!paletteOpen) return null;

  const heading = query ? "Results" : recents.length ? "Recent searches" : "Popular searches";

  const Row = ({ item, col, row }) => {
    const selected = pos.col === col && pos.row === row;
    return (
      <button
        id={`palette-${col}-${row}`}
        role="option"
        aria-selected={selected}
        data-palette-active={selected}
        onMouseEnter={() => setPos({ col, row })}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => go(item)}
        className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-fast ${selected ? "bg-surface" : ""}`}
      >
        <Icon
          name={item.icon || (item.kind === "resolver" ? "arrow" : item.kind === "part" ? "search" : item.kind === "recent" ? "search" : "chevronRight")}
          size={15}
          className={item.kind === "resolver" ? "shrink-0 text-accent" : "shrink-0 text-muted"}
        />
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-body-sm text-ink ${item.mono ? "font-mono" : ""}`}>{item.label}</span>
          {item.sub && <span className="block truncate text-micro tracking-normal text-muted">{item.sub}</span>}
        </span>
        {selected && <Icon name="arrow" size={14} className="shrink-0 text-muted" />}
      </button>
    );
  };

  return (
    /* overflow-y-auto: below lg the two columns stack, so on a short phone the
       panel is taller than the viewport and the overlay has to carry the scroll
       — otherwise Quick Actions sits below the fold with no way to reach it. */
    <div
      className="fixed inset-0 z-modal flex items-start justify-center overflow-y-auto bg-forest-900/70 p-4 pt-[8vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onMouseDown={(e) => e.target === e.currentTarget && closePalette()}
    >
      <div ref={panelRef} className="flex w-full max-w-4xl flex-col border border-border-strong bg-surface-raised shadow-lg">
        {/* Search bar — full width across the top of the panel. .field-group gives
            the shared focus contract (the panel's own bottom rule turns green,
            no ring inside the box). */}
        <div className="field-group shrink-0 gap-3 border-x-0 border-t-0 border-b-border px-4 focus-within:shadow-none">
          <Icon name="search" size={18} className="text-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search parts, NSNs, manufacturers, or pages…"
            className="min-w-0 flex-1 bg-transparent py-4 text-body text-ink placeholder:text-muted focus:outline-none"
            aria-label="Search"
            autoComplete="off"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={activeItem ? `palette-${pos.col}-${pos.row}` : undefined}
          />
          <kbd className="hidden shrink-0 border border-border px-1.5 py-0.5 text-micro text-muted sm:block">ESC</kbd>
        </div>

        {/* Two-column body. Fixed height on desktop so the panel doesn't resize
            under the caret as results change; stacked and auto-height below lg. */}
        <div className="grid min-h-0 grid-cols-1 lg:h-[400px] lg:max-h-[58vh] lg:grid-cols-3">
          <div
            id="palette-results"
            role="listbox"
            aria-label={heading}
            className="min-h-0 overflow-y-auto border-b border-border pb-2 lg:col-span-2 lg:border-b-0 lg:border-r"
          >
            <SectionLabel
              action={
                !query && recents.length > 0 ? (
                  <button
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => { clearRecentSearches(); setRecents([]); }}
                    className="text-micro uppercase tracking-label text-muted transition-colors hover:text-ink"
                  >
                    Clear
                  </button>
                ) : null
              }
            >
              {heading}
            </SectionLabel>

            {left.map((item, i) => {
              // Group rules only exist in the typing state; a heading prints once,
              // when the group changes.
              const showGroup = item.group && left[i - 1]?.group !== item.group;
              return (
                <div key={`${item.kind}-${item.label}-${i}`}>
                  {showGroup && <p className="px-4 pb-1 pt-3 text-micro uppercase tracking-label text-muted">{item.group}</p>}
                  <Row item={item} col={0} row={i} />
                </div>
              );
            })}
          </div>

          <div role="listbox" aria-label="Quick actions" className="min-h-0 overflow-y-auto pb-2">
            <SectionLabel>Quick actions</SectionLabel>
            {columns[1].map((item, i) => (
              <Row key={item.href} item={item} col={1} row={i} />
            ))}
          </div>
        </div>

        {/* Keyboard legend — the two-column model isn't discoverable without it. */}
        <div className="hidden shrink-0 items-center gap-5 border-t border-border px-4 py-2.5 text-micro uppercase tracking-label text-muted sm:flex">
          <span className="flex items-center gap-1.5"><kbd className="border border-border px-1 py-0.5">↑↓</kbd> Navigate</span>
          <span className="flex items-center gap-1.5"><kbd className="border border-border px-1 py-0.5">←→</kbd> Switch column</span>
          <span className="flex items-center gap-1.5"><kbd className="border border-border px-1 py-0.5">↵</kbd> Open</span>
          <span className="ml-auto flex items-center gap-1.5"><kbd className="border border-border px-1 py-0.5">ESC</kbd> Close</span>
        </div>
      </div>
    </div>
  );
}
