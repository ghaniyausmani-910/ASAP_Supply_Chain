import Link from "next/link";
import Icon from "@/components/ui/Icon";

// `Home / …` trail (§2 <Breadcrumbs>). items: [{label, href?}]
export default function Breadcrumbs({ items = [] }) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-border">
      <ol className="container-max flex flex-wrap items-center gap-1.5 py-3 text-body-sm">
        <li>
          <Link href="/" className="text-muted hover:text-accent">Home</Link>
        </li>
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <Icon name="chevronRight" size={13} className="text-muted" />
            {item.href && i < items.length - 1 ? (
              <Link href={item.href} className="text-muted hover:text-accent">{item.label}</Link>
            ) : (
              <span className="text-ink" aria-current="page">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
