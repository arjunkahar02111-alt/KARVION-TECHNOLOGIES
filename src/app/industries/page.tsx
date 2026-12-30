import Link from "next/link";
import { ArrowRight, CheckCircle2, Info, Layers } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { INDUSTRIES_LIST } from "@/data/company";
import { contactHref } from "@/lib/links";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Industries We Serve | Global Sectors | Karvion Technologies",
  description:
    "Karvion Technologies builds custom software, websites, AI workflows, APIs, and security solutions across 18 global industries.",
  path: "/industries/",
});

const INDUSTRY_SERVICE_MAP: Record<string, { label: string; href: string }> = {
  "SaaS & Technology Startups": { label: "SaaS & API Architecture", href: "/services/saas-development/" },
  "FinTech & Digital Payments": { label: "API Security Testing", href: "/services/api-security/" },
  "E-commerce & Retail": { label: "Web & Commerce Platforms", href: "/services/web-development/" },
  "Gaming & Esports": { label: "Game Backend & APIs", href: "/services/game-backend-development/" },
  "AI & Data Platforms": { label: "AI & RAG Engineering", href: "/services/ai-development/" },
  "Cybersecurity & Enterprise IT": { label: "Penetration Testing", href: "/services/penetration-testing/" },
  "Healthcare & Healthtech": { label: "Database Engineering", href: "/services/database-development/" },
  "Cloud & Hosting Providers": { label: "VPS & Cloud Hub", href: "/vps-cloud/" },
  "Automation & Bot Ecosystems": { label: "Telegram & Discord Bots", href: "/services/telegram-bot-development/" },
};

const SECTOR_PILLARS = [
  {
    title: "Multi-Tenant Data Isolation & Database Reliability",
    detail:
      "Normalized PostgreSQL and MongoDB schemas, strict tenant-level authorization checks, query profiling, and encrypted off-site backups.",
    href: "/services/database-development/",
    label: "Explore Database Engineering",
  },
  {
    title: "Authorized Application & API Security Validation",
    detail:
      "Manual web, REST/GraphQL API, and infrastructure penetration testing conducted under signed written authorization and clear Rules of Engagement.",
    href: "/services/penetration-testing/",
    label: "Explore Penetration Testing",
  },
  {
    title: "Hardened Linux VPS & High-Concurrency Backends",
    detail:
      "Containerized Docker deployments, Nginx TLS reverse proxies, and low-latency WebSocket/API servers for SaaS, commerce, and gaming workloads.",
    href: "/services/game-backend-development/",
    label: "Explore Game & High-Throughput Backends",
  },
];

const VERTICAL_ARCHITECTURE_MATRIX = [
  {
    vertical: "B2B SaaS & Developer Platforms",
    stack: "Next.js App Router · PostgreSQL · Redis · OpenAPI",
    controls: "Row-level tenant isolation, RBAC, SSO/MFA, idempotent billing webhooks",
    guideHref: "/blog/postgresql-query-optimization-indexing-and-zero-downtime-migrations/",
    guideLabel: "PostgreSQL & Zero-Downtime Migrations",
  },
  {
    vertical: "FinTech, Billing & Reselling Portals",
    stack: "TypeScript APIs · PostgreSQL ACID Ledger · HMAC-SHA256",
    controls: "Constant-time webhook signature verification, replay windows, BOLA/IDOR audit trails",
    guideHref: "/blog/zero-trust-webhook-verification-and-idempotent-payment-pipelines/",
    guideLabel: "Zero-Trust Webhooks & Payment Pipelines",
  },
  {
    vertical: "AI SaaS, Support & RAG Automation",
    stack: "pgvector · LLM Gateway · Zod Output Validation",
    controls: "Token reservation ledgers, indirect prompt-injection guards, SSRF-safe tool sandboxes",
    guideHref: "/blog/production-llm-gateways-prompt-injection-defense-and-token-budgeting/",
    guideLabel: "Production LLM Gateways & Guardrails",
  },
  {
    vertical: "Gaming Studios & Esports Organizers",
    stack: "Node/Go WebSockets · Redis Sorted Sets · PostgreSQL",
    controls: "Authoritative score validation, anti-tamper inventories, tournament bracket automation",
    guideHref: "/blog/building-authoritative-game-backends-matchmaking-and-leaderboards/",
    guideLabel: "Authoritative Game Backends & Leaderboards",
  },
  {
    vertical: "Managed Cloud, SaaS & Linux Hosts",
    stack: "Ubuntu 24.04 · Docker · Nginx TLS 1.3 · Restic",
    controls: "Ed25519 SSH, UFW/Fail2ban, unattended CVE patching, encrypted off-site backups",
    guideHref: "/blog/linux-vps-hardening-checklist-ssh-ufw-fail2ban-and-restic-backups/",
    guideLabel: "Linux VPS Hardening Checklist",
  },
];

