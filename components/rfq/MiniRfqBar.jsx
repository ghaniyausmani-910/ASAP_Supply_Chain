"use client";

// Lightweight capture (§3 Flow A — <MiniRfqBar>). Collects the minimum, fires
// rfq_start, and hands off PRE-FILLED to the canonical form via query params.
// It never submits a lead itself.
//
// noValidate on every layout: this bar validates nothing, it only hands off. A
// half-typed email must never block the hand-off with a native browser bubble —
// the canonical <RfqForm> owns email validation and reports it in our own
// design language.

import { useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import QtyStepper from "@/components/ui/QtyStepper";
import { track } from "@/lib/analytics";

export default function MiniRfqBar({ theme = "light", compactLabel = "Request Quote", layout = "bar" }) {
  const router = useRouter();
  const [v, setV] = useState({ partno: "", qty: 1, email: "" });
  const stacked = layout === "stack";
  const panel = layout === "panel";

  const setQty = (n) => setV((prev) => ({ ...prev, qty: Math.max(1, n) }));

  const submit = (e) => {
    e.preventDefault();
    track("rfq_start", { source: "hero" });
    const params = new URLSearchParams();
    if (v.partno) params.set("partno", v.partno);
    if (v.qty) params.set("qty", v.qty);
    if (v.email) params.set("email", v.email);
    router.push(`/instant-rfq?${params.toString()}`);
  };

  // PANEL — part number on its own labelled row, then quantity + email side by
  // side, then the CTA on its own row. Used in the hero card.
  if (panel) {
    return (
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div>
          <label htmlFor="mini-partno" className="mb-1.5 block text-body-sm font-medium text-muted">
            Part number
          </label>
          <input
            id="mini-partno"
            className="field w-full"
            placeholder="e.g. LM317T"
            value={v.partno}
            onChange={(e) => setV({ ...v, partno: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-[minmax(0,9rem)_1fr] gap-4">
          <div>
            <label className="mb-1.5 block text-body-sm font-medium text-muted">Quantity</label>
            {/* Field-height, not button-height — it lines up with the email
                .field beside it. */}
            <QtyStepper value={v.qty} onChange={setQty} size="field" full />
          </div>
          <div>
            <label htmlFor="mini-email" className="mb-1.5 block text-body-sm font-medium text-muted">
              Work email
            </label>
            <input
              id="mini-email"
              className="field w-full"
              type="email"
              placeholder="you@company.com"
              value={v.email}
              onChange={(e) => setV({ ...v, email: e.target.value })}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary w-full">
          {compactLabel}
          <Icon name="arrow" size={16} />
        </button>
      </form>
    );
  }

  // STACK — labelled fields on their own rows (sidebar / narrow contexts).
  if (stacked) {
    return (
      <form
        onSubmit={submit}
        noValidate
        data-theme={theme === "dark" ? "dark" : undefined}
        className="grid grid-cols-[auto_1fr] gap-3"
      >
        <label className="sr-only" htmlFor="mini-partno">Part number</label>
        <input
          id="mini-partno"
          className="field col-span-2"
          placeholder="Part number"
          value={v.partno}
          onChange={(e) => setV({ ...v, partno: e.target.value })}
        />
        <QtyStepper value={v.qty} onChange={setQty} size="field" />
        <label className="sr-only" htmlFor="mini-email">Email address</label>
        <input
          id="mini-email"
          className="field"
          type="email"
          placeholder="Work email"
          value={v.email}
          onChange={(e) => setV({ ...v, email: e.target.value })}
        />
        <button type="submit" className="btn btn-primary col-span-2 w-full">
          {compactLabel}
          <Icon name="arrow" size={16} />
        </button>
      </form>
    );
  }

  // BAR — one flush, hairline-bordered control. Segments share edges and are
  // split by internal dividers (never gaps), so no panel color shows between
  // fields. Mirrors the global <PartSearch> bar. Stacks below `sm`.
  return (
    <form
      onSubmit={submit}
      noValidate
      data-theme={theme === "dark" ? "dark" : undefined}
      className="field-group flex-col items-stretch sm:flex-row"
    >
      <label className="sr-only" htmlFor="mini-partno">Part number</label>
      <input
        id="mini-partno"
        className="min-h-[44px] min-w-0 flex-1 bg-transparent px-4 text-body text-ink placeholder:text-muted focus:outline-none"
        placeholder="Part number"
        value={v.partno}
        onChange={(e) => setV({ ...v, partno: e.target.value })}
      />
      {/* Bare — the bar itself owns the box; this segment only carries the
          divider it shares with its neighbours. */}
      <QtyStepper
        value={v.qty}
        onChange={setQty}
        bare
        className="border-t border-border px-1.5 sm:border-l sm:border-t-0"
      />
      <label className="sr-only" htmlFor="mini-email">Email address</label>
      <input
        id="mini-email"
        className="min-h-[44px] min-w-0 flex-1 border-t border-border bg-transparent px-4 text-body text-ink placeholder:text-muted focus:outline-none sm:border-l sm:border-t-0"
        type="email"
        placeholder="Work email"
        value={v.email}
        onChange={(e) => setV({ ...v, email: e.target.value })}
      />
      <button type="submit" className="btn btn-primary w-full shrink-0 sm:w-auto">
        {compactLabel}
        <Icon name="arrow" size={16} />
      </button>
    </form>
  );
}
