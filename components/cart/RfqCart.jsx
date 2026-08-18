"use client";

// RFQ cart / quote builder (§3 Flow D) — an RFQ cart, NOT a checkout (no prices,
// no totals). Add-by-part-number draft row self-commits on blur; duplicates fold
// into the existing line and flash it. Sticky contact form POSTs all lines as
// one RFQ (method=cart). localStorage-persisted via the cart context.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import Icon from "@/components/ui/Icon";
import { Field, Input, Select } from "@/components/ui/Field";
import QtyStepper from "@/components/ui/QtyStepper";
import RfqSuccessPanel from "@/components/rfq/RfqSuccessPanel";
import BomImport from "@/components/cart/BomImport";
import { manufacturerRoster, manufacturersForPart, searchParts } from "@/lib/data/parts";
import { track } from "@/lib/analytics";

// The draft row's three controls have to read as one line, so they share an
// explicit 44px box (the touch-target floor, and QtyStepper's `md` size) rather
// than a min-height: left to .field's own padding and line-height they land on
// three different figures — 46.8px for the text input, 48.5px for the select.
const DRAFT_FIELD = "field !min-h-0 !h-[44px] !py-0";
const SELECT_CLASS = `${DRAFT_FIELD} flex w-full items-center justify-between gap-2 text-left text-body-sm`;

// Manufacturer chooser for one line — options are whoever can supply the part.
// An empty line offers the full roster so the control is there from the start;
// a part number narrows it to that part's own sources. A part number with no
// source on file gets no control at all, just a line of text: an empty dropdown
// is a dead end, and the line still submits (an unrecognized number is a
// sourcing request, not an error). The menu is portalled because the line table
// scrolls, which would otherwise clip it.
function ManufacturerSelect({ id, partNumber, value, onChange, label }) {
  const blank = !String(partNumber || "").trim();
  const options = useMemo(() => {
    const list = blank ? manufacturerRoster : manufacturersForPart(partNumber);
    // Keep whatever the line already carries (a part-page add, or an older
    // cart) selectable even if it isn't in today's source list.
    return value && !list.includes(value) ? [value, ...list] : list;
  }, [blank, partNumber, value]);

  if (!options.length) {
    return <p className="py-2 text-body-sm text-muted">No manufacturer found</p>;
  }

  return (
    <Select
      id={id}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Select manufacturer"
      buttonClassName={SELECT_CLASS}
      menuPortal
      aria-label={label}
    >
      {options.map((m) => <option key={m} value={m}>{m}</option>)}
    </Select>
  );
}

function DraftRow() {
  const { addItem } = useCart();
  const [pn, setPn] = useState("");
  const [mfr, setMfr] = useState("");
  const [qty, setQty] = useState("");

  // The source list belongs to the part number, so a new number re-seeds the
  // choice with that part's primary manufacturer (blank when we carry none).
  useEffect(() => {
    setMfr(manufacturersForPart(pn)[0] || "");
  }, [pn]);

  const commit = () => {
    if (!pn.trim()) return;
    const match = searchParts(pn, 1)[0];
    addItem({ partNumber: pn.trim(), manufacturer: mfr || "", description: match?.description || "", qty: Number(qty) || 1 });
    setPn("");
    setMfr("");
    setQty("");
  };
  // Commit when focus leaves the ROW, not an individual field. Blur bubbles, so
  // one handler here covers the part-number box and the stepper's ± buttons
  // alike — tabbing to quantity or clicking + no longer files the line early.
  const commitOnLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) commit();
  };
  return (
    <tr onBlur={commitOnLeave} className="border-b border-border-strong bg-surface/50">
      <td className="px-4 py-2">
        <input value={pn} onChange={(e) => setPn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), commit())} placeholder="Add line by part number…" className={`${DRAFT_FIELD} font-mono`} aria-label="Add part number" />
      </td>
      <td className="px-4 py-2 align-top">
        <ManufacturerSelect
          id="draft-mfr"
          partNumber={pn}
          value={mfr}
          onChange={setMfr}
          label="Manufacturer for the new line"
        />
      </td>
      <td className="px-4 py-2">
        <QtyStepper value={qty} onChange={setQty} allowEmpty placeholder="Qty" size="md" />
      </td>
      <td className="px-4 py-2" />
    </tr>
  );
}

