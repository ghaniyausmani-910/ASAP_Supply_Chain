"use client";

// Contact / lead form (§3 Flow F). On success the form is replaced by a
// "Message received" card promising a 15-minute response. Fires contact_submit.
import { useState } from "react";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { track } from "@/lib/analytics";

const COUNTRIES = ["United States", "Canada", "United Kingdom", "Australia", "Germany", "Other"];

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", country: "United States", message: "", consent: false });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const err = {};
    if (!form.name.trim()) err.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) err.email = "A valid email is required.";
    if (!form.message.trim()) err.message = "Let us know how we can help.";
    if (!form.consent) err.consent = "Please accept the terms to continue.";
    setErrors(err);
    if (Object.keys(err).length) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!res.ok) throw new Error();
      track("contact_submit", {});
      setDone(true);
    } catch {
      setErrors({ submit: "Something went wrong. Please try again or call us." });
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div data-theme="dark" className="bg-bg p-8">
        <span className="flex h-[44px] w-[44px] items-center justify-center bg-accent text-on-accent"><Icon name="check" size={24} /></span>
        <h2 className="mt-5 text-h2 font-medium text-ink">Message received</h2>
        <p className="mt-3 max-w-measure text-body text-muted">
          Thank you, {form.name.split(" ")[0] || "there"}. A member of our team will respond within 15 minutes during business hours. For AOG or mission-critical needs, call us directly for the fastest turnaround.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full Name" htmlFor="c-name" required error={errors.name}><Input id="c-name" value={form.name} onChange={set("name")} autoComplete="name" error={errors.name} /></Field>
        <Field label="Work Email" htmlFor="c-email" required error={errors.email}><Input id="c-email" type="email" value={form.email} onChange={set("email")} autoComplete="email" error={errors.email} /></Field>
        <Field label="Phone" htmlFor="c-phone"><Input id="c-phone" type="tel" value={form.phone} onChange={set("phone")} autoComplete="tel" /></Field>
        <Field label="Company" htmlFor="c-company"><Input id="c-company" value={form.company} onChange={set("company")} autoComplete="organization" /></Field>
        <Field label="Country" htmlFor="c-country" className="sm:col-span-2">
          <Select id="c-country" value={form.country} onChange={set("country")}>{COUNTRIES.map((c) => <option key={c}>{c}</option>)}</Select>
        </Field>
      </div>
      <Field label="Message" htmlFor="c-message" required error={errors.message}>
        <Textarea id="c-message" rows={5} value={form.message} onChange={set("message")} error={errors.message} placeholder="Part numbers, quantities, timelines, or anything else we should know." />
      </Field>
      <label className="flex items-start gap-3">
        <input type="checkbox" checked={form.consent} onChange={set("consent")} className="checkbox mt-0.5" />
        <span className="text-body-sm text-muted">I agree to the terms and conditions and privacy policy. We never share your information.</span>
      </label>
      {errors.consent && <p className="-mt-2 flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} /> {errors.consent}</p>}
      {errors.submit && <p className="flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]"><Icon name="close" size={14} /> {errors.submit}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={submitting} className="btn btn-primary">{submitting ? "Sending…" : "Send message"} {!submitting && <Icon name="arrow" size={16} />}</button>
        <span className="flex items-center gap-2 text-body-sm text-muted"><Icon name="shield" size={15} className="text-accent" /> Response within 15 minutes.</span>
      </div>
    </form>
  );
}
