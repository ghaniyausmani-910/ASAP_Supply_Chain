"use client";

// Ambient video layer for <PhotoBand>. The band rests on a still of the film and
// plays it silently while the pointer is on it — no play button, no control bar, no
// progress line, no YouTube branding. Leaving pauses it where it stands and coming
// back resumes there; a film that has run out starts over instead.
//
// THE RULE THIS TURNS ON: the frame is only ever visible while the player reports
// PLAYING. Every other state wears chrome that no parameter removes — unstarted and
// paused draw the channel avatar, the title and the byline, unstarted adds a play
// button and prev/next arrows, ended adds the replay overlay — so all of them happen
// behind an opacity-0 element and none of them is ever seen. What holds the band
// whenever the film is not running is <PhotoBand>'s own image, which is why that
// image should be a still OF the film: nothing here is a paused player, so the
// resting frame has to be a real picture.
//
// Three things keep the playing frame clean, all three required:
//
//   controls=0 removes the control bar and the progress line.
//
//   pointer-events:none means the player never sees the pointer, so every overlay
//   that only appears on hover — "Watch on YouTube", share, the corner watermark —
//   is never triggered. The sensor div KEEPS its pointer events: it is what
//   detects the hover. Only the frame itself is inert. Play, pause and seek are
//   driven through postMessage instead of through the player's own UI.
//
//   loop=1 is load-bearing rather than decorative: the end screen — the grid of
//   "related" videos, which on a supplier page means competitors' channels — is
//   chrome too, and a film that never ends never shows it. The ENDED state is
//   handled anyway, because that parameter is not something to bet the band on:
//   see the branch in the message handler.
//
// TWO CONSEQUENCES, both forced by the brief rather than chosen:
//
//   The film is MUTED. Every browser blocks unmuted playback that no click asked
//   for, so starting on hover and having audio are mutually exclusive — this is
//   not a parameter that can be flipped.
//
//   It cannot be paused, scrubbed or unmuted by the visitor, because that is what
//   the controls were. Anything the film says out loud, or shows only briefly on
//   screen, is effectively not on the page.
//
// WHAT THIS COSTS ON LOAD. The player is mounted as the band comes within reach of
// the viewport rather than on the first hover, and then started and frozen at its
// opening frame while still invisible, so that the first hover plays immediately
// instead of waiting out a cold start. The price is that YouTube is contacted on
// most page loads — about 1MB over a dozen requests, and playback cookies on the
// nocookie host — without the visitor having asked for either. The still underneath
// still paints first, keeping its priority hint and the LCP with it.
//
// If YouTube on load ever becomes a problem, the alternative is hosting the file
// ourselves behind a <video poster muted loop> element: a real paused first frame
// for free, no third party, no cookies, no chrome to suppress, and most of this
// file deleted.

import { useCallback, useEffect, useRef, useState } from "react";

const HOST = "https://www.youtube-nocookie.com";
// PlayerState from the IFrame API's enum. PLAYING is the only state the frame is
// ever shown in — not 3 (BUFFERING), which is still a black rectangle, and not 2
// (PAUSED), which wears the title bar.
const PLAYING = 1;
const ENDED = 0;

// `controls` and `mute` are what differ between the two modes: the ambient film
// has to be silent and bare, a deliberate press gets a real player.
const params = ({ id, start, ambient, origin }) =>
  new URLSearchParams({
    autoplay: "1",
    mute: ambient ? "1" : "0",
    controls: ambient ? "0" : "1",
    // loop needs `playlist` set to the same id — a single-video loop is a
    // one-item playlist as far as the embed API is concerned.
    ...(ambient ? { loop: "1", playlist: id, disablekb: "1", fs: "0" } : {}),
    rel: "0", // No end-screen or sidebar of other channels' videos.
    iv_load_policy: "3", // No annotation cards.
    modestbranding: "1",
    playsinline: "1", // iOS: play in the band, don't hijack into fullscreen.
    // Opens the postMessage channel the player reports state on and takes
    // commands over. `origin` is the parent YouTube will accept them from.
    enablejsapi: "1",
    origin,
    ...(start ? { start: String(start) } : {}),
  });

