import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ProjectEstimatorClient } from "@/components/ProjectEstimatorClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Smart Project Cost Estimator | Karvion Technologies",
  description:
    "Calculate an indicative planning range for websites, mobile apps, SaaS platforms, AI systems, APIs, and security assessments.",
  path: "/project-estimator/",
});

export default function ProjectEstimatorPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Indicative Cost Estimator"
        title="Smart scope"
        accentTitle="estimator"
        description="Estimate rough engineering scope ranges before requesting an official milestone quotation."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Project Estimator", path: "/project-estimator/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        <ProjectEstimatorClient />

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">How Indicative Scope Ranges Are Calculated</h2>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Custom software, API infrastructure, and authorized security assessments vary significantly based on authentication complexity, third-party integrations, database concurrency, and hosting requirements. This estimator gives founders and IT leads a transparent planning baseline—never a hidden obligation—before formal engineering scoping.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-neutral-300">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Fixed-Price Milestones
              </div>
              <p>Ideal for clearly defined websites, APIs, bots, and scoped MVPs with agreed acceptance criteria.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Dedicated Retainers
              </div>
              <p>Best for ongoing SaaS evolution, managed Linux VPS patching, and iterative AI/security work.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Zero-Cost Scoping Review
              </div>
              <p>Every enquiry receives a technical architecture review before any commercial commitment.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono-tech">
            <Link href="/pricing/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline">
              Compare Engagement Models <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/project-planner/" className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
              Open Interactive Project Planner <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
