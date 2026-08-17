"use client";

// RFQ cart — a quote builder, NOT a checkout (no prices/totals) (§3 Flow D).
// localStorage-persisted, hydrated AFTER mount to avoid SSR mismatch.
// Duplicate part numbers fold into the existing line and flash it.

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "asap-rfq-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [flashKey, setFlashKey] = useState(null);

  // Hydrate after mount (never during SSR).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* quota / private mode — non-fatal */
    }
  }, [items, hydrated]);

  const addItem = useCallback((part) => {
    const key = (part.partNumber || "").trim();
    if (!key) return;
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.partNumber.toLowerCase() === key.toLowerCase(),
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: (Number(next[idx].qty) || 1) + (Number(part.qty) || 1) };
        return next;
      }
      return [
        ...prev,
        {
          partNumber: key,
          manufacturer: part.manufacturer || "",
          description: part.description || "",
          qty: Number(part.qty) || 1,
        },
      ];
    });
    setFlashKey(key.toLowerCase());
    setTimeout(() => setFlashKey(null), 900);
  }, []);

  const removeItem = useCallback((partNumber) => {
    setItems((prev) => prev.filter((i) => i.partNumber !== partNumber));
  }, []);

  const updateItem = useCallback((partNumber, patch) => {
    setItems((prev) =>
      prev.map((i) => (i.partNumber === partNumber ? { ...i, ...patch } : i)),
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = {
    items,
    hydrated,
    flashKey,
    count: items.length,
    addItem,
    removeItem,
    updateItem,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
