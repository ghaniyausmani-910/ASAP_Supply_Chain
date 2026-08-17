"use client";

// Global scoped part search (§3 Flow B). Type selector + ranked autocomplete
// (prefix > substring > secondary field, highlighted). Uses the shared
// <SearchResolver>: match → /search?q=, no-match → pre-filled quote.

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import Select from "@/components/ui/Select";
import useTypewriter from "@/components/ui/useTypewriter";
import { searchScopes } from "@/lib/data/nav";
import { searchParts } from "@/lib/data/parts";
import { searchSamples } from "@/lib/data/search-samples";
import { resolveSearch } from "@/lib/search-resolver";
import { recordSearch } from "@/lib/recent-searches";
import { useUI } from "@/lib/ui-context";

function highlight(text, q) {
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0 || !q) return text;
  return (
    <>
      {text.slice(0, i)}
      <mark className="bg-transparent font-medium text-accent">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export default function PartSearch({ variant = "bar", shortcutHint = false }) {
  const router = useRouter();
  const { openPalette } = useUI();
  const [scope, setScope] = useState("part");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [focused, setFocused] = useState(false);
  const boxRef = useRef(null);

  const matches = scope === "part" && q.trim() ? searchParts(q, 6) : [];
  const activeScope = searchScopes.find((s) => s.value === scope) ?? searchScopes[0];

  // Placeholder cycles through REAL entries of the selected type, typed out one
  // character at a time. It freezes on a whole example once the field is in use,
  // so the animation never competes with the caret.
  const samples = searchSamples[scope] ?? searchSamples.part;
  const typing = !focused && !q;
  const typed = useTypewriter(samples, typing);

  // The ⌘K hint has to name the right modifier, and the platform is only known
  // on the client — so it starts at ⌘ (matching the server HTML, no hydration
  // mismatch) and swaps to Ctrl after mount on non-Mac.
  const [modKey, setModKey] = useState("⌘");
  useEffect(() => {
    if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setModKey("Ctrl");
  }, []);

  // Both paths out of this bar feed the ⌘K palette's "Recent searches" column,
  // so the two search surfaces share one history instead of each keeping its own.
  const go = (query = q) => {
    const { href } = resolveSearch(query, scope);
    if (href) {
      recordSearch({ label: query.trim(), href, meta: activeScope.label, mono: scope !== "manufacturer" });
      router.push(href);
    }
    setOpen(false);
  };

  const openPart = (partNumber, manufacturer) => {
    const href = `/part/${encodeURIComponent(partNumber)}`;
    recordSearch({ label: partNumber, href, meta: manufacturer, mono: true });
    router.push(href);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, matches.length - 1)); setOpen(true); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)); }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && matches[active]) openPart(matches[active].partNumber, matches[active].manufacturer);
      else go();
    } else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div ref={boxRef} className="relative w-full" onBlur={(e) => { if (!boxRef.current?.contains(e.relatedTarget)) setOpen(false); }}>
      {/* .field-group: focus lives on the wrapper, so the bar's own stroke turns
          green and the inner controls null their rings (a ring on the input
          would draw inside the bar). See globals.css. */}
      <div className="field-group h-[44px] w-full items-stretch">
        <label className="sr-only" htmlFor="scope">Search scope</label>
        <div className="shrink-0 border-r border-border">
          <Select
            id="scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            buttonClassName="flex h-full items-center justify-between gap-2 bg-transparent px-3 py-2.5 text-body-sm text-ink"
            listClassName="left-0"
          >
            {searchScopes.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </Select>
        </div>
        <label className="sr-only" htmlFor="global-search">Search by {activeScope.label}</label>
        <input
          id="global-search"
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(-1); }}
          onKeyDown={onKeyDown}
          onFocus={() => { setFocused(true); if (q) setOpen(true); }}
          onBlur={() => setFocused(false)}
          placeholder={typing ? `${typed}▏` : typed}
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-body text-ink placeholder:text-muted focus:outline-none"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls="search-listbox"
        />
        {/* Shortcut affordance: the same ⌘K that opens the command palette
            (lib/ui-context), surfaced where people look for search. It sits
            inside the bar rather than beside it so the header doesn't gain a
            fourth boxed control next to cart / AOG / RFQ. Clicking it does what
            the keystroke does. Hidden while typing so it never crowds the
            caret, and off below lg where there's no hardware keyboard. */}
        {shortcutHint && !q && (
          <button
            type="button"
            onClick={openPalette}
            aria-label={`Open quick search (${modKey} K)`}
            className="mr-3 hidden shrink-0 items-center gap-1 text-micro text-muted transition-colors hover:text-ink lg:flex"
          >
            <span aria-hidden="true">{modKey}</span>
            <span aria-hidden="true">K</span>
          </button>
        )}
        <button onClick={() => go()} aria-label="Search" className="flex shrink-0 items-center justify-center bg-accent px-4 text-on-accent transition-colors hover:bg-accent-hover focus:bg-accent-hover">
          <Icon name="search" size={18} />
        </button>
      </div>

      {open && q.trim() && (
        <ul id="search-listbox" role="listbox" className="absolute left-0 right-0 top-full z-dropdown mt-1 max-h-80 overflow-auto border border-border-strong bg-surface-raised shadow-lg">
          {matches.map((m, i) => (
            <li key={m.partNumber} role="option" aria-selected={i === active}>
              <button
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => openPart(m.partNumber, m.manufacturer)}
                className={`flex w-full items-center justify-between gap-3 border-b border-border px-4 py-2.5 text-left ${i === active ? "bg-surface" : ""} hover:bg-surface`}
              >
                <span className="font-mono text-body-sm text-ink">{highlight(m.partNumber, q)}</span>
                <span className="truncate text-body-sm text-muted">{m.manufacturer}</span>
              </button>
            </li>
          ))}
          <li>
            <button
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go()}
              className="flex w-full items-center gap-2 px-4 py-3 text-left text-body-sm text-ink hover:bg-surface"
            >
              <Icon name="arrow" size={15} className="text-accent" />
              {matches.length ? "See all results" : `No catalog match — request a quote for “${q}”`}
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
