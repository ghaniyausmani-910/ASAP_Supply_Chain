"use client";

// The AOG request form — the page's single conversion.
//
// Field set is the AOG desk's own (name, callback number, email, and the
// physical location the part has to reach), deliberately NOT the catalog RFQ
// form: a grounded aircraft is a logistics problem before it is a part-number
// problem, and the destination is what determines whether we can hit the
// window at all. The part number, when the caller has one, goes in Details.
//
// It lives on a forest band, so every colour here comes from the semantic
// tokens and flips automatically — no dark variants (DESIGN.md §10).

import { useEffect, useRef, useState } from "react";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { track } from "@/lib/analytics";
import { countries, defaultCountry } from "@/lib/data/countries";
import { site } from "@/lib/data/site";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Order matters: it is the order the fields appear in, so focusing "the first
// invalid field" after a failed submit lands on the one nearest the top.
const FIELD_ORDER = ["firstName", "lastName", "phone", "email", "address", "city", "postalCode", "country"];

const EMPTY = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  postalCode: "",
  country: defaultCountry,
  comments: "",
  consent: false,
};

export default function AogForm({ headingId }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);
  const startedRef = useRef(false);
  const formRef = useRef(null);
  const successRef = useRef(null);

  // Announce the swap. The form the user was standing in has just been removed
  // from the tree, so without this the caret falls to <body> and a keyboard or
  // screen-reader user loses their place entirely — on the one screen where
  // they most need to be told it worked. It has to be an effect rather than a
  // callback after setDone: the panel does not exist until React commits, so a
  // ref read in the submit handler is still null.
  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  const set = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    // Clear a field's error the moment the user starts fixing it — leaving it
    // up while they type reads as "still wrong" when it isn't yet judged.
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    if (!startedRef.current) {
      startedRef.current = true;
      track("aog_form_start", {});
    }
  };

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "Enter your first name.";
    if (!form.lastName.trim()) e.lastName = "Enter your last name.";
    // Loose on purpose: international numbers, extensions, and satphone
    // prefixes all arrive here, and rejecting a valid number at 3am is a far
    // worse failure than accepting a malformed one.
    if (!form.phone.trim()) e.phone = "We need a number we can call you back on.";
    if (!form.email.trim()) e.email = "We need an email to send the quote to.";
    else if (!EMAIL_RE.test(form.email)) e.email = "That email doesn't look right.";
    if (!form.city.trim()) e.city = "Where should the part get to?";
    if (!form.postalCode.trim()) e.postalCode = "Enter a postal or ZIP code.";
    if (!form.country) e.country = "Select a country.";
    if (!form.consent) e.consent = "Please accept the terms to submit.";
    return e;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return; // re-entrancy guard
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      // Move the caret to the first problem rather than leaving the user to
      // hunt for it — the form is long enough that the failure can be off
      // screen from the button that reported it.
      const first = FIELD_ORDER.find((k) => found[k]) || "consent";
      formRef.current?.querySelector(`#aog-${first}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          name: `${form.firstName} ${form.lastName}`.trim(),
          topic: "aog",
          priority: "aog",
        }),
      });
      if (!res.ok) throw new Error("submit failed");
      const data = await res.json();
      track("generate_lead", { method: "aog", reference: data.reference });
      setDone({ reference: data.reference, firstName: form.firstName.trim() });
    } catch {
      setErrors({ submit: "We couldn't send that. Please call the AOG desk — the line is staffed right now." });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="border border-border-strong p-6 outline-none sm:p-8"
      >
        {/* Chip and heading share a row, matching <RfqSuccessPanel> — the site
            already has a confirmation shape and this is it. Stacked, the chip
            read as a loose lime square rather than a tick against a sentence. */}
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center bg-accent text-on-accent">
            <Icon name="check" size={22} />
          </span>
          <h3 className="text-h3 font-medium text-ink">AOG request received</h3>
        </div>
        <p className="mt-5 text-pretty text-body text-muted">
          Thank you{done.firstName ? `, ${done.firstName}` : ""} — your request is flagged AOG and is
          already with a specialist. Expect a first response within 15 minutes.
        </p>
        <dl className="mt-6 flex flex-wrap gap-x-12 gap-y-4 border-t border-border pt-5">
          <div>
            <dt className="eyebrow">Reference</dt>
            {/* Mono, because this is an identifier the buyer will quote back to
                us on the phone — the one thing on the panel that has to be read
                out character by character. */}
            <dd className="mt-1.5 font-mono text-subhead text-ink">{done.reference}</dd>
          </div>
          <div>
            <dt className="eyebrow">Need it faster</dt>
            <dd className="mt-1.5">
              <a
                href={site.phoneHref}
                className="text-subhead font-medium text-emergency underline underline-offset-4 hover:no-underline"
              >
                {site.phone}
              </a>
            </dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={submit}
      noValidate
      aria-labelledby={headingId}
      // Tighter than the site's standard form rhythm (gap-5 / mb-2). Nine
      // fields at the default spacing pushed the submit button a long way past
      // the fold, and on this page the whole argument is that the request can
      // be made without scrolling.
      className="grid gap-4 [&_label.block]:mb-1.5"
    >
      <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
        <Field label="First Name" htmlFor="aog-firstName" required error={errors.firstName}>
          <Input id="aog-firstName" value={form.firstName} onChange={set("firstName")} autoComplete="given-name" error={errors.firstName} />
        </Field>
        <Field label="Last Name" htmlFor="aog-lastName" required error={errors.lastName}>
          <Input id="aog-lastName" value={form.lastName} onChange={set("lastName")} autoComplete="family-name" error={errors.lastName} />
        </Field>

        <Field label="Phone Number" htmlFor="aog-phone" required error={errors.phone}>
          <Input id="aog-phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="+1 714 705 4780" error={errors.phone} />
        </Field>
        <Field label="Email Address" htmlFor="aog-email" required error={errors.email}>
          <Input id="aog-email" type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="you@company.com" error={errors.email} />
        </Field>

        {/* The destination block, paired two-up in postal order — street, city,
            then code, country. Address and Country each took a full-width row
            of their own at first, which pushed the submit button a screen and a
            half down; paired, the whole form clears a laptop viewport once it
            scrolls under the sticky header. */}
        <Field label="Address" htmlFor="aog-address">
          <Input id="aog-address" value={form.address} onChange={set("address")} autoComplete="street-address" placeholder="Hangar, FBO, or street" />
        </Field>
        <Field label="City" htmlFor="aog-city" required error={errors.city}>
          <Input id="aog-city" value={form.city} onChange={set("city")} autoComplete="address-level2" error={errors.city} />
        </Field>

        <Field label="Postal Code" htmlFor="aog-postalCode" required error={errors.postalCode}>
          <Input id="aog-postalCode" value={form.postalCode} onChange={set("postalCode")} autoComplete="postal-code" error={errors.postalCode} />
        </Field>
        <Field label="Country" htmlFor="aog-country" required error={errors.country}>
          <Select id="aog-country" value={form.country} onChange={set("country")} error={errors.country}>
            {countries.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
      </div>

      {/* The one field the source page calls "Comments" and we call what it is.
          There is no part-number field on this form by design, so the label has
          to tell the caller that a part number belongs here. */}
      <Field
        label="Details"
        htmlFor="aog-comments"
        hint="Part number, NSN, tail number, or what failed — whatever you have."
      >
        <Textarea
          id="aog-comments"
          rows={2}
          value={form.comments}
          onChange={set("comments")}
          placeholder="e.g. MS27473T10B35S, qty 2 — A320 tail N123AB, on stand at KLAX"
        />
      </Field>

      <div className="grid gap-4 border-t border-border pt-5">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            id="aog-consent"
            type="checkbox"
            checked={form.consent}
            onChange={set("consent")}
            className="checkbox mt-0.5"
            aria-invalid={errors.consent ? "true" : undefined}
            aria-describedby={errors.consent ? "aog-consent-error" : undefined}
          />
          <span className="text-body-sm text-muted">
            All quotes and sales are subject to ASAP Semiconductor&rsquo;s{" "}
            <a href="/customer-terms" className="text-ink underline underline-offset-4 hover:text-accent">
              terms and conditions
            </a>
            . We never share your information.
          </span>
        </label>

        {errors.consent && (
          <p id="aog-consent-error" className="flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]">
            <Icon name="close" size={14} /> {errors.consent}
          </p>
        )}
        {errors.submit && (
          <p role="alert" className="flex items-start gap-1.5 text-body-sm text-[color:var(--color-required)]">
            <Icon name="close" size={14} className="mt-1 shrink-0" /> {errors.submit}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Sending…" : "Send AOG request"}
            {!submitting && <Icon name="arrow" size={16} />}
          </button>
          <span className="flex items-center gap-2 text-body-sm text-muted">
            <Icon name="shield" size={16} className="shrink-0 text-accent" />
            First response within 15 minutes
          </span>
        </div>
      </div>
    </form>
  );
}
