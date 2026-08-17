"use client";

// Cookie-consent banner (§2 <CookieConsent>). Privacy-preserving default: a
// clear "decline non-essential" alongside accept. Dismissal persists.
import { useEffect, useState } from "react";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("asap-cookie-consent")) setShow(true);
    } catch {
      /* private mode */
    }
  }, []);

  const decide = (value) => {
    try { localStorage.setItem("asap-cookie-consent", value); } catch { /* noop */ }
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-toast border-t border-border-strong bg-surface-raised" role="region" aria-label="Cookie consent">
      <div className="container-max flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-body-sm text-muted">
          We use cookies to improve your experience. Accept all, or keep only what&rsquo;s essential.
        </p>
        <div className="flex shrink-0 gap-3">
          <button onClick={() => decide("essential")} className="btn btn-ghost btn-sm">Essential only</button>
          <button onClick={() => decide("all")} className="btn btn-primary btn-sm">Accept cookies</button>
        </div>
      </div>
    </div>
  );
}
