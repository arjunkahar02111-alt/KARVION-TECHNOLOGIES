import Link from "next/link";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";
import { MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { WHY_CHOOSE_POINTS } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Why Choose Karvion Technologies | Engineering Principles",
  description:
    "Discover why startups and businesses choose Karvion Technologies for customized software, security-first engineering, and flexible engagement models.",
  path: "/why-choose-us/",
});

const DELIVERY_GUARANTEES = [
  {
    title: "Full Source Code & Infrastructure Ownership",
    detail:
      "Every custom software, API, bot, or cloud project is delivered cleanly to your repository with environment templates, migration scripts, and zero proprietary lock-in.",
  },
  {
    title: "Written Authorization & Ethical Boundaries",
    detail:
      "All cybersecurity assessments and reverse engineering work operate strictly under signed scope, Rules of Engagement, and defensive remediation ethics.",
  },
  {
    title: "Direct Engineering Communication",
    detail:
      "Work directly with the architects and engineers designing your database schemas, API gateways, and VPS infrastructure rather than layers of non-technical intermediaries.",
  },
];

export default function WhyChooseUsPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Working Principles"
        title="Why choose"
        accentTitle="Karvion"
        description="Honest engineering execution focused on maintainability, security, and practical business outcomes."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Why Choose Us", path: "/why-choose-us/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {WHY_CHOOSE_POINTS.map((p) => (
            <StaggerItem key={p.title}>
              <div className="liquid-glass card-elevate rounded-2xl p-6 border border-white/10 space-y-3 h-full">
                <CheckCircle2 className="w-6 h-6 text-[#89AACC]" />
                <h2 className="text-lg font-semibold text-white">{p.title}</h2>
                <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{p.description}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        <MotionReveal>
        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#89AACC]" /> Client Governance Commitments
            </h2>
            <Link href="/trust-center/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              Explore Trust Center →
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Organizations choose Karvion Technologies when reliability, clean system boundaries, and honest communication matter as much as shipping speed. Every codebase we deliver is engineered to be maintainable by your internal team, documented clearly, and free from unnecessary third-party bloat or fabricated operational claims.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DELIVERY_GUARANTEES.map((g) => (
              <div key={g.title} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                <h3 className="text-sm font-semibold text-white">{g.title}</h3>
                <p className="text-xs text-neutral-300 font-light leading-relaxed">{g.detail}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">Verified Architectural Hygiene</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                From server-side Zod validation and parameterized SQL queries to private Docker bridge networks, security controls are built into every sprint rather than deferred until launch.
              </p>
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-white">Transparent Scope &amp; Milestones</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Clear Statements of Work, realistic engineering estimates, and visible staging deployments keep founders and enterprise IT stakeholders aligned from day one.
              </p>
            </div>
          </div>
        </section>
        </MotionReveal>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href="/contact/" className="interactive-press inline-flex px-7 py-3.5 rounded-full accent-gradient text-black font-semibold text-sm">
            Request a Project Quote
          </Link>
          <Link href="/how-we-work/" className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full liquid-glass text-sm text-white hover:border-[#89AACC]">
            See How We Work <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
