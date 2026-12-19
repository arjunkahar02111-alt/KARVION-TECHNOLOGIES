import { getAllBlogPosts, getSiteConfig } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { canonicalUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  await ensurePublicCmsHydrated();
  const cfg = getSiteConfig();
  const posts = getAllBlogPosts();

  const itemsXml = posts
    .map((post) => {
      const link = canonicalUrl(`/blog/${post.slug}/`);
      const pubDate = new Date(post.publishedAt || post.updatedAt || Date.now()).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <category>${escapeXml(post.category)}</category>
      <description>${escapeXml(post.excerpt || post.subtitle)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(cfg.companyName)} — Engineering &amp; Security Insights</title>
    <link>${escapeXml(canonicalUrl("/blog/"))}</link>
    <description>${escapeXml(cfg.tagline)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(canonicalUrl("/rss.xml"))}" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=900",
    },
  });
}
