import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { INDUSTRIES_LIST } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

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

export default function IndustriesPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// INDUSTRIES WE SERVE"
        title="Cross-industry"
        accentTitle="capabilities"
        description="Adapting software architecture, cybersecurity controls, and automation engineering to diverse global business sectors."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Industries", path: "/industries/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-neutral-300 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
          <span>
            Note: We engineer security-conscious applications tailored to each client&apos;s operational requirements without claiming formal industry regulatory certifications (such as HIPAA or PCI-DSS) unless explicitly audited and obtained by the client.
          </span>
        </div>

        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-display italic text-white">
            Core Architectural Foundations Across Sectors
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SECTOR_PILLARS.map((pillar) => (
              <div key={pillar.title} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono-tech text-emerald-400">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>PRODUCTION STANDARD</span>
                  </div>
                  <h3 className="text-lg font-display italic text-white">{pillar.title}</h3>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{pillar.detail}</p>
                </div>
                <Link href={pillar.href} className="inline-flex items-center gap-1 text-xs font-mono-tech text-[#89AACC] hover:underline">
                  {pillar.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-display italic text-white">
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
                    <h3 className="text-lg font-display italic text-white mb-2">{ind.name}</h3>
                    <p className="text-xs text-neutral-300 font-light leading-relaxed">{ind.focus}</p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-tech">
                    <Link href={mapped.href} className="text-[#89AACC] hover:underline">
                      {mapped.label} →
                    </Link>
                    <Link
                      href={`/contact/?service=${encodeURIComponent(ind.name)}`}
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

        <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-display italic text-white">Verify Our Delivery &amp; Security Standards</h2>
            <p className="text-xs text-neutral-300 mt-1">
              Review our written authorization governance, client portal workflows, and architectural case studies.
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
