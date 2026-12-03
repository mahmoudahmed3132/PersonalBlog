import fs from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { formatDate, getBlogPost, getBlogSlugs } from "@/lib/blog";
import { siteConfig } from "@/lib/site-config";

/**
 * Per-post share card at /blog/<slug>/og.png, rendered once at build time: the
 * hero's paper and ink, the ink portrait on the right, the title in Newsreader.
 * A route handler rather than the opengraph-image convention because the static
 * export writes that one without a file extension, and GitHub Pages would serve
 * it as application/octet-stream, which LinkedIn and X refuse.
 */
export const dynamic = "force-static";
const OG_SIZE = { width: 1200, height: 630 };

export function generateStaticParams() {
  return getBlogSlugs().map((slug) => ({ slug }));
}

const PAPER = "#f2ede2";
const INK = "#141210";
const SEAL = "#b8321f";

/** Google serves TTF when no browser user agent is sent, which is what Satori needs. */
async function loadFont(weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await fetch(`https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@72,${weight}`).then((r) => r.text());
    const url = /src: url\((.+?)\) format\('(?:truetype|opentype)'\)/.exec(css)?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null; // Offline build: fall back to the default sans rather than failing the export.
  }
}

async function subjectDataUrl() {
  try {
    const file = await fs.readFile(path.join(process.cwd(), "public/hero/layer-1-subject.png"));
    return `data:image/png;base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  const [font, subject] = await Promise.all([loadFont(500), subjectDataUrl()]);
  const titleSize = post.title.length > 70 ? 54 : post.title.length > 45 ? 62 : 72;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, color: INK, position: "relative" }}>
        {subject ? (
          // The art is 2400×1350 with the figure near x=58%; scale and crop so he stands in the right third.
          // Satori renders plain <img>; next/image doesn't apply inside ImageResponse.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={subject}
            alt=""
            width={1600}
            height={900}
            style={{ position: "absolute", left: 40, top: -175 }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(90deg, ${PAPER} 0%, ${PAPER} 52%, rgba(242,237,226,0.7) 60%, rgba(242,237,226,0) 72%)`,
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", width: 780, position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, fontFamily: "sans-serif" }}>
            <div
              style={{
                display: "flex",
                width: 40,
                height: 40,
                background: SEAL,
                borderRadius: 4,
                transform: "rotate(-4deg)",
              }}
            />
            <span style={{ fontWeight: 600 }}>{siteConfig.name}</span>
          </div>
          <div style={{ display: "flex", fontFamily: font ? "Newsreader" : "sans-serif", fontSize: titleSize, lineHeight: 1.08, letterSpacing: "-0.02em" }}>
            {post.title}
          </div>
          <div style={{ display: "flex", gap: 18, fontSize: 22, color: "#6f675b", fontFamily: "sans-serif" }}>
            <span>{formatDate(post.publishedAt)}</span>
            <span>·</span>
            <span>{post.readingTime}</span>
            {post.attack.length ? <span>·</span> : null}
            {post.attack.length ? <span style={{ color: SEAL }}>{post.attack.join("  ")}</span> : null}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: font ? [{ name: "Newsreader", data: font, weight: 500, style: "normal" }] : undefined,
    },
  );
}
