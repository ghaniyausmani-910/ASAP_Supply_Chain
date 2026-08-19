"use client";

// BOM / parts-list upload (§3 Flow E). CSV & TXT parsed CLIENT-SIDE (parser in
// lib/bom-parse, shared with the cart importer) into an editable review table
// (invalid rows tinted). XLS/PDF attach for manual handling. Sample-CSV download
// lowers friction; a parse failure offers an email fallback. Submits via
// /api/rfq (method=bom).
//
// The upload lives in the page's main column but the contact fields render in the
// RIGHT RAIL, above the reassurance card — a 60-line parts list buried the form
// below the fold, and nobody scrolls a table looking for a form they can't see.
// Two columns can't share useState, so the state sits in <BomProvider> wrapping
// both: <BomUpload> is the main column, <BomSubmitPanel> is the rail.

import { createContext, useContext, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { Field, Input } from "@/components/ui/Field";
import QtyStepper from "@/components/ui/QtyStepper";
import RfqSuccessPanel from "@/components/rfq/RfqSuccessPanel";
import { isAttachment, parseBom } from "@/lib/bom-parse";
import { track } from "@/lib/analytics";

const BomContext = createContext(null);

export function BomProvider({ children }) {
  const inputRef = useRef(null);
  const [rows, setRows] = useState(null);
  const [fileName, setFileName] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [parseError, setParseError] = useState(false);
  const [contact, setContact] = useState({ email: "", company: "", consent: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const onFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    if (isAttachment(file.name)) {
      setAttachment(file.name);
      setRows(null);
      setParseError(false);
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseBom(text);
      if (!parsed.length) throw new Error("empty");
      setRows(parsed);
      setParseError(false);
    } catch {
      setParseError(true);
      setRows(null);
    }
  };

  // Clearing the file drops every parsed line at once — beats dropping rows one by one.
  const clearFile = () => {
    setFileName("");
    setRows(null);
    setAttachment(null);
    setParseError(false);
    setErrors(({ rows: _rows, ...rest }) => rest);
    if (inputRef.current) inputRef.current.value = ""; // let the same file be re-picked
  };

  const update = (i, patch) => setRows((r) => r.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  const drop = (i) => setRows((r) => r.filter((_, j) => j !== i));

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const err = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) err.email = "A valid email is required.";
    if (!contact.consent) err.consent = "Please accept the terms.";
    const valid = (rows || []).filter((r) => r.partNumber.trim());
    if (!attachment && valid.length === 0) err.rows = "Upload a parts list with at least one valid part number.";
    setErrors(err);
    if (Object.keys(err).length) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/rfq", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...contact, method: "bom", lines: valid, attachment }) });
      const data = await res.json();
      track("generate_lead", { method: "bom", lines: valid.length, reference: data.reference });
      setResult({ reference: data.reference });
    } catch {
      setErrors({ submit: "Something went wrong. Email your BOM to sales@asap-supplychain.com and we'll handle it." });
    } finally {
      setSubmitting(false);
    }
  };

  const value = {
    inputRef, rows, fileName, attachment, parseError, contact, setContact,
    errors, submitting, result, onFile, clearFile, update, drop, submit,
    // Mirrors the `valid` filter in submit() — drives the rail's line count.
    readyCount: (rows || []).filter((r) => r.partNumber.trim()).length,
  };
  return <BomContext.Provider value={value}>{children}</BomContext.Provider>;
}

