// Accessible form primitives — every input has a persistent <label> (§8 a11y;
// fixes the live site's placeholder-only labels). Errors are icon+text, not
// color-only, wired via aria-describedby / aria-invalid.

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
      {/* Expose describedBy to the control via cloneless render: caller passes id matching htmlFor */}
      <div data-describedby={describedBy || undefined}>{children}</div>
      {hint ? (
        <p id={`${htmlFor}-hint`} className="mt-1.5 text-body-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1.5 flex items-center gap-1.5 text-body-sm text-accent">
          <Icon name="close" size={14} />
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

