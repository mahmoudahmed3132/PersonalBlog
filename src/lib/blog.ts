import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { assertTechnique } from "@/lib/attack";

const blogDirectory = path.join(process.cwd(), "content/blog");

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  /** MITRE ATT&CK technique IDs the post covers, e.g. "T1003.001". */
  attack: string[];
  /** Case File reference, e.g. "DE-2026-008": the post's place in publication order. */
  caseId: string;
  draft: boolean;
  readingTime: string;
  content: string;
  source?: string;
  canonicalUrl?: string;
  externalUrl?: string;
};

type Frontmatter = {
  title?: string;
  description?: string;
  publishedAt?: string;
  updatedAt?: string;
  tags?: string[];
  attack?: string[];
  draft?: boolean;
  source?: string;
  canonicalUrl?: string;
  externalUrl?: string;
};

function getReadingTime(content: string) {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

function requiredString(value: unknown, field: string, file: string) {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Missing required frontmatter field "${field}" in ${file}`);
  }

  return value;
}

export function getBlogSlugs() {
  if (!fs.existsSync(blogDirectory)) return [];

  return fs
    .readdirSync(blogDirectory)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

export function getBlogPost(slug: string): BlogPost {
  const post = readPost(slug);
  return { ...post, caseId: caseIds().get(slug) ?? "" };
}

function readPost(slug: string): Omit<BlogPost, "caseId"> {
  const filePath = path.join(blogDirectory, `${slug}.mdx`);
  const source = fs.readFileSync(filePath, "utf8");
  const { content, data } = matter(source);
  const frontmatter = data as Frontmatter;

  return {
    slug,
    title: requiredString(frontmatter.title, "title", filePath),
    description: requiredString(frontmatter.description, "description", filePath),
    publishedAt: requiredString(frontmatter.publishedAt, "publishedAt", filePath),
    updatedAt: frontmatter.updatedAt,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
    attack: Array.isArray(frontmatter.attack) ? frontmatter.attack.map((id) => assertTechnique(String(id), filePath)) : [],
    draft: Boolean(frontmatter.draft),
    readingTime: getReadingTime(content),
    content,
    source: frontmatter.source,
    canonicalUrl: frontmatter.canonicalUrl,
    externalUrl: frontmatter.externalUrl,
  };
}

/** Sequential IDs over every post (drafts included, so a published ID never shifts), oldest first. */
let caseIdCache: Map<string, string> | null = null;
function caseIds() {
  if (caseIdCache) return caseIdCache;
  const ordered = getBlogSlugs()
    .map((slug) => ({ slug, publishedAt: readPost(slug).publishedAt }))
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt) || a.slug.localeCompare(b.slug));
  caseIdCache = new Map(
    ordered.map((p, i) => [p.slug, `DE-${p.publishedAt.slice(0, 4)}-${String(i + 1).padStart(3, "0")}`]),
  );
  return caseIdCache;
}

/** Headings for the table of contents: every `## ` line outside code fences. */
export function getHeadings(content: string) {
  const headings: { id: string; text: string }[] = [];
  let fenced = false;
  for (const line of content.split("\n")) {
    if (line.trimStart().startsWith("```")) fenced = !fenced;
    if (fenced) continue;
    const match = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (match) {
      const text = match[1].replace(/[*_`]/g, "");
      headings.push({ id: slugify(text), text });
    }
  }
  return headings;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function getAllBlogPosts(options: { includeDrafts?: boolean } = {}) {
  return getBlogSlugs()
    .map(getBlogPost)
    .filter((post) => options.includeDrafts || !post.draft || process.env.NODE_ENV !== "production")
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

/** Medium mirrors are summaries only — send readers straight to the full article. */
export function postHref(post: Pick<BlogPost, "slug" | "externalUrl">) {
  return post.externalUrl ?? `/blog/${post.slug}`;
}