export default function BomUpload() {
  const bom = useContext(BomContext);
  if (!bom) return null;
  const { inputRef, rows, fileName, attachment, parseError, result, onFile, clearFile, update, drop } = bom;

  if (result) return <RfqSuccessPanel reference={result.reference} method="bom" />;

  return (
    <div className="grid gap-6">
      {/* Dropzone */}
      <div className="border border-dashed border-border-control bg-surface-raised p-8 text-center">
        <Icon name="upload" size={30} className="mx-auto text-accent" />
        <p className="mx-auto mt-3 text-subhead font-medium text-ink">Upload your parts list or BOM</p>
        {/* Formats sit in their own chips rather than a muted sentence — the one
            thing people scan for before hitting Choose file is "will mine work?" */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <span className="eyebrow">Accepted formats</span>
          <span className="flex items-center gap-2">
            <span className="border border-border-strong bg-surface px-2.5 py-1 font-mono text-body-sm font-medium text-ink">CSV</span>
            <span className="border border-border-strong bg-surface px-2.5 py-1 font-mono text-body-sm font-medium text-ink">TXT</span>
          </span>
        </div>
        <input ref={inputRef} type="file" accept=".csv,.txt,.xls,.xlsx,.pdf" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-primary"><Icon name="upload" size={16} /> Choose file</button>
        </div>
        {fileName && (
          <div className="mx-auto mt-3 inline-flex items-center gap-2 border border-border bg-surface px-3 py-1.5">
            <span className="font-mono text-body-sm text-muted">{fileName}</span>
            <button
              type="button"
              onClick={clearFile}
              aria-label={`Remove ${fileName} and clear all lines`}
              title="Remove file and clear all lines"
              className="inline-flex h-[24px] w-[24px] items-center justify-center border border-border text-muted hover:border-accent hover:text-accent"
            >
              <Icon name="close" size={13} />
            </button>
          </div>
        )}
      </div>

      {parseError && (
        <div className="border border-accent bg-surface p-4">
          <p className="flex items-center gap-2 text-body-sm text-ink"><Icon name="close" size={16} className="text-accent" /> We couldn&apos;t parse that file. Use a CSV with Part Number, Manufacturer, and Quantity columns, or email it to <a href="mailto:sales@asap-supplychain.com" className="text-accent underline">sales@asap-supplychain.com</a> and we&apos;ll process it manually.</p>
        </div>
      )}

      {attachment && (
        <p className="border border-border bg-surface p-4 text-body-sm text-muted">
          <Icon name="check" size={15} className="mr-1.5 inline text-accent" />
          {attachment} attached for manual processing. Add your contact details and submit.
        </p>
      )}

      {/* Review table */}
      {rows && (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h3 className="text-subhead font-medium text-ink">Review {rows.length} line{rows.length === 1 ? "" : "s"}</h3>
            <span className="text-body-sm text-muted">Invalid rows are highlighted. Fix or drop them.</span>
          </div>
          <div className="overflow-x-auto border border-border">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border-strong bg-surface">
                  <th scope="col" className="px-3 py-2.5 text-label font-medium uppercase tracking-label text-muted">Part No.</th>
                  <th scope="col" className="px-3 py-2.5 text-label font-medium uppercase tracking-label text-muted">Manufacturer</th>
                  <th scope="col" className="px-3 py-2.5 text-label font-medium uppercase tracking-label text-muted">Qty</th>
                  <th scope="col" className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => {
                  const invalid = !r.partNumber.trim();
                  return (
                    <tr key={i} className={`border-b border-border ${invalid ? "bg-accent/10" : ""}`}>
                      <td className="px-3 py-2"><input value={r.partNumber} onChange={(e) => update(i, { partNumber: e.target.value })} aria-invalid={invalid} className="field !min-h-[40px] font-mono" aria-label={`Part number row ${i + 1}`} /></td>
                      <td className="px-3 py-2"><input value={r.manufacturer} onChange={(e) => update(i, { manufacturer: e.target.value })} className="field !min-h-[40px]" aria-label={`Manufacturer row ${i + 1}`} /></td>
                      <td className="px-3 py-2"><QtyStepper value={r.quantity} onChange={(n) => update(i, { quantity: n })} size="sm" label={`Quantity row ${i + 1}`} /></td>
                      <td className="px-3 py-2 text-right"><button type="button" onClick={() => drop(i)} aria-label={`Drop row ${i + 1}`} className="inline-flex h-[36px] w-[36px] items-center justify-center border border-border text-muted hover:border-accent hover:text-accent"><Icon name="close" size={14} /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Rail half: the contact fields + submit. Renders above the reassurance card so
// the next step is visible the moment a BOM parses, whatever its length.
export function BomSubmitPanel() {
  const bom = useContext(BomContext);
  if (!bom) return null;
  const { rows, attachment, contact, setContact, errors, submitting, result, submit, readyCount } = bom;
  if (result || !(rows || attachment)) return null;

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 border border-border-strong bg-surface p-5">
      <div>
        <h2 className="text-subhead font-medium text-ink">Where do we send the quote?</h2>
        <p className="mt-1 text-body-sm text-muted">
          {readyCount > 0 ? `${readyCount} line${readyCount === 1 ? "" : "s"} ready · quoted within 15 minutes.` : "Quoted within 15 minutes by one account manager."}
        </p>
      </div>
      <Field label="Work Email" htmlFor="bom-email" required error={errors.email}><Input id="bom-email" type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} error={errors.email} /></Field>
      <Field label="Company" htmlFor="bom-company"><Input id="bom-company" value={contact.company} onChange={(e) => setContact({ ...contact, company: e.target.value })} /></Field>
      <label className="flex items-start gap-2 text-body-sm text-muted">
        <input type="checkbox" checked={contact.consent} onChange={(e) => setContact({ ...contact, consent: e.target.checked })} className="checkbox mt-0.5" />
        I agree to the terms and privacy policy.
      </label>
      {errors.rows && <p className="flex items-start gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} className="mt-0.5 shrink-0" /> {errors.rows}</p>}
      {errors.consent && <p className="flex items-start gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} className="mt-0.5 shrink-0" /> {errors.consent}</p>}
      {errors.submit && <p className="flex items-start gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} className="mt-0.5 shrink-0" /> {errors.submit}</p>}
      <button type="submit" disabled={submitting} className="btn btn-primary w-full">{submitting ? "Submitting…" : "Submit BOM as RFQ"} {!submitting && <Icon name="arrow" size={16} />}</button>
    </form>
  );
}
