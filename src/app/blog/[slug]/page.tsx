import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { CodeBlock } from "@/components/code-block";
import { ReadingProgress, Toc } from "@/components/post-chrome";
import { TechniqueList } from "@/components/techniques";
import { assetPath } from "@/lib/asset-path";
import { TagList } from "@/components/ui";
import { formatDate, getAllBlogPosts, getBlogPost, getBlogSlugs, getHeadings, slugify } from "@/lib/blog";
import { siteConfig } from "@/lib/site-config";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const post = getBlogPost(slug);
    return {
      title: post.title,
      description: post.description,
      alternates: {
        canonical: post.canonicalUrl ?? `${siteConfig.url}/blog/${post.slug}`,
      },
      openGraph: {
        title: post.title,
        description: post.description,
        type: "article",
        publishedTime: post.publishedAt,
        tags: post.tags,
        images: [{ url: `${siteConfig.url}/blog/${post.slug}/og.png`, width: 1200, height: 630, alt: post.title }],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.description,
        images: [`${siteConfig.url}/blog/${post.slug}/og.png`],
      },
    };
  } catch {
    return {};
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const posts = getAllBlogPosts({ includeDrafts: process.env.NODE_ENV !== "production" });
  const index = posts.findIndex((item) => item.slug === slug);
  const post = posts[index];

  if (!post) notFound();

  const headings = getHeadings(post.content);
  const showToc = !post.externalUrl && headings.length >= 3;
  const newer = index > 0 ? posts[index - 1] : null;
  const older = index < posts.length - 1 ? posts[index + 1] : null;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    ...(post.updatedAt ? { dateModified: post.updatedAt } : {}),
    author: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    keywords: post.tags.join(", "),
    ...(post.canonicalUrl ? { isBasedOn: post.canonicalUrl } : {}),
  };

  return (
    <article id="article" className="relative mx-auto max-w-2xl">
      <ScriptJsonLd data={articleJsonLd} />
      {showToc ? <ReadingProgress targetId="article" /> : null}

      <nav className="mb-8" aria-label="Back to blog">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden />
          All posts
        </Link>
      </nav>

      <header className="border-b border-border pb-8">
        <p className="casefile-only mb-4 font-mono text-xs uppercase tracking-wider text-muted">
          <span className="text-foreground">{post.caseId}</span>
          <span className="mx-2">·</span>
          <span className="border border-current px-1.5 py-0.5">TLP:CLEAR</span>
          <span className="mx-2">·</span>
          {post.attack.length ? `${post.attack.length} technique${post.attack.length > 1 ? "s" : ""}` : "No technique mapped"}
        </p>
        <p className="text-sm text-muted">
          {formatDate(post.publishedAt)} · {post.readingTime}
          {post.source === "medium" ? " · via Medium" : ""}
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.1]">{post.title}</h1>
        <p className="mt-5 text-pretty text-lg leading-8 text-muted">{post.description}</p>
        {post.externalUrl ? (
          <a
            href={post.externalUrl}
            className="link mt-5 inline-flex items-center gap-1 text-sm font-medium"
          >
            Read original on Medium
            <ArrowUpRight className="size-3.5" aria-hidden />
          </a>
        ) : null}
        <div className="mt-6 space-y-4">
          <TechniqueList ids={post.attack} />
          <TagList tags={post.tags} />
        </div>
      </header>

      {showToc ? (
        <>
          {/* Wide screens: sticky contents in the left margin. */}
          <aside className="absolute right-full top-0 mr-10 hidden h-full w-44 xl:block" aria-label="Contents">
            <div className="sticky top-[calc(var(--header-h)+2.5rem)]">
              <p className="label mb-3">Contents</p>
              <Toc headings={headings} />
            </div>
          </aside>
          {/* Everything else: a collapsed list above the body. */}
          <details className="mt-8 border-b border-border pb-4 xl:hidden">
            <summary className="label cursor-pointer select-none text-foreground">Contents · {headings.length} sections</summary>
            <div className="mt-4">
              <Toc headings={headings} />
            </div>
          </details>
        </>
      ) : null}

      <div className="prose mt-8">
        <MDXRemote source={post.content} components={{ pre: CodeBlock, img: PostImage, h2: Heading2 }} />
      </div>

      {(newer || older) && (
        <nav
          className="mt-14 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-stretch sm:justify-between"
          aria-label="Post navigation"
        >
          {older ? (
            <Link
              href={`/blog/${older.slug}`}
              className="group flex-1 border border-border p-4 transition-colors hover:border-accent"
            >
              <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                <ArrowLeft className="size-3.5" aria-hidden /> Older
              </p>
              <p className="mt-1.5 text-sm font-medium leading-6 decoration-accent underline-offset-4 group-hover:underline">
                {older.title}
              </p>
            </Link>
          ) : (
            <div className="flex-1" />
          )}
          {newer ? (
            <Link
              href={`/blog/${newer.slug}`}
              className="group flex-1 border border-border p-4 text-right transition-colors hover:border-accent"
            >
              <p className="inline-flex items-center gap-1.5 text-xs text-muted">
                Newer <ArrowRight className="size-3.5" aria-hidden />
              </p>
              <p className="mt-1.5 text-sm font-medium leading-6 decoration-accent underline-offset-4 group-hover:underline">
                {newer.title}
              </p>
            </Link>
          ) : null}
        </nav>
      )}
    </article>
  );
}

/** Local images need the GitHub Pages base path; alt text doubles as the caption. */
function PostImage({ src, alt }: React.ComponentPropsWithoutRef<"img">) {
  const resolved = typeof src === "string" && src.startsWith("/") ? assetPath(src) : src;
  return (
    <span className="my-8 block">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={resolved} alt={alt ?? ""} loading="lazy" className="photo w-full" />
      {alt ? <span className="mt-2.5 block text-center text-xs text-muted">{alt}</span> : null}
    </span>
  );
}

/** h2 with the same id getHeadings() computes, so the contents links resolve. */
function Heading2({ children, ...rest }: React.ComponentPropsWithoutRef<"h2">) {
  return (
    <h2 id={slugify(textOf(children))} {...rest}>
      {children}
    </h2>
  );
}

function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object" && "props" in node) {
    return textOf((node as { props: { children?: React.ReactNode } }).props.children);
  }
  return "";
}

function ScriptJsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
