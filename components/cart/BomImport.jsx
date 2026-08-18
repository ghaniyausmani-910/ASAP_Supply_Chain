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
  const { items, addItem, removeItems, updateItem } = useCart();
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
      setStatus({ kind: "error", fileName: file.name, reason: "That file is over 2 MB, too large for a parts list." });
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
    // What the cart held before this file landed, so "remove file" can undo the
    // import exactly: lines the file created get dropped, lines it merged into
    // (addItem folds duplicates by adding quantities) get their old qty back.
    // Hand-typed lines and an earlier file's lines are never touched.
    const prior = new Map(items.map((i) => [i.partNumber.toLowerCase(), i]));
    valid.forEach((r) => {
      addItem({
        partNumber: r.partNumber,
        // Trust the manufacturer in the file; fall back to the part's primary
        // source so the line lands with a real choice already made.
        manufacturer: r.manufacturer || manufacturersForPart(r.partNumber)[0] || "",
        description: r.description,
        qty: r.quantity,
        source: file.name,
      });
    });
    const touched = [...new Set(valid.map((r) => r.partNumber.trim().toLowerCase()))];
    track("bom_import", { method: "cart", lines: valid.length });
    setStatus({
      kind: "imported",
      fileName: file.name,
      added: valid.length,
      skipped: rows.length - valid.length,
      revert: {
        created: touched.filter((k) => !prior.has(k)),
        merged: touched.filter((k) => prior.has(k)).map((k) => ({ partNumber: prior.get(k).partNumber, qty: prior.get(k).qty })),
      },
    });
  };

  // Undo the last import in one click — a wrong file otherwise costs the buyer
  // one removal per line. Tolerant of edits made since: removeItems/updateItem
  // simply skip lines that are already gone.
  const removeImport = () => {
    if (!status?.revert) return;
    const { created, merged } = status.revert;
    removeItems(created);
    merged.forEach(({ partNumber, qty }) => updateItem(partNumber, { qty }));
    track("bom_import_removed", { method: "cart", lines: created.length });
    setStatus({ kind: "reverted", fileName: status.fileName });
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
            <p className="mt-0.5 text-body-sm text-muted">Drop a CSV or TXT here. Every row becomes a line below.</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {status?.kind === "imported" && (
            <span className="inline-flex h-[36px] items-center gap-2 border border-border-control bg-surface pl-3 pr-1 text-body-sm text-ink">
              <span className="max-w-[200px] truncate font-mono">{status.fileName}</span>
              <button
                type="button"
                onClick={removeImport}
                aria-label={`Remove ${status.fileName} and its ${status.added} line${status.added === 1 ? "" : "s"}`}
                className="inline-flex h-[28px] w-[28px] items-center justify-center text-muted hover:text-accent"
              >
                <Icon name="close" size={14} />
              </button>
            </span>
          )}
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
          {/* Written to clear this column on one line — a receipt that wraps
              reads as a problem. That's the budget for every clause here: the
              skipped count carries no "(no part number)" gloss (the only reason
              a row is ever dropped) and the undo says "remove all" rather than
              repeating the count already in the first clause. */}
          <span>
            Added {status.added} line{status.added === 1 ? "" : "s"} from <span className="font-mono">{status.fileName}</span>
            {status.skipped > 0 && ` · ${status.skipped} skipped`}
            . Check each manufacturer, or{" "}
            <button type="button" onClick={removeImport} className="text-accent underline underline-offset-2 hover:no-underline">
              remove all
            </button>
            .
          </span>
        </p>
      )}

      {status?.kind === "reverted" && (
        <p className="mt-2 flex items-start gap-2 text-body-sm text-muted">
          <Icon name="check" size={15} className="mt-0.5 shrink-0 text-accent" />
          <span>
            Removed the lines from <span className="font-mono">{status.fileName}</span>. Anything you added by hand is still here.
          </span>
        </p>
      )}

      {status?.kind === "attachment" && (
        <p className="mt-2 flex items-start gap-2 text-body-sm text-muted">
          <Icon name="close" size={15} className="mt-0.5 shrink-0 text-accent" />
          <span>
            <span className="font-mono">{status.fileName}</span> can&apos;t be read in the browser. Send Excel and PDF lists
            through <Link href="/instant-rfq#bom" className="text-accent underline">the BOM upload page</Link> and we&apos;ll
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
