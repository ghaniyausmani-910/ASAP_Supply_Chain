"use client";

// Global UI state: the command palette (⌘K) and the RFQ modal, openable from
// anywhere (TopBar Instant RFQ, catalog rows, etc.).

import { createContext, useContext, useState, useEffect, useCallback } from "react";

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [rfqModal, setRfqModal] = useState({ open: false, prefill: null });

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const openRfqModal = useCallback((prefill = null) => setRfqModal({ open: true, prefill }), []);
  const closeRfqModal = useCallback(() => setRfqModal({ open: false, prefill: null }), []);

  // Global ⌘K / Ctrl-K shortcut.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = {
    paletteOpen,
    openPalette,
    closePalette,
    rfqModal,
    openRfqModal,
    closeRfqModal,
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within <UIProvider>");
  return ctx;
}
