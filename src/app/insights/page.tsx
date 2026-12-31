import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { getAllBlogPosts } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Technology Insights | Karvion Technologies",
  description: "Engineering perspectives, security research summaries, and architectural insights from Karvion Technologies.",
  path: "/insights/",
});

const RESEARCH_THEMES = [
  {
    area: "API & Authorization Security",
    note: "Object-level authorization enforcement, sliding-window Redis throttling, and cryptographic webhook verification across multi-tenant backends.",
    href: "/services/api-security/",
    label: "API Security Testing",
  },
  {
    area: "Database & Game Server Scalability",
    note: "PostgreSQL query profiling, zero-downtime migrations, and authoritative server state design for multiplayer and tournament systems.",
    href: "/services/game-backend-development/",
    label: "Game Backend Engineering",
  },
  {
    area: "Linux VPS & Container Operations",
    note: "Defense-in-depth Ubuntu/Debian server baselines combining key-only SSH, UFW, Docker bridge isolation, Nginx TLS 1.3, and Restic backups.",
    href: "/vps-cloud/",
    label: "VPS & Cloud Hub",
  },
];

export default async function InsightsPage() {
  await ensurePublicCmsHydrated();
  const allPosts = getAllBlogPosts();
  const researchPosts = allPosts.filter((p) => p.contentType !== "Tutorial");
  const posts = researchPosts.length > 0 ? researchPosts : allPosts;

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Industry & Technical Insights"
        title="Insights &"
        accentTitle="research"
        description="Curated architecture notes, security practices, and engineering research."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Insights", path: "/insights/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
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

        <section className="space-y-4">
          <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2">
            <Compass className="w-3.5 h-3.5" /> Core Research Focus Areas
          </div>
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {RESEARCH_THEMES.map((item) => (
              <StaggerItem key={item.area}>
              <div className="liquid-glass card-elevate rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4 h-full">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-white mb-2">{item.area}</h2>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{item.note}</p>
                </div>
                <Link href={item.href} className="inline-flex items-center gap-1 text-xs font-mono-tech text-[#89AACC] hover:underline">
                  {item.label} <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Engineering Notes &amp; Security Briefings</h2>
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {posts.map((p) => (
              <StaggerItem key={p.slug}>
              <Link href={`/blog/${p.slug}/`} className="liquid-glass card-elevate rounded-2xl overflow-hidden border border-white/10 group flex flex-col h-full">
                {p.imageUrl ? (
                  <div className="h-44 bg-[#0b0d12] overflow-hidden border-b border-white/10">
                    <img
                      src={p.imageUrl.startsWith("/images/projects/") ? `${p.imageUrl}?v=2` : p.imageUrl}
                      alt={p.imageAlt || `${p.title} visual`}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                ) : null}
                <div className="p-6">
                  <div className="text-[11px] font-mono-tech text-[#89AACC] mb-2">{p.category} · {p.contentType}</div>
                  <h3 className="text-xl font-semibold tracking-tight text-white mb-2 group-hover:text-[#89AACC] transition-colors">{p.title}</h3>
                  <p className="text-xs text-neutral-300 leading-relaxed">{p.excerpt}</p>
                </div>
              </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      </div>
    </div>
  );
}