const INDUSTRY_FAQS = [
  {
    q: "How does Karvion Technologies adapt software architecture across different industries?",
    a: "We tailor data modeling, authentication boundaries, API throttling, and deployment topology to each vertical's failure modes—for example, ACID payment ledgers and HMAC webhooks for FinTech vs. low-latency Redis matchmaking and authoritative state for Gaming.",
  },
  {
    q: "Do you work with international startups and enterprises outside India?",
    a: "Yes. Operating from India via karviontechnologies.in, we deliver custom software, AI systems, APIs, cloud VPS infrastructure, and authorized security testing remotely for clients across North America, Europe, the Middle East, and APAC.",
  },
  {
    q: "Does Karvion Technologies claim healthcare or financial regulatory certifications on behalf of clients?",
    a: "No. We implement strong technical security controls—such as encryption in transit, least-privilege access, audit logging, and OWASP API Top 10 validation—while formal regulatory audits and certifications remain the responsibility of accredited auditors.",
  },
  {
    q: "Can we engage Karvion only for an authorized security assessment on an existing industry platform?",
    a: "Yes. Teams with existing web apps, REST/GraphQL APIs, or Ubuntu VPS clusters can engage us strictly for scoped, written-authorization penetration testing and concrete remediation verification.",
  },
];

export default function IndustriesPage() {
  const industriesSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Industries Served by KARVION TECHNOLOGIES",
        url: canonicalUrl("/industries/"),
        about: { "@id": ORGANIZATION_ID },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: INDUSTRIES_LIST.length,
          itemListElement: INDUSTRIES_LIST.map((ind, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: ind.name,
            description: ind.focus,
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: INDUSTRY_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(industriesSchema) }}
      />
      <PageHeader
        eyebrow="Industries We Serve"
        title="Cross-industry"
        accentTitle="capabilities"
        description="Adapting software architecture, cybersecurity controls, and automation engineering to diverse global business sectors."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-neutral-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
          <span>
            Note: We engineer security-conscious applications tailored to each client&apos;s operational requirements without claiming formal industry regulatory certifications (such as HIPAA or PCI-DSS) unless explicitly audited and obtained by the client.
          </span>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Core Architectural Foundations Across Sectors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SECTOR_PILLARS.map((pillar) => (
              <div key={pillar.title} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Engineering Standard</span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-white">{pillar.title}</h3>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{pillar.detail}</p>
                </div>
                <Link href={pillar.href} className="inline-flex items-center gap-1 text-xs font-medium text-[#89AACC] hover:underline">
                  {pillar.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="space-y-1.5">
            <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" /> Vertical Engineering Blueprints
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Reference Stacks &amp; Security Controls by Vertical
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light max-w-3xl leading-relaxed">
              In plain terms: each industry faces different failure risks—such as duplicate payment callbacks in FinTech, tenant data leaks in SaaS, or server crashes during traffic spikes. Below is how we pair practical safeguards with reliable stacks.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400 font-medium uppercase tracking-wider text-[10px]">
                  <th className="py-3 pr-4">Industry Vertical</th>
                  <th className="py-3 pr-4">Reference Stack</th>
                  <th className="py-3 pr-4">Critical Security &amp; Reliability Controls</th>
                  <th className="py-3">Engineering Guide</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-300">
                {VERTICAL_ARCHITECTURE_MATRIX.map((row) => (
                  <tr key={row.vertical} className="align-top hover:bg-white/[0.025] transition-colors">
                    <td className="py-3.5 pr-4 font-medium text-white">{row.vertical}</td>
                    <td className="py-3.5 pr-4 font-mono-tech text-[11px] text-[#a8c6e5]">{row.stack}</td>
                    <td className="py-3.5 pr-4 leading-relaxed">{row.controls}</td>
                    <td className="py-3.5 whitespace-nowrap">
                      <Link href={row.guideHref} className="text-[#89AACC] hover:underline inline-flex items-center gap-1">
                        {row.guideLabel} <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            18 Global Sectors Supported
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INDUSTRIES_LIST.map((ind) => {
              const mapped = INDUSTRY_SERVICE_MAP[ind.name] || {
                label: "Custom Software Engineering",
                href: "/services/software-development/",
              };
              return (
                <div key={ind.name} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-white mb-2">{ind.name}</h3>
                    <p className="text-xs text-neutral-300 font-light leading-relaxed">{ind.focus}</p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                    <Link href={mapped.href} className="text-[#89AACC] hover:underline">
                      {mapped.label} →
                    </Link>
                    <Link
                      href={contactHref({ service: ind.name })}
                      className="text-neutral-300 hover:text-white"
                    >
                      Scope Project
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Industry Engagement FAQ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INDUSTRY_FAQS.map((item) => (
              <div key={item.q} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="text-sm font-semibold text-white">{item.q}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Verify Our Delivery &amp; Security Standards</h2>
            <p className="text-xs text-neutral-300 mt-1">
              Review our written authorization governance, support workflows, and architectural case studies.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/trust-center/" className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]">
              Trust Center
            </Link>
            <Link href="/solutions/" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs">
              Explore Solutions
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
