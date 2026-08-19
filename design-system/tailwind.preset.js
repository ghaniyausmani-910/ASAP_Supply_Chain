/**
 * ASAP Supply Chain — Tailwind preset
 * Direction: "Editorial Utility" (adapted from vooma.com).
 *
 * Usage (Tailwind v3), in tailwind.config.js:
 *   const asap = require("./design-system/tailwind.preset.js");
 *   module.exports = { presets: [asap], content: [...] };
 *
 * Import design-system/tokens.css once (e.g. in app/globals.css) so the CSS
 * variables exist — this preset maps utilities onto those variables, keeping
 * ONE source of truth and free light/dark theming via [data-theme].
 *
 * Tailwind v4: skip this file and pull the same values into an @theme block;
 * the variable names below match tokens.css 1:1.
 */
module.exports = {
  theme: {
    extend: {
      colors: {
        // semantic (theme-aware via CSS vars — preferred in app code)
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-raised": "var(--color-surface-raised)",
        // Field surface — a control's own role, not the floating-menu one.
        // Filled + bottom-rule on dark, white-in-a-box on light (globals.css).
        "field-fill": "var(--color-field-fill)",
        ink: "var(--color-ink)",
        "ink-soft": "var(--color-ink-soft)",
        muted: "var(--color-muted)",
        border: "var(--color-border)",
        "border-control": "var(--color-border-control)",
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
        },
        "on-accent": "var(--color-on-accent)",
        emergency: "var(--color-emergency)",   // AOG only — see tokens.css
        focus: "var(--color-focus)",

        // raw brand palette (fixed values — for swatches, illustrations, charts)
        cream: { 50: "#fdfefb", 100: "#f8faf0", 200: "#eff0e2" },
        sand: { 300: "#e6e6d1", 400: "#d6d7bf" },
        forest: { 800: "#0d3a39", 900: "#072c2c" },
        pine: { 600: "#499593", 700: "#255453" },
        teal: { 400: "#7de1df" },
        olive: { 600: "#616659" },
        sage: { 300: "#c9ccbe", 400: "#b5b9a6" },
        orange: { 500: "#ff5f02", 600: "#e35402" }, // retired — no longer used as accent
        lime: { 300: "#d0ffa8", 400: "#bff08a", 700: "#4d7c0f" },
      },

      fontFamily: {
        sans: ["FK Grotesk", "General Sans", "Inter", "Helvetica Neue", "Arial", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SF Mono", "Menlo", "monospace"],
        // Logo only — see --font-wordmark in tokens.css.
        wordmark: ["Archivo", "General Sans", "system-ui", "sans-serif"],
      },
      fontWeight: { regular: "400", medium: "500", semibold: "600" },

      fontSize: {
        display: ["clamp(2.75rem, 1.6rem + 4.6vw, 4.75rem)", { lineHeight: "1.06", letterSpacing: "-0.03em" }],
        h1: ["clamp(2.25rem, 1.6rem + 2.6vw, 3.25rem)", { lineHeight: "1.12", letterSpacing: "-0.025em" }],
        h2: ["clamp(1.75rem, 1.35rem + 1.6vw, 2.25rem)", { lineHeight: "1.12", letterSpacing: "-0.025em" }],
        h3: ["1.375rem", { lineHeight: "1.2", letterSpacing: "-0.025em" }],
        subhead: ["1.0625rem", { lineHeight: "1.2" }],
        "body-lg": ["1.25rem", { lineHeight: "1.5" }],
        body: ["1rem", { lineHeight: "1.5" }],
        "body-sm": ["0.9375rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1", letterSpacing: "0.08em" }],
        micro: ["0.6875rem", { lineHeight: "1", letterSpacing: "0.08em" }],
      },
      letterSpacing: {
        display: "-0.03em",
        heading: "-0.025em",
        label: "0.08em",
        wide: "0.1em",
      },

      spacing: {
        1: "0.25rem", 2: "0.5rem", 3: "0.75rem", 4: "1rem", 5: "1.5rem",
        6: "2rem", 7: "2.5rem", 8: "3rem", 9: "4rem", 10: "5rem",
        11: "6rem", 12: "7.5rem",
        section: "clamp(4rem, 8vw, 7.5rem)",
        gutter: "clamp(1.25rem, 4vw, 4rem)",
      },
      maxWidth: {
        container: "80rem",
        "container-wide": "90rem",
        measure: "68ch",
      },

      // Sharp corners are the identity — 0 is the default; small radii are exceptions.
      borderRadius: { none: "0px", xs: "3px", sm: "4px", DEFAULT: "0px" },

      boxShadow: {
        none: "none",
        sm: "0 4px 24px rgba(0,0,0,0.20)",
        lg: "0 16px 48px rgba(0,0,0,0.18)",
      },

      transitionTimingFunction: {
        out: "cubic-bezier(0.16, 1, 0.3, 1)",
        "out-quad": "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      },
      transitionDuration: { fast: "150ms", DEFAULT: "250ms", slow: "400ms" },

      zIndex: {
        dropdown: "1000", sticky: "1100", backdrop: "1200",
        modal: "1300", toast: "1400", tooltip: "1500",
      },
    },
  },
};
