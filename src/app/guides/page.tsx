import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { getAllBlogPosts } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Technical Guides & Tutorials | Karvion Technologies",
  description: "Hands-on guides covering penetration testing scope, secure REST APIs, RAG AI systems, and Ubuntu VPS Docker deployments.",
  path: "/guides/",
});

const IMPLEMENTATION_TRACKS = [
  {
    track: "Track 01 · Authorized Security & AppSec",
    title: "Pre-Audit Preparation & Penetration Testing Governance",
    summary:
      "Establish written Rules of Engagement, isolate staging accounts, audit HTTP security headers, and remediate OWASP API Top 10 risks such as BOLA/IDOR.",
    checklist: [
      "Verify asset ownership and signed testing authorization",
      "Inspect CSP, HSTS, X-Frame-Options, and CORS policies",
      "Test role boundaries across tenant and admin endpoints",
    ],
    primaryLink: { label: "Read Penetration Testing Guide", href: "/blog/what-is-penetration-testing-authorized-security-guide/" },
    secondaryLink: { label: "Penetration Testing Services", href: "/services/penetration-testing/" },
  },
  {
    track: "Track 02 · REST APIs, Databases & Game Backends",
    title: "Production API Gateways, PostgreSQL Tuning & Authoritative Servers",
    summary:
      "Architect rate-limited JSON APIs, tune slow PostgreSQL/MongoDB indexes, and design tamper-resistant game backends, leaderboards, and tournament systems.",
    checklist: [
      "Enforce strict Zod/Pydantic request validation at API boundaries",
      "Use Redis sliding windows and EXPLAIN ANALYZE index profiling",
      "Keep economy mutations and match state validated server-side",
    ],
    primaryLink: { label: "Database Engineering", href: "/services/database-development/" },
    secondaryLink: { label: "Game Backend & APIs", href: "/services/game-backend-development/" },
  },
  {
    track: "Track 03 · Hardened Ubuntu VPS & DevOps",
    title: "Docker Network Isolation, Nginx TLS & Encrypted Restic Backups",
    summary:
      "Deploy Next.js and Node.js workloads onto hardened NVMe Linux VPS nodes with key-only SSH, UFW/Fail2ban, private database bridges, and automated restore drills.",
    checklist: [
      "Bind PostgreSQL, MongoDB, and Redis solely to private Docker networks",
      "Configure unattended security updates and health-checked rollouts",
      "Test encrypted off-site restores periodically on staging containers",
    ],
    primaryLink: { label: "Explore VPS & Cloud Hub", href: "/vps-cloud/" },
    secondaryLink: { label: "Ubuntu VPS Deployment Guide", href: "/blog/deploying-secure-nextjs-apps-ubuntu-vps-docker-nginx/" },
  },
  {
    track: "Track 04 · Grounded AI & Developer Utilities",
    title: "Citation-Backed RAG Systems & Browser-Native Diagnostics",
    summary:
      "Connect business documentation to OpenAI, Gemini, or Claude through pgvector RAG pipelines with confidence fallbacks, plus free HTTP/DNS/SEO inspectors.",
    checklist: [
      "Attach tenant and access-role metadata filters to vector chunks",
      "Surface source citations and human-team escalation pathways",
      "Validate headers, JWTs, and structured data with browser utilities",
    ],
    primaryLink: { label: "Explore Karvion AI Studio", href: "/products/karvion-ai-studio/" },
    secondaryLink: { label: "Karvion Developer Tools", href: "/products/karvion-developer-tools/" },
  },
];

export default async function GuidesPage() {
  await ensurePublicCmsHydrated();
  const allPosts = getAllBlogPosts();
  const tutorialPosts = allPosts.filter((p) => p.contentType === "Tutorial" || p.contentType === "Technical Guide");
  const posts = tutorialPosts.length > 0 ? tutorialPosts : allPosts;

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Technical Guides"
        title="Practical"
        accentTitle="guides"
        description="Step-by-step engineering guides for security testing, API design, database optimization, AI pipelines, and Linux server operations."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap gap-2">
            <Link href="/docs/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Documentation Portal
            </Link>
            <Link href="/knowledge-base/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Client Knowledge Base
            </Link>
            <Link href="/security-center/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Security Knowledge Centre
            </Link>
            <Link href="/glossary/" className="px-3.5 py-1.5 rounded-full liquid-glass text-neutral-300 hover:text-white">
              Technical Glossary
            </Link>
          </div>
          <Link href="/blog/" className="font-mono-tech text-[#89AACC] hover:underline">
            All Blog Articles →
          </Link>
        </div>

        <section className="space-y-5">
          <div>
            <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2 mb-1">
              <BookOpen className="w-3.5 h-3.5" /> Curated Engineering Blueprints
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              4 Core Implementation Tracks
            </h2>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {IMPLEMENTATION_TRACKS.map((tr) => (
              <StaggerItem key={tr.track}>
              <div className="liquid-glass card-elevate rounded-2xl p-6 sm:p-7 border border-white/10 space-y-4 flex flex-col justify-between h-full">
                <div className="space-y-3">
                  <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">{tr.track}</div>
                  <h3 className="text-xl font-semibold tracking-tight text-white">{tr.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{tr.summary}</p>
                  <ul className="space-y-1.5 pt-1">
                    {tr.checklist.map((c) => (
                      <li key={c} className="flex items-start gap-2 text-xs text-neutral-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3 text-xs">
                  <Link href={tr.primaryLink.href} className="inline-flex items-center gap-1 text-[#89AACC] hover:underline font-medium">
                    {tr.primaryLink.label} <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link href={tr.secondaryLink.href} className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
                    {tr.secondaryLink.label} <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        <section className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Published Technical Guides</h2>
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
                  <div className="text-[11px] font-mono-tech text-[#89AACC] mb-2">{p.category} · {p.readingTime}</div>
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
