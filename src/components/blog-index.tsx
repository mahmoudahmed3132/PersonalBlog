"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

export type IndexPost = {
  slug: string;
  title: string;
  href: string;
  external: boolean;
  publishedAt: string;
  date: string;
  caseId: string;
  attack: string[];
};

type Technique = { id: string; name: string; count: number };

/**
 * Year-grouped post list with an ATT&CK technique filter in the query string
 * (/blog?technique=T1003.001). The export is static, so filtering happens in
 * the browser; before hydration the full list renders.
 */
export function BlogIndex(props: { posts: IndexPost[]; techniques: Technique[] }) {
  return (
    <Suspense fallback={<BlogList {...props} technique={null} />}>
      <FilteredBlogList {...props} />
    </Suspense>
  );
}

function FilteredBlogList(props: { posts: IndexPost[]; techniques: Technique[] }) {
  const raw = useSearchParams().get("technique");
  const technique = props.techniques.some((t) => t.id === raw) ? raw : null;
  return <BlogList {...props} technique={technique} />;
}

function BlogList({ posts, techniques, technique }: { posts: IndexPost[]; techniques: Technique[]; technique: string | null }) {
  const visible = technique ? posts.filter((p) => p.attack.includes(technique)) : posts;
  const years = new Map<string, IndexPost[]>();
  for (const post of visible) {
    const year = post.publishedAt.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), post]);
  }

  return (
    <>
      {techniques.length ? (
        <nav className="mb-14 border-t border-rule pt-4" aria-label="Filter by ATT&CK technique">
          <p className="label mb-3">Filter by ATT&amp;CK technique</p>
          <ul className="flex flex-wrap gap-2">
            <li>
              <Link href="/blog" scroll={false} className="technique" aria-current={technique ? undefined : "true"}>
                All
              </Link>
            </li>
            {techniques.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/blog?technique=${t.id}`}
                  scroll={false}
                  className="technique"
                  aria-current={technique === t.id ? "true" : undefined}
                  title={t.name}
                >
                  <span className="technique-id">{t.id}</span>
                  <span>{t.name.split(": ").pop()}</span>
                  <span className="text-muted">{t.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="space-y-14">
        {[...years.entries()].map(([year, items]) => (
          <section key={year} aria-label={`Posts from ${year}`}>
            <h2 className="border-b border-border pb-3 font-sans text-sm tabular-nums text-muted">{year}</h2>
            <ul>
              {items.map((post) => {
                const content = (
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <span className="decoration-accent underline-offset-4 group-hover:underline">
                      <span className="casefile-only mr-3 font-mono text-xs text-muted">{post.caseId}</span>
                      <span className="font-medium">{post.title}</span>
                      {post.external ? <span className="text-muted"> ↗</span> : null}
                    </span>
                    <span className="flex shrink-0 items-baseline gap-3 text-sm tabular-nums text-muted">
                      {post.attack.length ? <span className="technique-id">{post.attack.join(" ")}</span> : null}
                      {post.date}
                    </span>
                  </div>
                );
                return (
                  <li key={post.slug} className="border-b border-border last:border-b-0">
                    {post.external ? (
                      <a href={post.href} className="group block py-4">
                        {content}
                      </a>
                    ) : (
                      <Link href={post.href} className="group block py-4">
                        {content}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {technique && !visible.length ? <p className="text-muted">No posts mapped to {technique} yet.</p> : null}
    </>
  );
}
