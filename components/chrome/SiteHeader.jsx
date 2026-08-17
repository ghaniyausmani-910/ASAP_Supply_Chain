"use client";

// Global chrome: utility TopBar + primary MainNav with mega-menus (§2 / §5.3).
// Sticky, solid cream, hairline rules. Search lives in the header; the Instant
// RFQ button goes to /instant-rfq; ⌘K opens the command palette. Responsive
// drawer on mobile.

import { useState } from "react";
import Link from "next/link";
import Logo from "./Logo";
import PartSearch from "./PartSearch";
import Icon from "@/components/ui/Icon";
import { mainNav } from "@/lib/data/nav";
import { useCart } from "@/lib/cart-context";

export default function SiteHeader() {
  const { count, hydrated } = useCart();
  const [drawer, setDrawer] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);

  return (
    <header className="sticky top-0 z-sticky bg-bg">
      {/* Main bar */}
      <div className="border-b border-border">
        <div className="container-max flex h-[68px] items-center gap-4">
          <Logo />
          <div className="ml-auto hidden w-full max-w-xl md:block">
            <PartSearch shortcutHint />
          </div>
          <div className="flex items-center gap-2">
            <Link href="/cart" aria-label={`RFQ cart${hydrated && count ? `, ${count} items` : ""}`} className="relative flex h-[44px] w-[44px] items-center justify-center border border-border-control text-ink transition-colors hover:bg-ink hover:text-bg">
              <Icon name="cart" size={18} />
              {hydrated && count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center bg-accent px-1 text-micro font-medium text-on-accent">{count}</span>
              )}
            </Link>
            {/* AOG goes to its own page — the AOG desk asks for a callback
                number and a destination before it asks for a part number, so
                it needs a different form from the catalog RFQ. /instant-rfq
                still honours ?aog=1 for existing deep links. Red is reserved
                for exactly this control — see tokens.css. */}
            <Link href="/aog" className="btn btn-emergency hidden sm:inline-flex">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-current" />
              AOG Services
            </Link>
            <Link href="/instant-rfq" className="btn btn-primary hidden sm:inline-flex">Instant RFQ</Link>
            <button onClick={() => setDrawer(true)} aria-label="Open menu" className="flex h-[44px] w-[44px] items-center justify-center border border-border-control text-ink lg:hidden">
              <span className="flex flex-col gap-1"><span className="block h-0.5 w-5 bg-current" /><span className="block h-0.5 w-5 bg-current" /><span className="block h-0.5 w-5 bg-current" /></span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary nav (desktop) */}
      <nav aria-label="Primary" className="relative hidden border-b border-border lg:block" onMouseLeave={() => setOpenMenu(null)}>
        {/* -mx-3.5 cancels the links' own px-3.5 so the first item's text is
            flush with the logo and breadcrumb at the container edge. */}
        <div className="container-max flex items-center">
          <div className="-mx-3.5 flex items-center">
          {mainNav.map((item) => {
            const active = openMenu === item.label;
            return (
              <div key={item.label} onMouseEnter={() => setOpenMenu(item.columns ? item.label : null)}>
                <Link
                  href={item.href}
                  className={`flex h-[48px] items-center gap-1.5 px-3.5 text-body-sm font-medium transition-colors ${active ? "text-accent" : "text-ink hover:text-accent"}`}
                  aria-expanded={item.columns ? active : undefined}
                >
                  {item.label}
                  {item.columns && (
                    <Icon name="chevronDown" size={13} className={`transition-transform ${active ? "rotate-180 text-accent" : "text-muted"}`} />
                  )}
                </Link>
              </div>
            );
          })}
          </div>
        </div>

        {/* Full-width editorial mega-panel */}
        {mainNav.map((item) =>
          item.columns && openMenu === item.label ? (
            <div
              key={item.label}
              className="absolute inset-x-0 top-full z-dropdown border-b border-border-strong bg-bg shadow-lg"
              onMouseEnter={() => setOpenMenu(item.label)}
            >
              <div className="container-max grid grid-cols-[1fr_18rem] gap-gutter py-8">
                <div className="flex flex-wrap gap-x-16 gap-y-6">
                  {item.columns.map((col) => (
                    <div key={col.title} className="min-w-[12rem]">
                      <p className="mb-4 text-micro uppercase tracking-label text-muted">{col.title}</p>
                      <ul className="grid gap-2.5">
                        {col.links.map((l) => (
                          <li key={l.href}>
                            <Link
                              href={l.href}
                              className="group relative flex items-center text-h3 font-medium leading-tight text-ink transition-[color,padding] duration-150 hover:pl-7 hover:text-accent"
                              onClick={() => setOpenMenu(null)}
                            >
                              <Icon
                                name="arrow"
                                size={18}
                                className="pointer-events-none absolute left-0 -translate-x-2 text-accent opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100"
                              />
                              {l.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {item.blurb && (
                  <div className="border-l border-border pl-6">
                    <p className="text-body-sm leading-relaxed text-muted">{item.blurb}</p>
                    <Link
                      href={item.href}
                      className="mt-4 inline-flex items-center gap-1.5 text-body-sm font-medium text-ink transition-colors hover:text-accent"
                      onClick={() => setOpenMenu(null)}
                    >
                      View all
                      <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ) : null
        )}
      </nav>

      {/* Mobile drawer */}
      {drawer && (
        <div className="fixed inset-0 z-modal lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-forest-900/70 backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="absolute right-0 top-0 h-full w-[min(88vw,24rem)] overflow-y-auto bg-bg shadow-lg">
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <Logo />
              <button onClick={() => setDrawer(false)} aria-label="Close menu" className="flex h-[40px] w-[40px] items-center justify-center border border-border-control text-ink">
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="p-4">
              <PartSearch />
            </div>
            <ul className="grid gap-1 px-4 pb-6">
              {mainNav.map((item) => (
                <li key={item.label} className="border-b border-border py-1">
                  <Link href={item.href} className="block py-2 text-body font-medium text-ink" onClick={() => setDrawer(false)}>
                    {item.label}
                  </Link>
                  {item.columns && (
                    <ul className="grid gap-0.5 pb-2 pl-3">
                      {item.columns.flatMap((c) => c.links).map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className="block py-1 text-body-sm text-muted hover:text-accent" onClick={() => setDrawer(false)}>
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <div className="grid gap-2 px-4 pb-8">
              <Link href="/aog" onClick={() => setDrawer(false)} className="btn btn-emergency w-full">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-current" />
                AOG Services
              </Link>
              <Link href="/instant-rfq" onClick={() => setDrawer(false)} className="btn btn-primary w-full">Instant RFQ</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
