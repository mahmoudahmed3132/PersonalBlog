import type { Metadata } from "next";
import { BlogIndex } from "@/components/blog-index";
import { PageHeader } from "@/components/ui";
import { techniqueName } from "@/lib/attack";
import { formatDate, getAllBlogPosts, postHref } from "@/lib/blog";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Technical notes on detection engineering, DFIR, cloud security, and security labs by Mahmoud Halim.",
};

export default function BlogPage() {
  const posts = getAllBlogPosts();
  const counts = new Map<string, number>();
  for (const post of posts) for (const id of post.attack) counts.set(id, (counts.get(id) ?? 0) + 1);
  const techniques = [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, count]) => ({ id, name: techniqueName(id), count }));

  return (
    <>
      <PageHeader
        title="Blog"
        description="Detection engineering, DFIR walkthroughs, and notes from the lab. Posts marked ↗ live on Medium."
      >
        <p className="mt-5 text-sm text-muted">
          Subscribe via{" "}
          <a href={`${siteConfig.url}/rss.xml`} className="link text-foreground">
            RSS
          </a>{" "}
          or follow on{" "}
          <a href={siteConfig.medium} className="link text-foreground">
            Medium
          </a>
          .
        </p>
      </PageHeader>

      <BlogIndex
        techniques={techniques}
        posts={posts.map((post) => ({
          slug: post.slug,
          title: post.title,
          href: postHref(post),
          external: Boolean(post.externalUrl),
          publishedAt: post.publishedAt,
          date: formatDate(post.publishedAt).replace(/,?\s*\d{4}$/, ""),
          caseId: post.caseId,
          attack: post.attack,
        }))}
      />
    </>
  );
}
