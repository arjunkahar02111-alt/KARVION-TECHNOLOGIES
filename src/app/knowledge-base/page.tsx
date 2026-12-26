import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Knowledge Base & Client Guides | Karvion Technologies",
  description: "Onboarding guides, security testing authorization steps, API integration notes, and support documentation.",
  path: "/knowledge-base/",
});

export default function KnowledgeBasePage() {
  const sections = [
    {
      title: "Project Onboarding & Scoping",
      summary: "How we move from initial business goals to an actionable technical specification and milestone schedule.",
      items: [
        "Preparing requirements for a fixed-price or retainer quotation",
        "NDA & intellectual property ownership workflow upon milestone acceptance",
        "Communication channels, staging previews & milestone review cadence",
      ],
      href: "/how-we-work/",
      cta: "7-Step Delivery Lifecycle",
    },
    {
      title: "Cybersecurity Testing Authorization",
      summary: "Mandatory legal and operational preparation required before any active security testing or binary analysis.",
      items: [
        "Written permission & signed Rules of Engagement (RoE) requirements",
        "Defining in-scope domains, IPs, test accounts, and staging environments",
        "Severity triage, concrete remediation guidance & verification re-testing",
      ],
      href: "/service-agreement/",
      cta: "Service & Authorization Policy",
    },
    {
      title: "Support, VPS Ops & Maintenance",
      summary: "Ongoing infrastructure care, ticket escalation, and post-launch enhancement workflows for live systems.",
      items: [
        "Opening a support ticket with reference tracking and severity triage",
        "Reporting VPS, Nginx TLS, database, or deployment incidents",
        "Planning post-launch feature iterations and dependency patching",
      ],
      href: "/support/",
      cta: "Open Support Center",
    },
  ];

  const quickArticles = [
    {
      title: "Production LLM Gateways: Prompt Injection & Token Budgets",
      href: "/blog/production-llm-gateways-prompt-injection-defense-and-token-budgeting/",
    },
    {
      title: "Zero-Trust Webhooks & Idempotent Payment Pipelines",
      href: "/blog/zero-trust-webhook-verification-and-idempotent-payment-pipelines/",
    },
    {
      title: "OWASP API Security Top 10: BOLA, SSRF & Token Hygiene",
      href: "/blog/owasp-api-security-top-10-preventing-bola-ssrf-and-token-abuse/",
    },
    {
      title: "Authoritative Game Backends: Matchmaking & Leaderboards",
      href: "/blog/building-authoritative-game-backends-matchmaking-and-leaderboards/",
    },
    {
      title: "Linux VPS Hardening Checklist: SSH, UFW & Restic",
      href: "/blog/linux-vps-hardening-checklist-ssh-ufw-fail2ban-and-restic-backups/",
    },
    {
      title: "PostgreSQL Indexing & Zero-Downtime Migrations",
      href: "/blog/postgresql-query-optimization-indexing-and-zero-downtime-migrations/",
    },
    {
      title: "What Is Penetration Testing? Scope & Authorization",
      href: "/blog/what-is-penetration-testing-authorized-security-guide/",
    },
    {
      title: "Designing Secure REST APIs: Auth & Rate Limiting",
      href: "/blog/designing-secure-rest-apis-rate-limiting-auth/",
    },
  ];

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Knowledge Base"
        title="Client"
        accentTitle="knowledge base"
        description="Structured documentation on onboarding, authorized security testing, and ongoing technical support."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Knowledge Base", path: "/knowledge-base/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sections.map((sec) => (
            <div key={sec.title} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <h2 className="text-xl font-semibold tracking-tight text-white">{sec.title}</h2>
                <p className="text-xs text-neutral-400 leading-relaxed">{sec.summary}</p>
                <ul className="space-y-2 text-xs text-neutral-300">
                  {sec.items.map((it) => (
                    <li key={it} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#89AACC] shrink-0 mt-0.5" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link href={sec.href} className="pt-2 text-xs font-mono-tech text-[#89AACC] hover:underline inline-flex items-center gap-1">
                {sec.cta} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#89AACC]" /> Recommended Engineering Guides
            </h2>
            <div className="flex flex-wrap gap-3 text-xs font-mono-tech">
              <Link href="/guides/" className="text-[#89AACC] hover:underline">
                All Guides →
              </Link>
              <Link href="/docs/" className="text-neutral-300 hover:text-white">
                Docs Portal →
              </Link>
              <Link href="/faq/" className="text-neutral-300 hover:text-white">
                FAQ →
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {quickArticles.map((art) => (
              <Link
                key={art.href}
                href={art.href}
                className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 flex items-center justify-between gap-3 text-xs sm:text-sm text-white"
              >
                <span>{art.title}</span>
                <ArrowRight className="w-4 h-4 text-[#89AACC] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
