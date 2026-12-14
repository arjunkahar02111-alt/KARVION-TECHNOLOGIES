import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getAllBlogPosts } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Technology Insights | Karvion Technologies",
  description: "Engineering perspectives, security research summaries, and architectural insights from Karvion Technologies.",
  path: "/insights/",
});

export default function InsightsPage() {
  const allPosts = getAllBlogPosts();
  const researchPosts = allPosts.filter((p) => p.contentType !== "Tutorial");
  const posts = researchPosts.length > 0 ? researchPosts : allPosts;

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// INDUSTRY & TECHNICAL INSIGHTS"
        title="Insights &"
        accentTitle="research"
        description="Curated architecture notes, security practices, and engineering research."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <Link href="/security-center/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Security Knowledge Centre
            </Link>
            <Link href="/technologies/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Technologies Matrix
            </Link>
            <Link href="/case-studies/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Technical Case Studies
            </Link>
          </div>
          <Link href="/guides/" className="font-mono-tech text-[#89AACC] hover:underline">
            Step-by-Step Guides →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}/`} className="liquid-glass rounded-3xl p-6 border border-white/10 hover:border-white/25">
              <div className="text-[11px] font-mono-tech text-[#89AACC] mb-2">{p.category} · {p.contentType}</div>
              <h2 className="text-xl font-display italic text-white mb-2">{p.title}</h2>
              <p className="text-xs text-neutral-300">{p.excerpt}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
