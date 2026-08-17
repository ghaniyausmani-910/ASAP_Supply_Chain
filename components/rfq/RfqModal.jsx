"use client";

// Global RFQ modal — opened from the TopBar "Instant RFQ" button or any row.
// Wraps the canonical <RfqForm>. Focus-trapped, ESC to close, scroll-locked.

import { useEffect, useRef } from "react";
import { useUI } from "@/lib/ui-context";
import RfqForm from "./RfqForm";
import Icon from "@/components/ui/Icon";

export default function RfqModal() {
  const { rfqModal, closeRfqModal } = useUI();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!rfqModal.open) return;
    const onKey = (e) => e.key === "Escape" && closeRfqModal();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector("input, button, select")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [rfqModal.open, closeRfqModal]);

  if (!rfqModal.open) return null;

  return (
    <div
      className="fixed inset-0 z-modal flex items-start justify-center overflow-y-auto bg-forest-900/70 p-4 backdrop-blur-sm sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
      onMouseDown={(e) => e.target === e.currentTarget && closeRfqModal()}
    >
      {/* Wide and short: the form runs three columns so it clears the fold on a
          laptop instead of forcing a long scroll. */}
      <div
        ref={panelRef}
        className="my-auto flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col bg-bg shadow-lg sm:max-h-[calc(100vh-4rem)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border px-6 py-4 sm:px-9">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id="rfq-modal-title" className="text-h3 font-medium text-ink">
              Submit a quote request
            </h2>
            <p className="eyebrow text-accent">Instant RFQ</p>
          </div>
          <button
            onClick={closeRfqModal}
            aria-label="Close"
            className="-mr-2 flex h-[40px] w-[40px] shrink-0 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-6 [@media(max-height:860px)]:py-4 sm:px-9">
          <RfqForm variant="wide" prefill={rfqModal.prefill} method="rfq" />
        </div>
      </div>
    </div>
  );
}
