import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Rss } from "lucide-react";
import { NewsletterBox } from "@/components/NewsletterBox";
import { PageHeader } from "@/components/PageHeader";
import { BLOG_CATEGORIES } from "@/data/company";
import { getAllBlogPosts } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; subscribed?: string; unsubscribed?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasFilterOrState =
    typeof sp.q === "string" ||
    typeof sp.category === "string" ||
    typeof sp.subscribed === "string" ||
    typeof sp.unsubscribed === "string";

  return buildMetadata({
    title: "Blog & Engineering Insights | Karvion Technologies",
    description:
      "Original technical guides, cybersecurity tutorials, AI engineering notes, and DevOps architectures from Karvion Technologies.",
    path: "/blog/",
    ...(hasFilterOrState ? { noindex: true, follow: true, omitCanonical: true } : {}),
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; subscribed?: string; unsubscribed?: string }>;
}) {
  const sp = await searchParams;
  await ensureMongoHydrated();
  const activeCat = sp.category || "All";
  const q = (sp.q || "").trim().toLowerCase();
  const posts = getAllBlogPosts().filter((p) => {
    if (activeCat !== "All" && p.category !== activeCat) return false;
    if (q && !`${p.title} ${p.excerpt} ${p.tags.join(" ")}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// BLOG & KNOWLEDGE HUB"
        title="Engineering"
        accentTitle="insights"
        description="Technical guides, defensive security articles, AI architecture notes, and Linux/DevOps tutorials."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        {sp.subscribed === "1" ? (
          <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200">
            Subscription confirmed! You will receive Karvion Technologies engineering briefings.
          </div>
        ) : null}
        {sp.unsubscribed === "1" ? (
          <div className="p-4 rounded-2xl bg-white/5 border border-white/15 text-xs text-neutral-300">
            You have been unsubscribed from Karvion Technologies newsletter emails.
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/blog/"
              className={`px-3.5 py-1.5 rounded-full text-xs ${
                activeCat === "All" ? "bg-white text-black font-semibold" : "liquid-glass text-neutral-300"
              }`}
            >
              All Topics
            </Link>
            {BLOG_CATEGORIES.map((c) => (
              <Link
                key={c}
                href={`/blog/?category=${encodeURIComponent(c)}`}
                className={`px-3.5 py-1.5 rounded-full text-xs ${
                  activeCat === c ? "bg-white text-black font-semibold" : "liquid-glass text-neutral-300 hover:text-white"
                }`}
              >
                {c}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/guides/"
              className="inline-flex items-center px-3.5 py-1.5 rounded-full liquid-glass text-xs text-neutral-300 hover:text-white"
            >
              Guides
            </Link>
            <Link
              href="/insights/"
              className="inline-flex items-center px-3.5 py-1.5 rounded-full liquid-glass text-xs text-neutral-300 hover:text-white"
            >
              Insights
            </Link>
            <a
              href="/rss.xml"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-mono-tech text-[#89AACC] hover:text-white"
            >
              <Rss className="w-3.5 h-3.5" /> RSS Feed
            </a>
          </div>
        </div>

        {posts.length === 0 ? (
          <div className="liquid-glass rounded-3xl p-8 text-center text-sm text-neutral-400">
            No published articles in this category yet. Browse <Link href="/blog/" className="text-[#89AACC] underline">all articles</Link>.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}/`}
                className="liquid-glass rounded-3xl p-6 sm:p-7 border border-white/10 hover:border-white/25 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech uppercase text-neutral-400 mb-3">
                    <span className="text-[#89AACC]">
                      {post.category} · {post.contentType}
                    </span>
                    <span>{post.readingTime}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display italic text-white group-hover:text-[#89AACC] transition-colors mb-2">
                    {post.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-5">
                    {post.excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs text-neutral-400">
                  <span>{post.publishedAt}</span>
                  <span className="inline-flex items-center gap-1 text-white">
                    Read Article <ArrowUpRight className="w-3.5 h-3.5 text-[#89AACC]" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}

        <NewsletterBox />
      </div>
    </div>
  );
}
