"use client";

// Client provider boundary — global state + overlays mounted once for the app.
import { UIProvider } from "@/lib/ui-context";
import { CartProvider } from "@/lib/cart-context";
import CommandPalette from "@/components/chrome/CommandPalette";
import ChatWidget from "@/components/chrome/ChatWidget";
import CookieConsent from "@/components/chrome/CookieConsent";

export default function Providers({ children }) {
  return (
    <UIProvider>
      <CartProvider>
        {children}
        <CommandPalette />
        <ChatWidget />
        <CookieConsent />
      </CartProvider>
    </UIProvider>
  );
}
