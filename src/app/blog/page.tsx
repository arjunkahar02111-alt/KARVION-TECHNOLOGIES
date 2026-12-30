import type { Metadata } from "next";
import Link from "next/link";
import { BlogDirectoryClient } from "@/components/BlogDirectoryClient";
import { NewsletterBox } from "@/components/NewsletterBox";
import { PageHeader } from "@/components/PageHeader";
import { BLOG_CATEGORIES } from "@/data/company";
import { getAllBlogPosts } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; subscribed?: string; unsubscribed?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const hasSearchOrNotificationState =
    typeof sp.q === "string" ||
    typeof sp.subscribed === "string" ||
    typeof sp.unsubscribed === "string";

  // Category filter URLs (?category=...) and arbitrary query combinations canonicalize cleanly to /blog/
  // without mixing noindex + cross-page canonical. Search/notification states remain noindex.
  return buildMetadata({
    title: "Blog & Engineering Insights | Karvion Technologies",
    description:
      "Original technical guides, cybersecurity tutorials, AI engineering notes, and DevOps architectures from Karvion Technologies.",
    path: "/blog/",
    ...(hasSearchOrNotificationState ? { noindex: true, follow: true, omitCanonical: true } : {}),
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; subscribed?: string; unsubscribed?: string }>;
}) {
  const sp = await searchParams;
  await ensurePublicCmsHydrated();
  const initialCategory = typeof sp.category === "string" && sp.category.trim() ? sp.category.trim() : "All";
  const initialQuery = typeof sp.q === "string" ? sp.q.trim() : "";
  const hasNoindexState =
    typeof sp.q === "string" || typeof sp.subscribed === "string" || typeof sp.unsubscribed === "string";

  const posts = getAllBlogPosts();

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "KARVION TECHNOLOGIES Engineering & Security Blog",
    url: canonicalUrl("/blog/"),
    publisher: { "@id": ORGANIZATION_ID },
    blogPost: posts.slice(0, 12).map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      url: canonicalUrl(`/blog/${p.slug}/`),
      datePublished: p.publishedAt,
    })),
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      {!hasNoindexState ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }} />
      ) : null}
      <PageHeader
        eyebrow="Blog & Knowledge Hub"
        title="Engineering"
        accentTitle="insights"
        description="Technical guides, defensive security articles, AI architecture notes, and Linux/DevOps tutorials."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog/" },
        ]}
        omitStructuredData={hasNoindexState}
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

        <BlogDirectoryClient
          posts={posts}
          categories={BLOG_CATEGORIES}
          initialCategory={initialCategory}
          initialQuery={initialQuery}
        />

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Editorial Standards &amp; Engineering Coverage
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed max-w-3xl">
              Every technical publication on KARVION TECHNOLOGIES is written and reviewed by our systems, cloud, and application security engineers—focusing on reproducible production patterns, real failure modes, verified SQL/TypeScript/Nginx examples, and lawful defensive security governance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-neutral-300">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">API, Database &amp; SaaS Systems</h3>
              <p className="leading-relaxed">
                Zero-downtime PostgreSQL migrations, Zod runtime validation, idempotent payment webhooks, and authoritative game backends.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Applied AI &amp; Guardrails</h3>
              <p className="leading-relaxed">
                Citation-backed RAG architectures with pgvector, prompt-injection defense, SSRF-safe agent sandboxes, and tenant token ledgers.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Cloud, Linux VPS &amp; AppSec</h3>
              <p className="leading-relaxed">
                Ubuntu hardening checklists, Docker container isolation, Restic backups, OWASP API Top 10 defenses, and Next.js Core Web Vitals.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5 text-xs pt-1">
            <Link href="/services/penetration-testing/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:border-[#89AACC]">
              Penetration Testing Services
            </Link>
            <Link href="/services/api-development/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:border-[#89AACC]">
              API Development
            </Link>
            <Link href="/services/database-development/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:border-[#89AACC]">
              Database Engineering
            </Link>
            <Link href="/services/game-backend-development/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:border-[#89AACC]">
              Game Backend &amp; APIs
            </Link>
            <Link href="/vps-cloud/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:border-[#89AACC]">
              VPS &amp; Cloud Operations
            </Link>
          </div>
        </section>

        <NewsletterBox />
      </div>
    </div>
  );
}
