"use client";

// Quantity stepper — the ONE quantity control for the whole site. Native number
// spinners are OS-drawn, hover-only, and ~10px tall, which is both off-brand and
// below the touch-target floor (§8 a11y). Same stance as Select vs. the native
// <select> popup: we draw it ourselves.
//
// Typing is buffered in a local draft so the field can be emptied mid-edit
// without committing a 0; only valid, clamped numbers reach onChange. Callers
// that need a genuinely empty state (the cart's draft row) pass allowEmpty and
// receive "" for a cleared field.

import { useEffect, useState } from "react";
import Icon from "./Icon";

// sm / md mirror .btn-sm (36px) and .btn (44px) exactly — a stepper standing in
// for a button must occupy the same footprint. `field` matches a .field text
// input instead (47px: 44px min-height loses to its padding + line box), for
// steppers that sit in a form row beside one. Token spacing doesn't land on any
// of these, so they're explicit pixels rather than h-9 / h-11.
const SIZES = {
  sm: { box: "h-[36px]", step: "h-[34px] w-[34px]", icon: 14, text: "text-body-sm", num: "w-[44px]" },
  md: { box: "h-[44px]", step: "h-[42px] w-[42px]", icon: 16, text: "text-body", num: "w-[52px]" },
  field: { box: "h-[47px]", step: "h-[45px] w-[45px]", icon: 16, text: "text-body", num: "w-[52px]" },
};

export default function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 999999,
  step = 1,
  size = "md",
  full = false,
  // Drops the group's own box so the stepper can sit as one segment inside a
  // larger bordered control (the hero RFQ bar), where a second stroke would
  // read as a field pasted inside a field.
  bare = false,
  allowEmpty = false,
  placeholder,
  label = "Quantity",
  decrementLabel,
  incrementLabel,
  // When set, pressing − at the minimum calls this instead of being disabled —
  // lets a cart line decrement itself out of existence.
  onMinDecrement,
  onBlur,
  className = "",
  ...rest
}) {
  const s = SIZES[size] || SIZES.md;
  const committed = value === "" || value == null ? "" : String(value);

  const [draft, setDraft] = useState(committed);
  useEffect(() => setDraft(committed), [committed]);

  const clamp = (n) => Math.min(max, Math.max(min, n));
  const parsed = parseInt(draft, 10);
  const current = Number.isFinite(parsed) ? parsed : null;

  const nudge = (delta) => {
    if (current === null) {
      onChange(clamp(delta > 0 ? min : min));
      return;
    }
    if (delta < 0 && current <= min && onMinDecrement) {
      onMinDecrement();
      return;
    }
    onChange(clamp(current + delta));
  };

  const decDisabled = onMinDecrement ? false : current === null || current <= min;
  const incDisabled = current !== null && current >= max;

  return (
    <div
      role="group"
      aria-label={label}
      className={`items-center justify-between ${bare ? "" : "field-group"} ${
        full ? "flex w-full" : "inline-flex"
      } ${s.box} ${className}`}
    >
      <button
        type="button"
        onClick={() => nudge(-step)}
        disabled={decDisabled}
        aria-label={decrementLabel || `Decrease ${label.toLowerCase()}`}
        className={`flex shrink-0 items-center justify-center text-ink transition-colors hover:text-accent disabled:opacity-40 disabled:hover:text-ink ${s.step}`}
      >
        <Icon name="minus" size={s.icon} />
      </button>

      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={draft}
        placeholder={placeholder}
        aria-label={label}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          if (next === "") {
            if (allowEmpty) onChange("");
            return;
          }
          const n = parseInt(next, 10);
          if (Number.isFinite(n) && n >= min) onChange(clamp(n));
        }}
        onBlur={(e) => {
          // Snap back to whatever the parent actually holds, so an abandoned
          // half-edit ("" or "0") never lingers in the box.
          setDraft(committed);
          onBlur?.(e);
        }}
        className={`min-w-0 border-0 bg-transparent p-0 text-center font-medium text-ink outline-none placeholder:font-normal placeholder:text-muted [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${
          full ? "flex-1" : s.num
        } ${s.text}`}
        {...rest}
      />

      <button
        type="button"
        onClick={() => nudge(step)}
        disabled={incDisabled}
        aria-label={incrementLabel || `Increase ${label.toLowerCase()}`}
        className={`flex shrink-0 items-center justify-center text-ink transition-colors hover:text-accent disabled:opacity-40 disabled:hover:text-ink ${s.step}`}
      >
        <Icon name="plus" size={s.icon} />
      </button>
    </div>
  );
}
