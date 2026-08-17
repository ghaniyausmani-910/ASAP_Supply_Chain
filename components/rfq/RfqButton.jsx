"use client";

// Per-row / inline RFQ trigger — sends the user to /instant-rfq with the part
// carried in the query string, so the canonical form arrives pre-filled
// (§3 Flow A hand-off, no retype).
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { track } from "@/lib/analytics";

export function rfqHref(part) {
  if (!part) return "/instant-rfq";
  const params = new URLSearchParams();
  if (part.partNumber) params.set("partno", part.partNumber);
  if (part.manufacturer && part.manufacturer !== "Various") params.set("manufacturer", part.manufacturer);
  if (part.nsn) params.set("nsn", part.nsn);
  if (part.cage) params.set("cage", part.cage);
  if (part.quantity) params.set("qty", part.quantity);
  const qs = params.toString();
  return qs ? `/instant-rfq?${qs}` : "/instant-rfq";
}

export default function RfqButton({ part, size = "sm", full = false, children }) {
  return (
    <Link
      href={rfqHref(part)}
      onClick={() => track("rfq_start", { source: "row", partno: part?.partNumber })}
      className={`btn btn-primary ${size === "sm" ? "btn-sm" : ""} ${full ? "w-full" : ""}`}
      aria-label={part?.partNumber ? `Request a quote for ${part.partNumber}` : "Request a quote"}
    >
      {children || "RFQ"}
      <Icon name="arrow" size={15} />
    </Link>
  );
}
