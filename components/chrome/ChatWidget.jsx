"use client";

// Live-chat launcher (§2 <ChatWidget>). Bolt is the assistant persona. Opens
// with a name prompt, as on the live site. Placeholder conversation surface —
// provider wiring is Phase 2.
import { useState } from "react";
import Icon from "@/components/ui/Icon";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [started, setStarted] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-sticky flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[min(84vw,20rem)] border border-border-strong bg-surface-raised shadow-lg" role="dialog" aria-label="Chat with Bolt">
          <div data-theme="dark" className="flex items-center justify-between bg-bg px-4 py-3">
            <span className="text-subhead font-medium text-ink">Chat with Bolt</span>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="text-muted hover:text-ink"><Icon name="close" size={16} /></button>
          </div>
          <div className="p-4">
            {!started ? (
              <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) setStarted(true); }} className="grid gap-3">
                <p className="text-body-sm text-muted">I&apos;m Bolt, ASAP&apos;s sourcing assistant. Before we get started, may I know your name?</p>
                <label className="sr-only" htmlFor="chat-name">Your name</label>
                <input id="chat-name" className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                <button type="submit" className="btn btn-primary w-full">Start chat</button>
              </form>
            ) : (
              <div className="grid gap-2 text-body-sm">
                <p className="text-ink">Thanks {name} — I&apos;m pulling in an account manager now. For the fastest response, submit an RFQ and we&apos;ll quote within 15 minutes.</p>
                <p className="text-muted">Typically replies in a few minutes.</p>
              </div>
            )}
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Minimize chat" : "Chat with Bolt"}
        data-theme="dark"
        className="flex h-[48px] w-[48px] items-center justify-center border border-cream-100/30 bg-bg text-ink shadow-lg transition-colors hover:text-accent"
      >
        <Icon name={open ? "close" : "mail"} size={20} />
      </button>
    </div>
  );
}
