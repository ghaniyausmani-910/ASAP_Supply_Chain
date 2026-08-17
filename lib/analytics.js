// Analytics event stub (§3 event taxonomy). Pushes to window.dataLayer if
// present, otherwise logs in dev. Event names are the literal contract:
//   rfq_start → rfq_form_start → generate_lead (method = rfq | cart | bom)
//   contact_submit
export function track(event, params = {}) {
  if (typeof window === "undefined") return;
  const payload = { event, ...params };
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push(payload);
  } else if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.debug("[analytics]", payload);
  }
}
