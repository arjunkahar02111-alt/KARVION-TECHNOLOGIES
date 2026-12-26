import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Technical Glossary & Topic Clusters | Karvion Technologies",
  description:
    "Clear engineering definitions across software architecture, databases, REST APIs, RAG AI systems, Docker DevOps, web performance, and authorized AppSec.",
  path: "/glossary/",
});

const TERMS = [
  {
    term: "Authorized Penetration Testing",
    category: "Application Security",
    definition:
      "Manual adversarial security assessment performed strictly with signed written permission and explicit Rules of Engagement from the system owner to verify exploitability, business impact, and remediation priorities.",
    href: "/services/penetration-testing/",
  },
  {
    term: "Broken Object Level Authorization (BOLA / IDOR)",
    category: "API Security",
    definition:
      "An API flaw where an authenticated user can read or modify another tenant's record simply by changing an ID parameter because server-side ownership and role checks are missing.",
    href: "/services/api-security/",
  },
  {
    term: "Retrieval-Augmented Generation (RAG)",
    category: "Applied AI",
    definition:
      "An AI architecture that retrieves verified passages from an indexed, role-filtered knowledge base before invoking a language model, reducing hallucinations and grounding responses in real company data.",
    href: "/services/ai-development/",
  },
  {
    term: "Multi-Tenant SaaS Architecture",
    category: "Software Engineering",
    definition:
      "A software design serving multiple customer organizations from shared infrastructure while strictly isolating each tenant's database rows, authentication sessions, API keys, and permissions.",
    href: "/services/saas-development/",
  },
  {
    term: "Reverse Proxy & TLS Termination",
    category: "Cloud & DevOps",
    definition:
      "A hardened edge tier such as Nginx or Caddy sitting in front of application containers to handle TLS 1.3 encryption, security headers, compression, rate limiting, and upstream routing.",
    href: "/vps-cloud/",
  },
  {
    term: "Authorized Reverse Engineering",
    category: "Software Interoperability",
    definition:
      "Static and dynamic binary, file-format, or protocol analysis conducted strictly on owned or legally authorized software for interoperability, legacy recovery, or defensive verification.",
    href: "/services/reverse-engineering/",
  },
  {
    term: "Expand-and-Contract Database Migration",
    category: "Database Engineering",
    definition:
      "A zero-downtime schema evolution pattern that introduces backward-compatible columns or tables, backfills data in throttled batches, switches application reads/writes atomically, and retires legacy fields safely.",
    href: "/services/database-development/",
  },
  {
    term: "Idempotent Webhook & Payment Pipeline",
    category: "Backend APIs",
    definition:
      "An event-processing workflow combining constant-time HMAC signature verification, timestamp replay bounds, and unique idempotency keys inside ACID database transactions so duplicate webhooks never double-charge or double-fulfill.",
    href: "/services/api-development/",
  },
  {
    term: "Incremental Static Regeneration (ISR)",
    category: "Web Performance",
    definition:
      "A Next.js caching strategy that serves pre-rendered HTML from edge caches with sub-100ms TTFB while revalidating pages in the background or immediately on CMS updates.",
    href: "/services/web-development/",
  },
  {
    term: "Core Web Vitals (LCP, INP, CLS)",
    category: "Web Engineering",
    definition:
      "Google's real-user performance signals measuring Largest Contentful Paint (loading speed), Interaction to Next Paint (UI responsiveness), and Cumulative Layout Shift (visual stability).",
    href: "/free-seo-tools/",
  },
  {
    term: "Sliding-Window Rate Limiting",
    category: "Infrastructure",
    definition:
      "A Redis-backed traffic control algorithm that tracks per-IP or per-token requests across rolling time buckets to prevent brute-force credential attacks and API quota exhaustion.",
    href: "/blog/designing-secure-rest-apis-rate-limiting-auth/",
  },
  {
    term: "Private Docker Bridge Isolation",
    category: "Linux Infrastructure",
    definition:
      "A container networking configuration where PostgreSQL, MongoDB, and Redis bind strictly to internal Docker networks rather than public 0.0.0.0 host ports, preventing direct internet exposure.",
    href: "/blog/linux-vps-hardening-checklist-ssh-ufw-fail2ban-and-restic-backups/",
  },
];

export default function GlossaryPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Technical Glossary & Topic Clusters"
        title="Engineering"
        accentTitle="glossary"
        description="Concise, factually accurate engineering definitions linking core software, database, AI, cloud, and security concepts to Karvion Technologies guides and services."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Glossary", path: "/glossary/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TERMS.map((t) => (
            <article key={t.term} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-mono-tech uppercase text-[#89AACC] mb-1.5">{t.category}</div>
                <h2 className="text-xl font-semibold tracking-tight text-white mb-2">{t.term}</h2>
                <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-4">{t.definition}</p>
              </div>
              <Link href={t.href} className="text-xs font-mono-tech text-[#89AACC] hover:underline inline-flex items-center gap-1">
                Explore Related Guide / Service <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          ))}
        </div>

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2">
              <BookOpen className="w-3.5 h-3.5" /> Deeper Engineering Reference
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Explore Full Technical Articles &amp; Guides</h2>
            <p className="text-xs text-neutral-300 max-w-2xl">
              Read hands-on architecture blueprints, PostgreSQL optimization tutorials, and HTTP security header guides in our Engineering Blog.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/guides/" className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]">
              Technical Guides
            </Link>
            <Link href="/blog/" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs">
              Browse All Articles
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
