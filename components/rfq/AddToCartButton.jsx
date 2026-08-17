"use client";

// Adds a line to the RFQ cart (§3 Flow C/D — dual CTA alongside RFQ on every row).
// Once the part is in the cart the CTA swaps to a quantity stepper wired straight
// to the cart context, so every surface that renders this button (catalog table,
// search results, best-selling cards, part detail) manages qty in place.
// Decrementing past 1 removes the line and restores the "Add to cart" CTA.

import { useCart } from "@/lib/cart-context";
import Icon from "@/components/ui/Icon";
import QtyStepper from "@/components/ui/QtyStepper";

export default function AddToCartButton({ part, size = "sm", full = false }) {
  const { items, hydrated, addItem, updateItem, removeItem } = useCart();
  const sm = size === "sm";

  const key = (part.partNumber || "").trim().toLowerCase();
  // Before hydration the cart is empty by definition — render the CTA so SSR and
  // the first client paint agree.
  const line = hydrated && key ? items.find((i) => i.partNumber.toLowerCase() === key) : null;
  const qty = Number(line?.qty) || 0;

  if (!line) {
    return (
      <button
        onClick={() => addItem(part)}
        className={`btn btn-ghost ${sm ? "btn-sm" : ""} ${full ? "w-full" : ""}`}
        aria-label={`Add ${part.partNumber} to RFQ cart`}
      >
        <Icon name="plus" size={15} />
        Add to cart
      </button>
    );
  }

  return (
    <QtyStepper
      value={qty}
      onChange={(n) => updateItem(line.partNumber, { qty: n })}
      // Decrementing past 1 removes the line and restores the CTA, so − is
      // never a dead end at qty 1.
      onMinDecrement={() => removeItem(line.partNumber)}
      size={sm ? "sm" : "md"}
      full={full}
      className="bg-transparent"
      label={`Quantity for ${line.partNumber} in RFQ cart`}
      decrementLabel={qty <= 1 ? `Remove ${line.partNumber} from RFQ cart` : `Decrease quantity of ${line.partNumber}`}
      incrementLabel={`Increase quantity of ${line.partNumber}`}
    />
  );
}
