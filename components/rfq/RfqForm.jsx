"use client";

// Canonical RFQ form (§3 Flow A — the ONLY single-part form that submits).
// Everything convertible: AOG lever, Need-By lead-qual,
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
import { countries, defaultCountry } from "@/lib/data/countries";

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
    // No longer asked for — carried silently from a part hand-off so the desk
    // still gets the NSN/CAGE it was given. Same for partNumber/manufacturer in
    // compact, where the part page above the form is the source of truth.
    nsn: prefill?.nsn || "",
    cage: prefill?.cage || "",
    quantity: prefill?.qty || "",
    name: "",
    company: "",
    email: prefill?.email || "",
    phone: "",
    needBy: prefill?.aog ? "Immediately (AOG)" : "",
    // AOG-only: the desk needs a name it can ask for and a destination it can
    // fly the part to. Inert (and unsent as required) until the lever is on.
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    country: defaultCountry,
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
    // AOG collapses the part fields, so there is nothing to require here — the
    // part goes in Details, in whatever form the caller has it.
    // Compact never asks for the part — it comes from the page it sits on.
    if (!form.bom && !form.aog && !compact && !form.partNumber.trim()) e.partNumber = "Enter a part number, or attach a BOM.";
    if (!form.email.trim()) e.email = "We need an email to send your quote.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "That email doesn't look right.";
    // AOG raises the bar: a grounded aircraft is a logistics problem, so the
    // callback number and the destination become mandatory alongside the part.
    if (form.aog) {
      if (!form.firstName.trim()) e.firstName = "Enter your first name.";
      if (!form.lastName.trim()) e.lastName = "Enter your last name.";
      // Loose on purpose — international numbers, extensions and satphone
      // prefixes all arrive here, and rejecting a valid number at 3am is a far
      // worse failure than accepting a malformed one.
      if (!form.phone.trim()) e.phone = "We need a number we can call you back on.";
      if (!form.city.trim()) e.city = "Where should the part get to?";
      if (!form.postalCode.trim()) e.postalCode = "Enter a postal or ZIP code.";
      if (!form.country) e.country = "Select a country.";
    }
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
        // The AOG field set splits the name in two — send the desk a single
        // `name` either way so the downstream payload has one shape.
        body: JSON.stringify({
          ...form,
          method,
          name: form.aog ? `${form.firstName} ${form.lastName}`.trim() : form.name,
          priority: form.aog ? "aog" : undefined,
        }),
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
      <input type="checkbox" checked={form.bom} onChange={set("bom")} className="checkbox" />
      I have multiple parts. I&apos;ll upload a BOM instead
    </label>
  );

  // Need-By rides beside the part number rather than down in the contact block —
  // it's a question about the part, not about the buyer. AOG has already pinned
  // it to Immediately, so the lever swallows the field entirely. Rendered in the
  // contact grid instead when a BOM collapses the part grid out from under it,
  // and in compact, where the contact grid is the only grid there is.
  const needByField = form.aog ? null : (
    <Field label="Need Parts By" htmlFor="needBy" className={compact ? "sm:col-span-2" : undefined}>
      <Select id="needBy" value={form.needBy} onChange={set("needBy")}>
        <option value="">Select…</option>
        {NEED_BY.map((t) => <option key={t}>{t}</option>)}
      </Select>
    </Field>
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
          className="checkbox mt-0.5"
        />
        <span className={wide ? "flex flex-wrap items-baseline gap-x-2" : undefined}>
          <span className="block text-subhead font-medium text-ink">This is an AOG requirement</span>
          <span className="block text-body-sm text-muted">
            {form.aog
              ? "Need-by is set to Immediately. Tell us where the part has to get to and we'll route this straight to the AOG desk."
              : "Aircraft-on-Ground. We prioritize your request and set need-by to Immediately."}
          </span>
        </span>
      </label>

      {/* Part details — collapse when a BOM is attached, and when the AOG lever
          is thrown. On AOG the part number is not the question: the desk needs
          a callback and a destination first, and whatever the caller knows about
          the part goes into Details (same reasoning as the /aog page's form).
          Compact skips the block outright: it sits on the part's own page, so
          part number and manufacturer are already on screen above the form and
          ride along silently from prefill. */}
      {!form.bom && !form.aog && !compact && (
        <fieldset className="grid gap-5 border-0 p-0">
          <legend className="sr-only">Part details</legend>
          <div className={gridClass}>
            <Field
              label="Part Number"
              htmlFor="partNumber"
              required={!compact}
              error={errors.partNumber}
              className={
                wide ? "sm:col-span-2 lg:col-span-1" : needByField ? undefined : "sm:col-span-2"
              }
            >
              <Input id="partNumber" value={form.partNumber} onChange={set("partNumber")} placeholder="e.g. MS27473T10B35S" error={errors.partNumber} />
            </Field>
            {needByField}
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
            {/* Wide keeps the BOM hand-off on the part grid's last row instead
                of spending a row of its own. */}
            {wide && !compact && bomToggle && (
              <div className="flex items-end pb-3 sm:col-span-2">{bomToggle}</div>
            )}
          </div>
        </fieldset>
      )}

      {!compact && !form.aog && (!wide || form.bom) && bomToggle}

      {/* Contact — the AOG lever swaps this block for the AOG desk's own field
          set (components/aog/AogForm.jsx). Company and Need-By go with it: the
          need-by is already pinned to Immediately, and what the desk needs
          instead is a callback number and somewhere to fly the part. Lead-qual
          answers can wait; a grounded aircraft can't. */}
      <div className={gridClass}>
        {form.aog ? (
          <>
            <Field label="First Name" htmlFor="firstName" required error={errors.firstName}>
              <Input id="firstName" value={form.firstName} onChange={set("firstName")} autoComplete="given-name" error={errors.firstName} />
            </Field>
            <Field label="Last Name" htmlFor="lastName" required error={errors.lastName}>
              <Input id="lastName" value={form.lastName} onChange={set("lastName")} autoComplete="family-name" error={errors.lastName} />
            </Field>
            <Field label="Phone Number" htmlFor="phone" required error={errors.phone}>
              <Input id="phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+1 714 705 4780" error={errors.phone} />
            </Field>
            <Field label="Email Address" htmlFor="email" required error={errors.email}>
              <Input id="email" type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@company.com" error={errors.email} />
            </Field>
            {/* Destination, in postal order — street, city, then code, country. */}
            <Field label="Address" htmlFor="address">
              <Input id="address" value={form.address} onChange={set("address")} autoComplete="street-address" placeholder="Hangar, FBO, or street" />
            </Field>
            <Field label="City" htmlFor="city" required error={errors.city}>
              <Input id="city" value={form.city} onChange={set("city")} autoComplete="address-level2" error={errors.city} />
            </Field>
            <Field label="Postal Code" htmlFor="postalCode" required error={errors.postalCode}>
              <Input id="postalCode" value={form.postalCode} onChange={set("postalCode")} autoComplete="postal-code" error={errors.postalCode} />
            </Field>
            <Field label="Country" htmlFor="country" required error={errors.country}>
              <Select id="country" value={form.country} onChange={set("country")} error={errors.country}>
                {countries.map((c) => <option key={c}>{c}</option>)}
              </Select>
            </Field>
          </>
        ) : (
          <>
            {/* Compact's whole field set: need-by, company, quantity, email.
                Four questions, in the order a buyer thinks about them. */}
            {compact && needByField}
            {!compact && (
              <Field label="Full Name" htmlFor="name">
                <Input id="name" value={form.name} onChange={set("name")} autoComplete="name" />
              </Field>
            )}
            {compact && (
              <>
                <Field label="Company" htmlFor="company">
                  <Input id="company" value={form.company} onChange={set("company")} autoComplete="organization" />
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
              </>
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
                {/* Only here when the part grid is gone — see needByField. */}
                {form.bom && needByField}
              </>
            )}
          </>
        )}
      </div>

      {/* On AOG this is the only place the part can be described, so it stays
          even in compact, where Comments would otherwise be dropped. */}
      {(!compact || form.aog) && (
        <Field
          label={form.aog ? "Details" : "Comments"}
          htmlFor="comments"
          hint={form.aog ? "Part number, NSN, tail number, or what failed. Whatever you have." : undefined}
        >
          <Textarea
            id="comments"
            rows={wide ? 2 : 4}
            value={form.comments}
            onChange={set("comments")}
            placeholder={
              form.aog
                ? "e.g. MS27473T10B35S, qty 2, A320 tail N123AB, on stand at KLAX"
                : "Alternates accepted? Certifications required? Delivery address?"
            }
          />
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
            <input type="checkbox" checked={form.consent} onChange={set("consent")} className="checkbox mt-0.5" aria-invalid={errors.consent ? "true" : undefined} />
            <span className="text-body-sm text-muted">
              I agree to the terms and privacy policy. We never share your information.
            </span>
          </label>
          {errors.consent && (
            <p className="flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]">
              <Icon name="close" size={14} /> {errors.consent}
            </p>
          )}
          {errors.submit && (
            <p className="flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]">
              <Icon name="close" size={14} /> {errors.submit}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Submitting…" : form.aog ? "Send AOG request" : compact ? "Request Quote" : "Submit RFQ"}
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
