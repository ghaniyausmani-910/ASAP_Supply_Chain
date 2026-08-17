import "./globals.css";
import Providers from "@/components/Providers";
import SiteHeader from "@/components/chrome/SiteHeader";
import SiteFooter from "@/components/chrome/SiteFooter";

export const metadata = {
  metadataBase: new URL("https://www.asap-supplychain.com"),
  title: {
    default: "Aircraft Parts Supplier — Fast Quotes Online | ASAP Supply Chain",
    template: "%s | ASAP Supply Chain",
  },
  description:
    "ASAP Supply Chain is an AS9120B-certified distributor of new, obsolete, and hard-to-find aviation, aerospace, and defense parts. Submit an RFQ and get an interactive online quote in 15 minutes.",
  openGraph: {
    title: "ASAP Supply Chain — Aircraft Parts Supplier",
    description: "2+ billion aviation, aerospace, and defense parts. Quotes back within 15 minutes.",
    type: "website",
  },
};

export const viewport = {
  themeColor: "#f8faf0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* FK Grotesk is commercial; General Sans (Fontshare) is the licensed
            fallback per DESIGN.md §4. IBM Plex Mono for part numbers. */}
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        {/* api.fontshare.com serves the @font-face CSS; the woff2 files it
            points at come from cdn.fontshare.com, a SECOND origin that had no
            preconnect — so the body face paid a fresh DNS + TLS handshake only
            after the stylesheet had already resolved. Google's pair is already
            warmed below; this is the same treatment for Fontshare's. Matters
            most on the AOG page, where the LCP is text with no hero image in
            front of it, for buyers on restricted corporate networks. */}
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* IBM Plex Mono for part numbers; Archivo 600 is the LOGO ONLY
            (--font-wordmark in tokens.css), never body or UI type. */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Archivo:wght@600&display=swap"
        />
      </head>
      <body>
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-tooltip focus:bg-ink focus:px-4 focus:py-2 focus:text-bg">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
