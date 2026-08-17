"use client";

// Scroll reveal that ENHANCES an already-visible default (DESIGN.md §6).
// Content ships visible; if JS runs and motion is allowed, it starts hidden
// and plays an ease-out entrance when it scrolls into view. Headless renderers
// and reduced-motion users always see the final state.

import { useEffect, useRef, useState } from "react";

export default function Reveal({
  children,
  as: Tag = "div",
  variant = "up",
  delay = 0,
  className = "",
  ...rest
}) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    // Only arm the hidden->shown transition on the client with motion allowed.
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setRevealed(true);
      return;
    }
    setActive(true);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setRevealed(true);
            io.disconnect();
          }
        });
      },
      // Eager: reveal just before the element enters, so fast scrolls never
      // catch a blank section.
      { threshold: 0, rootMargin: "0px 0px 12% 0px" },
    );
    io.observe(el);
    // Safety net: nothing may ever stay hidden, even if the observer misfires.
    const failsafe = setTimeout(() => setRevealed(true), 1400);
    return () => { io.disconnect(); clearTimeout(failsafe); };
  }, []);

  return (
    <Tag
      ref={ref}
      className={className}
      data-reveal={active ? variant : undefined}
      data-revealed={revealed ? "" : undefined}
      style={delay ? { "--reveal-delay": `${delay}ms` } : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
