"use client";

// NIIN lookup landing (§6) — educational copy + a decoder search + a flat code
// grid. The audit flags NIIN pages as consolidation candidates; this is the
// canonical, search-first version.
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { useRouter } from "next/navigation";
import { niinLookup } from "@/lib/data/taxonomy";

export default function LookupLanding() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const go = (e) => {
    e.preventDefault();
    if (code.trim()) router.push(`/rfq/search?type=NSN&partno=${encodeURIComponent(code.trim())}`);
  };
  return (
    <div>
      <p className="max-w-measure text-body text-muted">{niinLookup.intro}</p>

      <form onSubmit={go} className="field-group mt-6 max-w-xl items-stretch">
        <label className="sr-only" htmlFor="niin-decode">Decode a NIIN</label>
        <input id="niin-decode" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter a 9-digit NIIN…" className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-body text-ink placeholder:text-muted focus:outline-none" />
        <button className="btn btn-primary shrink-0">Decode <Icon name="arrow" size={16} /></button>
      </form>

      <div className="mt-10">
        <h2 className="border-b border-border-strong pb-2 text-h3 font-medium text-ink">Browse NIIN codes</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
          {niinLookup.codes.map((c) => (
            <li key={c.value}>
              <Link href={c.href} className="block border-b border-border py-2 font-mono text-body-sm text-muted hover:text-accent">{c.display}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
