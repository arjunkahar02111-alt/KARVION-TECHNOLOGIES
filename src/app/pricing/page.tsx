import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PricingEngagementMatcher } from "@/components/PricingEngagementMatcher";
import { ENGAGEMENT_MODELS } from "@/data/company";
import { contactHref } from "@/lib/links";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Pricing & Engagement Models | Karvion Technologies",
  description:
    "Flexible engagement models from Karvion Technologies: Fixed-Price Projects, Hourly Development, Dedicated Teams, Retainers, and Consultations.",
  path: "/pricing/",
});

export default function PricingPage() {
  const scopeMatrix = [
    {
      track: "MVP / Rapid Build",
      timeline: "2 – 5 Weeks",
      bestFor: "Founders, internal tools, Telegram/Discord bots & landing architectures",
      deliverables: "Production codebase, responsive UI, core API/auth, deployment setup",
      governance: "Fixed milestone plan + full source-code ownership",
      estimatorHref: "/project-estimator/?track=mvp",
      href: contactHref({ kind: "Quote", service: "Custom Software Development" }),
    },
    {
      track: "Production SaaS / API Platform",
      timeline: "1 – 3 Months",
      bestFor: "Multi-tenant SaaS, custom REST gateways, AI/RAG agents & cloud infra",
      deliverables: "Full-stack architecture, OpenAPI docs, Docker/Nginx hardening, CI/CD",
      governance: "Sprint demos, automated QA, IP transfer & handover docs",
      estimatorHref: "/project-estimator/?track=saas",
      href: contactHref({ kind: "Quote", service: "SaaS Development" }),
    },
    {
      track: "Authorized Security Audit",
      timeline: "1 – 3 Weeks",
      bestFor: "Web apps, REST APIs, Linux VPS hosts & pre-launch security validation",
      deliverables: "Scoped vulnerability report, PoC steps, remediation guidance & re-test",
      governance: "Signed written authorization & strict Rules of Engagement",
      estimatorHref: "/project-estimator/?track=security",
      href: contactHref({ kind: "Security Assessment", service: "Penetration Testing Services" }),
    },
  ];

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Engagement Models"
        title="Transparent"
        accentTitle="engagement"
        description="Because every software build, API platform, and security audit differs in scope, we provide tailored quotations rather than artificial flat-rate pricing."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Pricing & Engagement", path: "/pricing/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        <PricingEngagementMatcher />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ENGAGEMENT_MODELS.map((m) => (
            <div key={m.name} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-2">{m.bestFor}</div>
                <h2 className="text-2xl font-semibold tracking-tight text-white mb-3">{m.name}</h2>
                <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-6">{m.description}</p>
              </div>
              <Link
                href={contactHref({ kind: "Quote", service: m.name })}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-5 rounded-full accent-gradient text-black font-semibold text-xs"
              >
                Request Quotation <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>

        {/* Scope & Delivery Comparison Matrix */}
        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-1">
                Delivery Track Comparison
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Typical Scope &amp; Deliverable Matrix
              </h2>
            </div>
            <Link
              href="/project-estimator/"
              className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-[#89AACC] hover:text-white shrink-0"
            >
              Open Interactive Cost Estimator →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400 font-medium uppercase tracking-wider text-[11px]">
                  <th className="py-3 pr-4">Track</th>
                  <th className="py-3 pr-4">Typical Timeline</th>
                  <th className="py-3 pr-4">Best Suited For</th>
                  <th className="py-3 pr-4">Core Deliverables</th>
                  <th className="py-3 pr-4">Governance</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-neutral-300">
                {scopeMatrix.map((row) => (
                  <tr key={row.track} className="hover:bg-white/[0.02]">
                    <td className="py-4 pr-4 font-semibold text-white whitespace-nowrap">{row.track}</td>
                    <td className="py-4 pr-4 font-mono-tech text-[#89AACC] whitespace-nowrap">{row.timeline}</td>
                    <td className="py-4 pr-4 leading-relaxed">{row.bestFor}</td>
                    <td className="py-4 pr-4 leading-relaxed">{row.deliverables}</td>
                    <td className="py-4 pr-4 leading-relaxed">{row.governance}</td>
                    <td className="py-4 text-right whitespace-nowrap space-x-3">
                      <Link href={row.estimatorHref} className="text-neutral-300 hover:text-white font-medium">
                        Estimate
                      </Link>
                      <Link href={row.href} className="text-[#89AACC] hover:underline font-medium">
                        Scope →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
