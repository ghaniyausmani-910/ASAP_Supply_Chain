"use client";

// Canonical RFQ form (§3 Flow A — the ONLY single-part form that submits).
// Everything convertible: AOG lever, Company Type + Need-By lead-qual,
// progressive disclosure (attaching a BOM collapses the part fields),
// re-entrancy guard, POST /api/rfq → ASAP-XXXXXX reference + 15-min SLA.
//
// variant: "full" (page) | "compact" (part-detail in-page) | "wide" (modal —
// same fields as "full", laid out three-up on a tighter vertical rhythm so the
// whole form fits one viewport without scrolling). prefill pre-populates
// from a mini-form hand-off so the user never retypes.

import { useState, useRef, useEffect } from "react";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import QtyStepper from "@/components/ui/QtyStepper";
import Icon from "@/components/ui/Icon";
import RfqSuccessPanel from "./RfqSuccessPanel";
import { track } from "@/lib/analytics";

const COMPANY_TYPES = ["Manufacturer", "Distributor", "Airline / MRO", "Government / Military", "Broker", "Other"];
const NEED_BY = ["Immediately (AOG)", "Within 24 hours", "Within a week", "Within a month", "Just budgeting"];

export default function RfqForm({ variant = "full", prefill = null, method = "rfq", onSuccess, hideBomToggle = false }) {
  const compact = variant === "compact";
  const wide = variant === "wide";
  // Wide trades height for width: three columns on a compressed vertical rhythm.
  // It breathes on a tall display and compresses on a short one (the
  // max-height variants), so the form stays a single view either way.
  const gridClass = wide
    ? "grid gap-x-5 gap-y-4 [@media(max-height:860px)]:gap-y-3 sm:grid-cols-2 lg:grid-cols-3"
    : "grid gap-5 sm:grid-cols-2";
  const [form, setForm] = useState({
    partNumber: prefill?.partno || prefill?.partNumber || "",
    manufacturer: prefill?.manufacturer || "",
    nsn: prefill?.nsn || "",
    cage: prefill?.cage || "",
    quantity: prefill?.qty || "",
    name: "",
    company: "",
    companyType: "",
    email: prefill?.email || "",
    phone: "",
    needBy: prefill?.aog ? "Immediately (AOG)" : "",
    comments: "",
    aog: Boolean(prefill?.aog),
    bom: false,
    consent: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const startedRef = useRef(false);

  // Keep prefill in sync if the parent passes new values (e.g. modal reopened).
  useEffect(() => {
    if (!prefill) return;
    setForm((f) => ({
      ...f,
      partNumber: prefill.partno || prefill.partNumber || f.partNumber,
      manufacturer: prefill.manufacturer || f.manufacturer,
      quantity: prefill.qty || f.quantity,
      email: prefill.email || f.email,
      // AOG only ever turns ON from prefill — never un-checks a user's own tick.
      aog: prefill.aog ? true : f.aog,
      needBy: prefill.aog ? "Immediately (AOG)" : f.needBy,
    }));
  }, [prefill]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === "aog" && value) next.needBy = "Immediately (AOG)";
      return next;
    });
    // rfq_form_start fires on first interaction with the full form.
    if (!startedRef.current) {
      startedRef.current = true;
      track("rfq_form_start", { method, variant });
    }
  };

  const validate = () => {
    const e = {};
    if (!form.bom && !form.partNumber.trim()) e.partNumber = "Enter a part number, or attach a BOM.";
    if (!form.email.trim()) e.email = "We need an email to send your quote.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "That email doesn't look right.";
    if (!form.consent) e.consent = "Please accept the terms to submit.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return; // re-entrancy guard
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/rfq", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, method }),
      });
      const data = await res.json();
      track("generate_lead", { method, reference: data.reference });
      setResult({ reference: data.reference, method });
      onSuccess?.(data);
    } catch {
      setErrors({ submit: "Something went wrong. Please call +1-714-705-4780 or try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setResult(null);
    startedRef.current = false;
  };

  if (result) {
    return <RfqSuccessPanel reference={result.reference} method={result.method} onReset={onSuccess ? undefined : reset} />;
  }

  // Hosts that already surface a BOM uploader (the /instant-rfq page owns a
  // dedicated tab) suppress the escape hatch — the tab is the affordance.
  const bomToggle = hideBomToggle ? null : (
    <label className="flex cursor-pointer items-center gap-3 text-body-sm text-muted">
      <input type="checkbox" checked={form.bom} onChange={set("bom")} className="h-4 w-4 shrink-0 accent-[color:var(--color-accent)]" />
      I have multiple parts — I&apos;ll upload a BOM instead
    </label>
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      // [&_label.block] targets only <Field>'s labels (checkbox labels are flex),
      // shaving the label→control gap so six field rows still clear the fold.
      className={
        wide
          ? "grid gap-4 [&_label.block]:mb-1.5 [@media(max-height:860px)]:gap-3 [@media(max-height:860px)]:[&_label.block]:mb-1"
          : "grid gap-5"
      }
    >
      {/* AOG urgency lever */}
      <label
        className={`flex cursor-pointer items-start gap-3 border border-border-control bg-surface-raised ${
          wide ? "px-4 py-3.5 [@media(max-height:860px)]:py-2" : "p-4"
        }`}
      >
        <input
          type="checkbox"
          checked={form.aog}
          onChange={set("aog")}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[color:var(--color-accent)]"
        />
        <span className={wide ? "flex flex-wrap items-baseline gap-x-2" : undefined}>
          <span className="block text-subhead font-medium text-ink">This is an AOG requirement</span>
          <span className="block text-body-sm text-muted">
            Aircraft-on-Ground — we prioritize your request and set need-by to Immediately.
          </span>
        </span>
      </label>

      {/* Part details — collapse when a BOM is attached (progressive disclosure) */}
      {!form.bom && (
        <fieldset className="grid gap-5 border-0 p-0">
          <legend className="sr-only">Part details</legend>
          <div className={gridClass}>
            <Field
              label="Part Number"
              htmlFor="partNumber"
              required={!compact}
              error={errors.partNumber}
              className={wide ? "sm:col-span-2 lg:col-span-1" : "sm:col-span-2"}
            >
              <Input id="partNumber" value={form.partNumber} onChange={set("partNumber")} placeholder="e.g. MS27473T10B35S" error={errors.partNumber} />
            </Field>
            <Field label="Manufacturer" htmlFor="manufacturer">
              <Input id="manufacturer" value={form.manufacturer} onChange={set("manufacturer")} placeholder="e.g. Amphenol" />
            </Field>
            <Field label="Quantity" htmlFor="quantity">
              <QtyStepper
                id="quantity"
                value={form.quantity}
                onChange={(n) => setForm((f) => ({ ...f, quantity: n }))}
                allowEmpty
                placeholder="e.g. 25"
                size="field"
                full
              />
            </Field>
            {!compact && (
              <>
                <Field label="NSN / NIIN" htmlFor="nsn">
                  <Input id="nsn" value={form.nsn} onChange={set("nsn")} placeholder="e.g. 5935-01-587-9504" />
                </Field>
                <Field label="CAGE Code" htmlFor="cage">
                  <Input id="cage" value={form.cage} onChange={set("cage")} placeholder="e.g. 06324" />
                </Field>
              </>
            )}
            {/* Wide keeps the BOM hand-off on the part grid's last row instead
                of spending a row of its own. */}
            {wide && !compact && bomToggle && (
              <div className="flex items-end pb-3 sm:col-span-2">{bomToggle}</div>
            )}
          </div>
        </fieldset>
      )}

      {!compact && (!wide || form.bom) && bomToggle}

      {/* Contact + lead-qual */}
      <div className={gridClass}>
        {!compact && (
          <Field label="Full Name" htmlFor="name">
            <Input id="name" value={form.name} onChange={set("name")} autoComplete="name" />
          </Field>
        )}
        <Field label="Work Email" htmlFor="email" required error={errors.email} className={compact ? "sm:col-span-2" : undefined}>
          <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@company.com" error={errors.email} />
        </Field>
        {!compact && (
          <>
            <Field label="Company" htmlFor="company">
              <Input id="company" value={form.company} onChange={set("company")} autoComplete="organization" />
            </Field>
            <Field label="Phone" htmlFor="phone">
              <Input id="phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" />
            </Field>
            <Field label="Company Type" htmlFor="companyType">
              <Select id="companyType" value={form.companyType} onChange={set("companyType")}>
                <option value="">Select…</option>
                {COMPANY_TYPES.map((t) => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Need Parts By" htmlFor="needBy">
              <Select id="needBy" value={form.needBy} onChange={set("needBy")}>
                <option value="">Select…</option>
                {NEED_BY.map((t) => <option key={t}>{t}</option>)}
              </Select>
            </Field>
          </>
        )}
      </div>

      {!compact && (
        <Field label="Comments" htmlFor="comments">
          <Textarea id="comments" rows={wide ? 2 : 4} value={form.comments} onChange={set("comments")} placeholder="Alternates accepted? Certifications required? Delivery address?" />
        </Field>
      )}

      {/* Consent + submit — wide pairs them in one wrapping band under a rule
          instead of three stacked rows. */}
      <div
        className={
          wide
            ? "flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-border pt-5 [@media(max-height:860px)]:pt-3"
            : "grid gap-5"
        }
      >
        <div className="grid gap-2">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={form.consent} onChange={set("consent")} className="mt-0.5 h-5 w-5 shrink-0 accent-[color:var(--color-accent)]" aria-invalid={errors.consent ? "true" : undefined} />
            <span className="text-body-sm text-muted">
              I agree to the terms and privacy policy. We never share your information.
            </span>
          </label>
          {errors.consent && (
            <p className="flex items-center gap-1.5 text-body-sm text-accent">
              <Icon name="close" size={14} /> {errors.consent}
            </p>
          )}
          {errors.submit && (
            <p className="flex items-center gap-1.5 text-body-sm text-accent">
              <Icon name="close" size={14} /> {errors.submit}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting…" : compact ? "Request Quote" : "Submit RFQ"}
            {!submitting && <Icon name="arrow" size={16} />}
          </button>
          <span className="flex items-center gap-2 text-body-sm text-muted">
            <Icon name="shield" size={16} className="text-accent" />
            Quotes back within 15 minutes
          </span>
        </div>
      </div>
    </form>
  );
}
