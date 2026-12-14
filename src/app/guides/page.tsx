import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getAllBlogPosts } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Technical Guides & Tutorials | Karvion Technologies",
  description: "Hands-on guides covering penetration testing scope, secure REST APIs, RAG AI systems, and Ubuntu VPS Docker deployments.",
  path: "/guides/",
});

export default function GuidesPage() {
  const allPosts = getAllBlogPosts();
  const tutorialPosts = allPosts.filter((p) => p.contentType === "Tutorial" || p.contentType === "Technical Guide");
  const posts = tutorialPosts.length > 0 ? tutorialPosts : allPosts;

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// TECHNICAL GUIDES"
        title="Practical"
        accentTitle="guides"
        description="Step-by-step engineering guides for security testing, API design, AI pipelines, and Linux server operations."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <Link href="/docs/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Documentation Portal
            </Link>
            <Link href="/knowledge-base/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Client Knowledge Base
            </Link>
            <Link href="/glossary/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Technical Glossary
            </Link>
          </div>
          <Link href="/blog/" className="font-mono-tech text-[#89AACC] hover:underline">
            All Blog Articles →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}/`} className="liquid-glass rounded-3xl p-6 border border-white/10 hover:border-white/25">
              <div className="text-[11px] font-mono-tech text-[#89AACC] mb-2">{p.category} · {p.readingTime}</div>
              <h2 className="text-xl font-display italic text-white mb-2">{p.title}</h2>
              <p className="text-xs text-neutral-300">{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
