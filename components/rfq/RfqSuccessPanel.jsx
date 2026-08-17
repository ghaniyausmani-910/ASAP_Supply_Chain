import Icon from "@/components/ui/Icon";
import Button from "@/components/ui/Button";

// Post-submit confirmation (§3 Flow A — <RfqSuccessPanel>): server reference
// (ASAP-XXXXXX) + the 15-minute SLA, shown as proof of receipt.
export default function RfqSuccessPanel({ reference, method = "rfq", onReset }) {
  return (
    <div data-theme="dark" className="bg-bg p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center bg-accent text-on-accent">
          <Icon name="check" size={22} />
        </span>
        <h3 className="text-h3 font-medium text-ink">Quote request received</h3>
      </div>

      <dl className="mt-6 border-t border-border">
        <div className="flex items-center justify-between gap-4 border-b border-border py-3">
          <dt className="eyebrow">Reference</dt>
          <dd className="font-mono text-body-lg text-ink">{reference}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-b border-border py-3">
          <dt className="eyebrow">Response SLA</dt>
          <dd className="text-body text-ink">Within 15 minutes · 24/7</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="eyebrow">Method</dt>
          <dd className="text-body capitalize text-ink">{method}</dd>
        </div>
      </dl>

      <p className="mt-5 max-w-measure text-body-sm text-muted">
        A dedicated account manager is preparing your quote now. Keep this reference for your records —
        we&apos;ve emailed a copy too. We never share your information.
      </p>

      {onReset ? (
        <button onClick={onReset} className="btn btn-ghost mt-6" data-theme="dark">
          Submit another request
        </button>
      ) : (
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href="/" variant="ghost">Back to home</Button>
          <Button href="/cart" variant="primary" withArrow>View RFQ cart</Button>
        </div>
      )}
    </div>
  );
}
