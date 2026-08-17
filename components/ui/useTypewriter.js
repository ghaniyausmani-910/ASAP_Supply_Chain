"use client";

// Typewriter cycler that ENHANCES a static default (DESIGN.md §6). The first
// sample is returned whole on the server and on the first client frame, so the
// text never starts empty; the type/hold/erase loop only arms itself when JS
// runs, motion is allowed, and the caller says it is active (the header search
// freezes it the moment the user types).

import { useEffect, useRef, useState } from "react";

const TYPE_MS = 100;  // per character while typing
const ERASE_MS = 45;  // per character while erasing — always faster than typing
const HOLD_MS = 2400; // full word on screen
const GAP_MS = 450;   // empty beat before the next word

export default function useTypewriter(samples, active = true) {
  const first = samples[0] ?? "";
  const [text, setText] = useState(first);
  const [armed, setArmed] = useState(false);
  // Phase lives in a ref so the timer chain never restarts mid-word on rerender.
  const state = useRef({ index: 0, chars: first.length, erasing: false });

  useEffect(() => {
    setArmed(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // A new sample set (the user switched search scope) restarts the cycle.
  useEffect(() => {
    state.current = { index: 0, chars: armed ? 0 : first.length, erasing: false };
    setText(armed ? "" : first);
  }, [samples, armed, first]);

  useEffect(() => {
    if (!armed || !active || samples.length === 0) return;
    let timer;

    const tick = () => {
      const s = state.current;
      const word = samples[s.index % samples.length];
      let delay = TYPE_MS;

      if (!s.erasing) {
        s.chars += 1;
        if (s.chars >= word.length) { s.chars = word.length; s.erasing = true; delay = HOLD_MS; }
      } else {
        s.chars -= 1;
        delay = ERASE_MS;
        if (s.chars <= 0) { s.chars = 0; s.erasing = false; s.index += 1; delay = GAP_MS; }
      }

      setText(samples[s.index % samples.length].slice(0, s.chars));
      timer = setTimeout(tick, delay);
    };

    timer = setTimeout(tick, TYPE_MS);
    return () => clearTimeout(timer);
  }, [samples, armed, active]);

  // Paused (user focused or typing): show the current word in full, not a
  // half-typed fragment.
  if (!active && armed) return samples[state.current.index % samples.length] ?? first;
  return text;
}
