import Link from "next/link";
import Icon from "@/components/ui/Icon";

export default function NotFound() {
  return (
    <section data-theme="dark" className="bg-bg">
      <div className="container-max flex min-h-[60vh] flex-col justify-center py-20">
        <p className="eyebrow text-accent">404</p>
        <h1 className="mt-3 max-w-2xl text-display font-medium text-ink">This page took off without us.</h1>
        <p className="mt-4 max-w-measure text-body-lg text-muted">
          The page you&apos;re after isn&apos;t here — but a search never ends on a dead end. Find your part, or request a quote and we&apos;ll source it.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">Back to home <Icon name="arrow" size={16} /></Link>
          <Link href="/instant-rfq" className="btn btn-ghost" data-theme="dark">Submit an RFQ</Link>
        </div>
      </div>
    </section>
  );
}
