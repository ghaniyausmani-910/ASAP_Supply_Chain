import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { sidebarLists, sidebarCredentials } from "@/lib/data/sidebar";

// Inner-page right rail (§2 <PageSidebar>): reusable link lists + credential
// block. Sticky within its column on desktop. `credentials={false}` drops the
// dark cert block — the shared <CertBadges> strip below already carries those
// marks on every inner page.
export default function PageSidebar({ credentials = true }) {
  return (
    <aside className="grid gap-8 lg:sticky lg:top-[168px] lg:self-start" aria-label="Sidebar">
      {sidebarLists.map((list) => (
        <section key={list.title} aria-labelledby={`sb-${list.title}`}>
          <h2 id={`sb-${list.title}`} className="border-b border-border-strong pb-2 text-subhead font-medium text-ink">
            {list.title}
          </h2>
          <ul className="mt-2 grid grid-cols-1 gap-x-4">
            {list.items.map((item) => (
              <li key={item.label}>
                <Link href={item.href} className="block border-b border-border py-2 text-body-sm text-muted hover:text-accent">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {credentials ? (
        <section data-theme="dark" className="bg-bg p-5" aria-labelledby="sb-creds">
          <h2 id="sb-creds" className="text-subhead font-medium text-ink">{sidebarCredentials.title}</h2>
          <ul className="mt-3 grid gap-2">
            {sidebarCredentials.items.map((c) => (
              <li key={c} className="flex items-center gap-2 text-body-sm text-muted">
                <Icon name="check" size={15} className="shrink-0 text-accent" /> {c}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </aside>
  );
}
