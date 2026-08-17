// Accessible form primitives — every input has a persistent <label> (§8 a11y;
// fixes the live site's placeholder-only labels). Errors are icon+text, not
// color-only, wired via aria-describedby / aria-invalid.

import { Children, cloneElement, isValidElement } from "react";
import Icon from "./Icon";

// Re-export the design-system dropdown so callers keep importing { Select }
// from this module. It renders a custom, brand-styled listbox instead of the
// OS-native <select> popup.
export { default as Select } from "./Select";

export function Field({ label, htmlFor, required, error, hint, className = "", children }) {
  const describedBy = [error && `${htmlFor}-error`, hint && `${htmlFor}-hint`]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 block text-label font-medium uppercase tracking-label text-ink">
        {label}
        {/* Required is marked with *; the absence of one is what signals optional. */}
        {required ? (
          <span className="text-[color:var(--color-required)]">{" *"}</span>
        ) : null}
      </label>
      {/* The hint and the error have to reach the CONTROL, not a wrapper —
          aria-describedby is only read off the focused element, so a hint
          announced from a <div> around the input is a hint no screen-reader
          user ever hears. <Input>/<Textarea> wire up their own error id, but
          they have no way to know a hint exists, so the association is made
          here where both are known. Cloning is guarded: Field is always called
          with a single control, and a non-element child just renders as-is. */}
      {Children.map(children, (child) =>
        describedBy && isValidElement(child)
          ? cloneElement(child, { "aria-describedby": describedBy })
          : child
      )}
      {hint ? (
        <p id={`${htmlFor}-hint`} className="mt-1.5 text-body-sm text-muted">
          {hint}
        </p>
      ) : null}
      {/* Errors are set in --color-required, not the accent. The accent is the
          "submit this" signal (DESIGN.md §3) and on a forest band it resolves
          to lime — which put the error message in the same colour as the
          button sitting under it. --color-required already exists for exactly
          this ink and is pre-verified in both themes (5.8:1 on cream, 7.3:1 on
          forest); the icon still carries the meaning, so colour is
          reinforcement rather than the signal (1.4.1). */}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 flex items-center gap-1.5 text-body-sm text-[color:var(--color-required)]">
          <Icon name="close" size={14} className="shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ id, error, ...rest }) {
  return (
    <input
      id={id}
      className="field"
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...rest}
    />
  );
}

export function Textarea({ id, error, rows = 4, ...rest }) {
  return (
    <textarea
      id={id}
      rows={rows}
      className="field"
      aria-invalid={error ? "true" : undefined}
      aria-describedby={error ? `${id}-error` : undefined}
      {...rest}
    />
  );
}

