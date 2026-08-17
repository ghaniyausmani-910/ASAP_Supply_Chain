"use client";

// Design-system dropdown — a custom listbox styled to match the site (zero
// radius, hairline borders, cream/forest), replacing the OS-native <select>
// popup so the options menu follows the brand instead of the platform default.
//
// Drop-in parity with a native <select>: pass <option> children and the same
// value/onChange. value + label are read from each <option>, and onChange fires
// with a synthetic { target: { value, type: "select-one" } } so existing
// set(key) handlers keep working unchanged.
//
// `menuPortal` escapes a clipping ancestor: inside an overflow-auto box (the
// RFQ cart's scrolling line table) an absolutely-positioned menu is trapped in
// the scroll area. With the flag the menu renders into <body> at fixed
// coordinates measured off the trigger, so it floats over the page like a
// native popup — and flips above the trigger when the viewport runs out below.

import { Children, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "./Icon";

const MENU_GAP = 4;
const MENU_MAX_H = 288; // matches max-h-72

// Client components still render on the server for the initial HTML, where
// useLayoutEffect warns. Measurement only ever runs in the browser anyway.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function readOptions(children) {
  return Children.toArray(children)
    .filter((c) => c && c.props)
    .map((c) => {
      const value = c.props.value !== undefined ? c.props.value : c.props.children;
      const label = c.props.children !== undefined && c.props.children !== "" ? c.props.children : value;
      return { value, label };
    });
}

export default function Select({
  id,
  error,
  value,
  onChange,
  children,
  placeholder = "Select…",
  buttonClassName = "field flex w-full items-center justify-between gap-2 text-left",
  listClassName = "left-0 right-0",
  menuPortal = false,
  ...rest
}) {
  const options = readOptions(children);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [menuStyle, setMenuStyle] = useState(null);
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const buttonRef = useRef(null);
  const listId = `${id}-listbox`;

  const selectedIndex = options.findIndex((o) => String(o.value) === String(value ?? ""));
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const isPlaceholder = !selected || selected.value === "" || selected.value === undefined;
  const displayLabel = selected && !isPlaceholder ? selected.label : placeholder;

  const commit = (val) => {
    onChange?.({ target: { value: val, type: "select-one" } });
    setOpen(false);
  };

  const openMenu = () => {
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const onKeyDown = (e) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openMenu();
      }
      return;
    }
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)); break;
      case "ArrowUp": e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); break;
      case "Home": e.preventDefault(); setActive(0); break;
      case "End": e.preventDefault(); setActive(options.length - 1); break;
      case "Enter":
      case " ": e.preventDefault(); if (options[active]) commit(options[active].value); break;
      case "Escape": e.preventDefault(); setOpen(false); break;
      case "Tab": setOpen(false); break;
      default: break;
    }
  };

  // Close when focus/click leaves the control. The portalled menu lives outside
  // rootRef, so it has to be checked separately or picking an option would read
  // as an outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current?.contains(e.target) || listRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Pin the portalled menu to the trigger, flipping above when the space below
  // can't hold it. Re-measured on scroll/resize so it tracks the trigger — the
  // cart's line table scrolls horizontally under it.
  useIsoLayoutEffect(() => {
    if (!open || !menuPortal) return;
    const place = () => {
      const r = buttonRef.current?.getBoundingClientRect();
      if (!r) return;
      const below = window.innerHeight - r.bottom - MENU_GAP;
      const above = r.top - MENU_GAP;
      const flip = below < Math.min(MENU_MAX_H, above) && above > below;
      // Keep the menu on screen when the trigger sits near the right edge.
      const menuW = Math.max(listRef.current?.offsetWidth || 0, r.width);
      const left = Math.max(8, Math.min(r.left, window.innerWidth - menuW - 8));
      setMenuStyle({
        position: "fixed",
        left,
        minWidth: r.width,
        maxHeight: Math.min(MENU_MAX_H, Math.max(flip ? above : below, 120)),
        ...(flip ? { bottom: window.innerHeight - r.top + MENU_GAP } : { top: r.bottom + MENU_GAP }),
      });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, menuPortal]);

  // Keep the highlighted option in view during keyboard navigation.
  useEffect(() => {
    if (open && active >= 0) {
      listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }
  }, [active, open]);

  const menu = open ? (
    <ul
      ref={listRef}
      id={listId}
      role="listbox"
      aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
      tabIndex={-1}
      style={menuPortal ? menuStyle ?? { position: "fixed", opacity: 0 } : undefined}
      className={
        menuPortal
          ? "z-dropdown w-max max-w-[min(22rem,90vw)] overflow-auto border border-border-strong bg-surface-raised shadow-lg"
          : `absolute top-full z-dropdown mt-1 max-h-72 w-max min-w-full max-w-[min(22rem,90vw)] overflow-auto border border-border-strong bg-surface-raised shadow-lg ${listClassName}`
      }
    >
      {options.map((o, i) => {
        const isSel = String(o.value) === String(value ?? "");
        return (
          <li
            key={`${o.value}-${i}`}
            id={`${id}-opt-${i}`}
            data-index={i}
            role="option"
            aria-selected={isSel}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => commit(o.value)}
            className={`flex cursor-pointer items-center justify-between gap-3 border-b border-border px-4 py-2.5 text-body-sm text-ink last:border-b-0 ${i === active ? "bg-surface" : ""}`}
          >
            <span className="truncate">{o.label}</span>
            {isSel && <Icon name="check" size={14} className="shrink-0 text-accent" />}
          </li>
        );
      })}
    </ul>
  ) : null;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        id={id}
        className={buttonClassName}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-invalid={error ? "true" : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        {...rest}
      >
        <span className={isPlaceholder ? "truncate text-muted" : "truncate text-ink"}>{displayLabel}</span>
        <Icon
          name="chevronDown"
          size={16}
          className={`shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {menuPortal && typeof document !== "undefined" ? menu && createPortal(menu, document.body) : menu}
    </div>
  );
}
