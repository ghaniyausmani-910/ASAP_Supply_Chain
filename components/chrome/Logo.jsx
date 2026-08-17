import Link from "next/link";

// Wordmark — a forest square monogram + tracked wordmark. Zero radius.
export default function Logo({ className = "" }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="ASAP Supply Chain — home">
      <span className="flex h-[36px] w-[36px] items-center justify-center bg-accent text-on-accent transition-colors group-hover:bg-ink group-hover:text-bg">
        <span className="text-[13px] font-medium leading-none tracking-tight">ASAP</span>
      </span>
      <span className="flex flex-col leading-none">
        <span className="whitespace-nowrap text-[15px] font-medium tracking-heading text-ink">Supply Chain</span>
        <span className="hidden whitespace-nowrap text-[10px] uppercase tracking-wide text-muted sm:block">an ASAP Semiconductor site</span>
      </span>
    </Link>
  );
}