// Bulk removals for the line table: one control per imported file, plus a clear
// -all. A 60-line BOM is otherwise 60 clicks to undo. Unlike the import panel's
// undo these read off the lines themselves, so they're still here after a
// reload, and they only appear once there's something to clear.
function BulkActions() {
  const { items, removeSource, clear } = useCart();
  const [confirming, setConfirming] = useState(false);

  const sources = useMemo(() => {
    const counts = new Map();
    items.forEach((i) => { if (i.source) counts.set(i.source, (counts.get(i.source) || 0) + 1); });
    return [...counts].map(([name, count]) => ({ name, count }));
  }, [items]);

  if (!items.length) return null;
  const chip = "inline-flex items-center gap-1.5 border border-border px-2.5 py-1.5 text-body-sm text-muted transition-colors hover:border-accent hover:text-accent";

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="text-body-sm text-muted">{items.length} line{items.length === 1 ? "" : "s"} in this RFQ</p>
      <div className="flex flex-wrap items-center gap-2">
        {sources.map((s) => (
          <button
            key={s.name}
            type="button"
            onClick={() => removeSource(s.name)}
            aria-label={`Remove all ${s.count} line${s.count === 1 ? "" : "s"} from ${s.name}`}
            className={chip}
          >
            <Icon name="close" size={13} />
            Remove <span className="font-mono">{s.name}</span> ({s.count})
          </button>
        ))}
        {confirming ? (
          <span className="inline-flex items-center gap-2 text-body-sm text-muted">
            Clear all {items.length}?
            <button type="button" onClick={() => { clear(); setConfirming(false); }} className={chip}>Yes, clear</button>
            <button type="button" onClick={() => setConfirming(false)} className="underline underline-offset-2 hover:no-underline">Keep</button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className={chip}>
            <Icon name="close" size={13} /> Clear all
          </button>
        )}
      </div>
    </div>
  );
}

