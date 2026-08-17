"use client";

// Blog rail (§6 <BlogSidebar>): search-within-blog + categories + recent posts.
import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { blogCategories, blogPosts } from "@/lib/data/blog";

export default function BlogSidebar() {
  const [q, setQ] = useState("");
  return (
    <aside className="grid gap-8 lg:sticky lg:top-[168px] lg:self-start" aria-label="Blog sidebar">
      <div>
        <label className="sr-only" htmlFor="blog-search">Search the blog</label>
        <div className="field-group gap-2 px-3 py-2.5">
          <Icon name="search" size={16} className="text-muted" />
          <input id="blog-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the blog…" className="w-full bg-transparent text-body text-ink placeholder:text-muted focus:outline-none" />
        </div>
      </div>

      <section aria-labelledby="cats">
        <h2 id="cats" className="border-b border-border-strong pb-2 text-subhead font-medium text-ink">Categories</h2>
        <ul className="mt-2">
          {blogCategories.map((c) => (
            <li key={c}><span className="block border-b border-border py-2 text-body-sm text-muted">{c}</span></li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="recent">
        <h2 id="recent" className="border-b border-border-strong pb-2 text-subhead font-medium text-ink">Recent posts</h2>
        <ul className="mt-2 grid gap-3">
          {blogPosts.slice(0, 4).map((p) => (
            <li key={p.slug}>
              <Link href={`/blog/${p.slug}`} className="block text-body-sm text-muted hover:text-accent">{p.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
