import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import BlogSidebar from "@/components/blog/BlogSidebar";
import Icon from "@/components/ui/Icon";
import { getPost, blogPosts } from "@/lib/data/blog";
import { site } from "@/lib/data/site";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default async function Page({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  return (
    <>
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
      <div className="container-max pb-10 pt-7 sm:pb-12 sm:pt-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-12">
          <article className="min-w-0 max-w-measure">
            <div className="flex items-center gap-3 text-micro uppercase tracking-label text-muted">
              <span className="text-accent">{post.category}</span>
              <span>{fmtDate(post.date)}</span>
              <span>· {post.readMinutes} min read</span>
            </div>
            <h1 className="mt-3 text-h1 font-medium text-ink">{post.title}</h1>
            <p className="mt-3 text-body-sm text-muted">By {post.author}</p>

            <div className="mt-8 grid gap-5">
              {post.body.map((para) => (
                <p key={para.slice(0, 24)} className="text-body-lg text-ink-soft">{para}</p>
              ))}
            </div>

            {/* Lead capture — high-intent posts no longer dead-end (§7.2.4) */}
            <div data-theme="dark" className="mt-10 bg-bg p-6">
              <h2 className="text-h3 font-medium text-ink">Ready to source a part?</h2>
              <p className="mt-2 max-w-measure text-body-sm text-muted">Submit an RFQ and get an interactive online quote within 15 minutes.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/instant-rfq" className="btn btn-primary">Submit an RFQ <Icon name="arrow" size={16} /></Link>
                <a href={site.phoneHref} className="btn btn-ghost" data-theme="dark">Call {site.phone}</a>
              </div>
            </div>
          </article>
          <BlogSidebar />
        </div>
      </div>
    </>
  );
}
