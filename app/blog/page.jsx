import Breadcrumbs from "@/components/chrome/Breadcrumbs";
import Reveal from "@/components/ui/Reveal";
import Band from "@/components/sections/Band";
import SplitHero from "@/components/sections/SplitHero";
import FeaturedPost from "@/components/blog/FeaturedPost";
import BlogGrid from "@/components/blog/BlogGrid";
import { blogPosts } from "@/lib/data/blog";

export const metadata = {
  title: "Blog — Aviation Procurement & Compliance",
  description:
    "Guides on RFQs, NSN/NIIN/CAGE codes, AOG events, obsolescence, and aerospace compliance from the ASAP Supply Chain team.",
};

// The listing leads with one article at full weight and drops the sticky rail:
// a right-hand column of search + categories + recent posts was competing with
// the articles for the same attention while pushing the grid into a narrow
// column. The category filter now sits inline above the grid, where it belongs.
export default function Page() {
  const [featured, ...rest] = blogPosts;

  return (
    <>
      <Breadcrumbs items={[{ label: "Blog" }]} />

      <SplitHero
        title="Procurement, compliance & parts intelligence"
        lede={
          <p>
            Practical guidance for procurement and MRO teams sourcing aviation, aerospace, and
            defense parts — written by the people who quote them.
          </p>
        }
      />

      {/* Not wrapped in <Band>: the lead's photograph bleeds to the top, bottom
          and left edges, so it carries its own sand band and its own padding. */}
      <FeaturedPost post={featured} />

      <Band tone="cream" aria-labelledby="all-articles">
        <Reveal variant="up">
          <h2 id="all-articles" className="text-balance text-h2 font-medium text-ink">
            All articles
          </h2>
        </Reveal>
        <div className="mt-10">
          <BlogGrid posts={rest} />
        </div>
      </Band>
    </>
  );
}