export default function RfqCart() {
  const { items, hydrated, flashKey, updateItem, removeItem, clear } = useCart();
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "", aog: false, consent: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const err = {};
    if (!items.length) err.items = "Add at least one part to your cart.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) err.email = "A valid email is required.";
    if (!form.consent) err.consent = "Please accept the terms.";
    setErrors(err);
    if (Object.keys(err).length) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, method: "cart", lines: items }),
      });
      const data = await res.json();
      track("generate_lead", { method: "cart", lines: items.length, reference: data.reference });
      setResult({ reference: data.reference });
      clear();
    } catch {
      setErrors({ submit: "Something went wrong. Please try again or call us." });
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="container-max pb-12 pt-7 sm:pt-8">
        <div className="mx-auto max-w-2xl">
          <RfqSuccessPanel reference={result.reference} method="cart" />
        </div>
      </div>
    );
  }

  return (
    <div className="container-max pb-10 pt-7 sm:pb-12 sm:pt-8">
      <header className="mb-8">
        <p className="eyebrow">Quote builder</p>
        <h1 className="mt-2 text-h1 font-medium text-ink">Your RFQ cart</h1>
        <p className="mt-3 max-w-measure text-body text-muted">
          Build a multi-part quote with no prices and no checkout. Add lines below or import a BOM, then submit them all as one request. We&apos;ll quote every line within 15 minutes.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
        {/* Line table */}
        <div className="min-w-0">
          <BomImport />
          {hydrated && <BulkActions />}
          <div className="overflow-x-auto border border-border">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-strong bg-surface">
                  <th scope="col" className="px-4 py-3 text-label font-medium uppercase tracking-label text-muted">Part No.</th>
                  <th scope="col" className="px-4 py-3 text-label font-medium uppercase tracking-label text-muted">Manufacturer / Description</th>
                  <th scope="col" className="px-4 py-3 text-label font-medium uppercase tracking-label text-muted">Qty</th>
                  <th scope="col" className="px-4 py-3 text-right text-label font-medium uppercase tracking-label text-muted">Remove</th>
                </tr>
              </thead>
              <tbody>
                <DraftRow />
                {hydrated && items.map((it) => (
                  <tr key={it.partNumber} className={`border-b border-border transition-colors ${flashKey === it.partNumber.toLowerCase() ? "bg-lime-300/30" : ""}`}>
                    <td className="px-4 py-3 align-top">
                      <Link href={`/part/${encodeURIComponent(it.partNumber)}`} className="inline-block py-2 font-mono text-body-sm font-medium text-ink hover:text-accent">{it.partNumber}</Link>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <ManufacturerSelect
                        id={`mfr-${it.partNumber.replace(/[^a-zA-Z0-9]/g, "-")}`}
                        partNumber={it.partNumber}
                        value={it.manufacturer}
                        onChange={(m) => updateItem(it.partNumber, { manufacturer: m })}
                        label={`Manufacturer for ${it.partNumber}`}
                      />
                      {it.description && <p className="mt-1.5 text-body-sm text-muted">{it.description}</p>}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <QtyStepper
                        value={it.qty}
                        onChange={(n) => updateItem(it.partNumber, { qty: n })}
                        size="md"
                        label={`Quantity for ${it.partNumber}`}
                        decrementLabel={`Decrease quantity of ${it.partNumber}`}
                        incrementLabel={`Increase quantity of ${it.partNumber}`}
                      />
                    </td>
                    <td className="px-4 py-3 text-right align-top">
                      <button onClick={() => removeItem(it.partNumber)} aria-label={`Remove ${it.partNumber}`} className="inline-flex h-[36px] w-[36px] items-center justify-center border border-border text-muted hover:border-accent hover:text-accent">
                        <Icon name="close" size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
                {hydrated && items.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-10 text-center text-body text-muted">Your cart is empty. Add a part number above, or <Link href="/military-aviation" className="text-accent underline">browse the catalog</Link>.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {errors.items && <p className="mt-2 flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} /> {errors.items}</p>}
        </div>

        {/* Sticky contact form */}
        <aside className="lg:sticky lg:top-[168px] lg:self-start">
          <form onSubmit={submit} noValidate className="border border-border-strong">
            <div className="border-b border-border bg-surface px-5 py-4">
              <p className="eyebrow">Submit</p>
              <p className="mt-1 text-subhead font-medium text-ink">{hydrated ? items.length : 0} line{items.length === 1 ? "" : "s"} → one RFQ</p>
            </div>
            <div className="grid gap-4 p-5">
              <Field label="Full Name" htmlFor="cart-name"><Input id="cart-name" value={form.name} onChange={set("name")} autoComplete="name" /></Field>
              <Field label="Work Email" htmlFor="cart-email" required error={errors.email}><Input id="cart-email" type="email" value={form.email} onChange={set("email")} error={errors.email} /></Field>
              <Field label="Company" htmlFor="cart-company"><Input id="cart-company" value={form.company} onChange={set("company")} autoComplete="organization" /></Field>
              <Field label="Phone" htmlFor="cart-phone"><Input id="cart-phone" type="tel" value={form.phone} onChange={set("phone")} /></Field>
              <label className="flex items-center gap-2 text-body-sm text-muted">
                <input type="checkbox" checked={form.aog} onChange={set("aog")} className="checkbox" /> This is an AOG requirement
              </label>
              <label className="flex items-start gap-2 text-body-sm text-muted">
                <input type="checkbox" checked={form.consent} onChange={set("consent")} className="checkbox mt-0.5" />
                I agree to the terms and privacy policy.
              </label>
              {errors.consent && <p className="flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} /> {errors.consent}</p>}
              {errors.submit && <p className="flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} /> {errors.submit}</p>}
              <button type="submit" disabled={submitting} className="btn btn-primary w-full">{submitting ? "Submitting…" : "Submit RFQ"} {!submitting && <Icon name="arrow" size={16} />}</button>
              <p className="flex items-center gap-2 text-body-sm text-muted"><Icon name="shield" size={15} className="text-accent" /> Quotes back within 15 minutes.</p>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