export default function VideoFacade({ id, label = "Play video", start }) {
  // null until the effect below has read the environment, so the server render
  // and the first client paint agree: photograph only, nothing overlaid.
  //   "hover"  — a fine pointer: entering the band plays, leaving it pauses
  //   "scroll" — no hover (touch): plays while it is on screen
  //   "manual" — reduced motion: a play control, and nothing moves unasked
  const [mode, setMode] = useState(null);
  const [mounted, setMounted] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ambient, setAmbient] = useState(true);
  const [visible, setVisible] = useState(false);
  const host = useRef(null);
  // Whether the player has answered at all, which is what separates "playback was
  // refused" from "the state channel is broken". See the failsafe below.
  const heard = useRef(false);
  // Set once the film has started and been frozen at frame 0. Until then there is
  // nothing to play or pause, only something to wait for.
  const armed = useRef(false);
  // What the pointer currently asks for. Read at the moment of arming, so a hover
  // that lands during startup is not undone by the freeze that follows it.
  const wanted = useRef(false);
  // Set when the film has run out. Coming back to a finished film restarts it from
  // the top rather than resuming a frame short of the end.
  const ended = useRef(false);

  const send = useCallback(
    (func, args = []) =>
      host.current
        ?.querySelector("iframe")
        ?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), HOST),
    [],
  );

  // The single entry point for "the visitor is/is not on this band" — the hover
  // handlers and the touch observer both go through here, so restarting a finished
  // film and hiding the pause behind the fade only exist in one place.
  //
  // Pausing is what makes the player draw its title bar, so the frame is faded out
  // FIRST and paused once it is invisible: the overlay appears behind an opacity-0
  // element and is never seen. Arriving cancels a pending pause, so a pointer
  // crossing back out and in does not stop the film it just resumed.
  const idle = useRef(null);
  const wants = useCallback(
    (playing) => {
      wanted.current = playing;
      if (!armed.current) return;
      clearTimeout(idle.current);
      if (playing) {
        // Coming back to a film that has run out starts it over. Resuming would
        // otherwise mean playing the last few frames and stopping again.
        if (ended.current) {
          ended.current = false;
          send("seekTo", [start ?? 0, true]);
        }
        send("playVideo");
        // Visibility is NOT set here: the frame is still showing a PAUSED player,
        // title bar and all, until playback actually resumes. The PLAYING report
        // reveals it, the same way it does on the very first play.
        return;
      }
      setVisible(false);
      // Matches --dur-slow, the opacity transition on the frame below.
      idle.current = setTimeout(() => send("pauseVideo"), 400);
    },
    [send, start],
  );

  useEffect(() => () => clearTimeout(idle.current), []);

  useEffect(() => {
    const mq = (q) => window.matchMedia(q).matches;
    // Reduced motion outranks the other two: a film that starts because a pointer
    // crossed it is precisely the unasked-for motion this setting refuses. Those
    // users get the photograph and a control — invisible to everyone else, and the
    // only route to audio on the page.
    if (mq("(prefers-reduced-motion: reduce)")) return setMode("manual");
    setMode(mq("(hover: hover) and (pointer: fine)") ? "hover" : "scroll");
  }, []);

  // Mount on approach, not on arrival: the first frame has to be standing there
  // before the pointer gets to it, and starting the fetch a screen early is what
  // buys the time to freeze it. Still after first paint, so the poster's priority
  // fetch is not competing with the player's.
  useEffect(() => {
    if (!mode || mode === "manual" || mounted) return;
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMounted(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode, mounted]);

  // Touch: no pointer ever "enters" anything, so the band would rest on its first
  // frame and never move. On screen is the closest thing to intent there is.
  useEffect(() => {
    if (mode !== "scroll" || !mounted) return;
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => wants(e.isIntersecting),
      // Over half the band — enough that it is being looked at, rather than
      // clipped at the edge of the viewport during a fast scroll past.
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode, mounted, wants]);

  // The state channel. This is the same handshake the IFrame API script performs —
  // post {event:"listening"} into the frame and it posts its state changes back —
  // done directly so the band does not also have to download that script.
  //
  // Keyed to the frame's load, not to mounting it: there is nothing on the other
  // end to talk to before that, and the failsafe below has to be measuring a
  // player that is silent rather than a player that has not arrived yet.
  useEffect(() => {
    if (!loaded || !ambient) return;

    const onMessage = (e) => {
      if (e.origin !== HOST) return;
      heard.current = true;
      let data;
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return; // Not one of the player's JSON messages.
      }
      const state = data?.info?.playerState;

      // Running out is handled even though loop=1 is supposed to make it
      // impossible, because that parameter is not something to bet the band on: it
      // works by restarting a one-item playlist, and an embed that will not play in
      // playlist mode simply stops at the end instead. When it does stop, this puts
      // the film back at its opening frame immediately — both so a finished film
      // never rests on its last frame, and because ENDED is the cue for the replay
      // overlay and the grid of other channels' videos, which the seek pre-empts.
      if (state === ENDED) {
        ended.current = true;
        send("seekTo", [start ?? 0, true]);
        if (wanted.current) {
          ended.current = false;
          send("playVideo");
        } else {
          send("pauseVideo");
        }
        return;
      }

      if (state !== PLAYING) return;

      // The frame is shown ONLY while it is genuinely playing, and this is the
      // whole rule the component turns on. Every other player state — unstarted,
      // buffering, paused — draws the channel avatar, the title and the byline over
      // a black rectangle, and no parameter takes them off. So the poster holds the
      // band whenever the film is not running, including during the silent startup
      // below, and the visitor never sees a player that is not playing.
      if (wanted.current) setVisible(true);

      if (armed.current) return;
      armed.current = true;
      // Freeze at the top of the film — which is `start` when one is set, not 0,
      // or the resting frame would not be the frame the film is meant to open on.
      // Unless the pointer is already here, in which case it was asking for
      // exactly what is now happening.
      if (!wanted.current) {
        send("pauseVideo");
        send("seekTo", [start ?? 0, true]);
      }
    };
    window.addEventListener("message", onMessage);

    // Repeated rather than sent once on the iframe's load event: the player
    // registers its own listener at some point during startup, and a handshake
    // that lands before that moment is simply dropped. Retrying until it answers
    // costs nothing and removes the timing question.
    const listen = () =>
      host.current
        ?.querySelector("iframe")
        ?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: `asap-${id}` }), HOST);
    listen();
    const beat = setInterval(listen, 300);

    // NOTE there is deliberately no failsafe reveal here, unlike <Reveal>'s. If the
    // player never reports PLAYING — the state channel changed under us, or playback
    // was refused by a data-saver mode or a per-site block — the band keeps its
    // poster and nothing moves. Showing the frame on a timer instead would put
    // exactly the wrong thing on the page: a black rectangle wearing the channel
    // avatar, the title, a play button and the watermark, none of which can even be
    // clicked through pointer-events:none. A still that does not animate is a far
    // better failure than a dead player.
    return () => {
      window.removeEventListener("message", onMessage);
      clearInterval(beat);
    };
  }, [loaded, ambient, id, start, send]);

  const onHover = (playing) => (mode === "hover" ? () => wants(playing) : undefined);

  return (
    // z-10 puts this layer over the photograph, the scrim AND the figcaption. The
    // caption has said its piece by the time anything is playing, and the player
    // occupies the same strip.
    <div
      ref={host}
      onPointerEnter={onHover(true)}
      onPointerLeave={onHover(false)}
      // Keyboard parity for the hover trigger: focus reaching the band is the
      // no-pointer equivalent of moving onto it. tabIndex -1 so it is reachable
      // programmatically and by focus passing through, without adding a tab stop
      // that promises an interaction it does not have.
      onFocus={onHover(true)}
      onBlur={onHover(false)}
      tabIndex={-1}
      className="absolute inset-0 z-10"
    >
      {mounted ? (
        <iframe
          src={`${HOST}/embed/${id}?${params({
            id,
            start,
            ambient,
            origin: window.location.origin,
          })}`}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => {
            setLoaded(true);
            // Ambient waits for PLAYING before it shows anything (above). A
            // deliberate press does not: the player — spinner, controls and all —
            // is what was asked for, so it shows as soon as it is there.
            if (!ambient) setVisible(true);
          }}
          // pointer-events-none only while ambient — it is what keeps every
          // hover-triggered overlay from ever appearing. A deliberate press means a
          // real player, which needs its controls to be clickable.
          className={`absolute inset-0 h-full w-full border-0 transition-opacity duration-[var(--dur-slow)] ${
            visible ? "opacity-100" : "opacity-0"
          } ${ambient ? "pointer-events-none" : ""}`}
        />
      ) : null}

      {/* Reduced motion only. Same square as the accent blocks elsewhere, and it
          mounts the player WITH sound and controls, because a press is a
          deliberate "I want to watch this" rather than an ambient background. */}
      {mode === "manual" && !mounted ? (
        <button
          type="button"
          aria-label={label}
          onClick={() => {
            setAmbient(false);
            setMounted(true);
          }}
          // The focus ring is set explicitly to teal rather than left to
          // --color-focus, which resolves to forest-900 on the light theme and
          // would be an invisible dark ring on a dark photograph. Same reason the
          // caption uses the fixed palette scale over the semantic tokens.
          className="absolute inset-0 grid place-items-center bg-transparent transition-colors duration-[var(--dur-fast)] hover:bg-[rgba(7,44,44,0.22)] focus-visible:outline-teal-400"
        >
          <span className="flex h-14 w-14 items-center justify-center bg-lime-300 text-forest-900 sm:h-[4.5rem] sm:w-[4.5rem]">
            {/* Filled triangle, nudged right of centre so it reads as optically
                centred in the square rather than mathematically so. */}
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M9 5.5l10 6.5-10 6.5z" />
            </svg>
          </span>
        </button>
      ) : null}
    </div>
  );
}
