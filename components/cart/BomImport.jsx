"use client";

// BOM import for the RFQ cart (§3 Flow D × Flow E). Deliberately NOT the full
// BOM flow: this one turns a parts list into cart LINES, so the file joins
// whatever the buyer typed by hand and the whole cart still submits as one RFQ.
// The standalone flow at /instant-rfq#bom stays the route for files a browser
// can't read (XLS/PDF), which need a human on our side.
//
// CSV/TXT is parsed in the browser — the file itself is never uploaded here.

import { useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import Icon from "@/components/ui/Icon";
import { isAttachment, parseBom } from "@/lib/bom-parse";
import { manufacturersForPart } from "@/lib/data/parts";
import { track } from "@/lib/analytics";

const MAX_BYTES = 2 * 1024 * 1024; // a parts list this size is a wrong file

export default function BomImport() {
  const { addItem } = useCart();
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState(null); // { kind, ...detail }

  const readFile = async (file) => {
    if (!file) return;
    if (isAttachment(file.name)) {
      setStatus({ kind: "attachment", fileName: file.name });
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus({ kind: "error", fileName: file.name, reason: "That file is over 2 MB — too large for a parts list." });
      return;
    }
    let rows;
    try {
      rows = parseBom(await file.text());
    } catch {
      rows = null;
    }
    if (!rows?.length) {
      setStatus({ kind: "error", fileName: file.name, reason: "We couldn't read any part numbers out of that file." });
      return;
    }
    const valid = rows.filter((r) => r.partNumber.trim());
    valid.forEach((r) => {
      addItem({
        partNumber: r.partNumber,
        // Trust the manufacturer in the file; fall back to the part's primary
        // source so the line lands with a real choice already made.
        manufacturer: r.manufacturer || manufacturersForPart(r.partNumber)[0] || "",
        description: r.description,
        qty: r.quantity,
      });
    });
    track("bom_import", { method: "cart", lines: valid.length });
    setStatus({ kind: "imported", fileName: file.name, added: valid.length, skipped: rows.length - valid.length });
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    readFile(e.dataTransfer.files?.[0]);
  };

  return (
    <div className="mb-5">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-wrap items-center justify-between gap-4 border border-dashed p-4 transition-colors ${dragging ? "border-accent bg-surface" : "border-border-control bg-surface-raised"}`}
      >
        <div className="flex min-w-0 items-start gap-3">
          <Icon name="upload" size={20} className="mt-0.5 shrink-0 text-accent" />
          <div className="min-w-0">
            <p className="text-body-sm font-medium text-ink">Have a BOM? Import it as cart lines.</p>
            <p className="mt-0.5 text-body-sm text-muted">Drop a CSV or TXT here — every row becomes a line below.</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept=".csv,.txt,.xls,.xlsx,.pdf"
            className="sr-only"
            onChange={(e) => { readFile(e.target.files?.[0]); e.target.value = ""; }}
          />
          <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-primary btn-sm">
            <Icon name="upload" size={15} /> Import BOM
          </button>
        </div>
      </div>

      {status?.kind === "imported" && (
        <p className="mt-2 flex items-start gap-2 text-body-sm text-muted">
          <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent" />
          <span>
            Added {status.added} line{status.added === 1 ? "" : "s"} from <span className="font-mono">{status.fileName}</span>
            {status.skipped > 0 && ` · ${status.skipped} row${status.skipped === 1 ? "" : "s"} skipped (no part number)`}
            . Check the manufacturer on each line before you submit.
          </span>
        </p>
      )}

      {status?.kind === "attachment" && (
        <p className="mt-2 flex items-start gap-2 text-body-sm text-muted">
          <Icon name="close" size={15} className="mt-0.5 shrink-0 text-accent" />
          <span>
            <span className="font-mono">{status.fileName}</span> can&apos;t be read in the browser. Send Excel and PDF lists
            through <Link href="/instant-rfq#bom" className="text-accent underline">the BOM upload page</Link> — we&apos;ll
            transcribe and quote them by hand.
          </span>
        </p>
      )}

      {status?.kind === "error" && (
        <p className="mt-2 flex items-start gap-2 text-body-sm text-muted">
          <Icon name="close" size={15} className="mt-0.5 shrink-0 text-accent" />
          <span>
            {status.reason} Give it a Part Number column (Manufacturer, Qty and Description are optional), or email it to{" "}
            <a href="mailto:sales@asap-supplychain.com" className="text-accent underline">sales@asap-supplychain.com</a> and
            we&apos;ll process it manually.
          </span>
        </p>
      )}
    </div>
  );
}
