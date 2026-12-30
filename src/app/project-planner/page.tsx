import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ProjectPlannerClient } from "@/components/ProjectPlannerClient";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Interactive Business Project Planner | Karvion Technologies",
  description:
    "Plan your software, web, mobile, AI, API, or security project interactively, download a structured Markdown brief, and request a proposal.",
  path: "/project-planner/",
});

export default function ProjectPlannerPage() {
  const cfg = getSiteConfig();
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Interactive Project Planner"
        title="Build your"
        accentTitle="project brief"
        description="Define scope, target platforms, features, and timelines to download a structured brief or send it directly to our engineering team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Project Planner", path: "/project-planner/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        <ProjectPlannerClient budgetTiers={cfg.budgetTiers} />

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">What Makes a Great Engineering Scope Brief</h2>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Clear technical briefs eliminate guesswork and produce more accurate milestone proposals. Whether you are planning a custom SaaS platform, Telegram/Discord commerce bot, PostgreSQL migration, or authorized penetration test, capturing user roles, external API integrations, and deployment constraints upfront accelerates onboarding.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-neutral-300">
            {[
              "List core user roles (e.g., Public Visitor, Authenticated Client, Admin Operator)",
              "Identify existing databases, webhooks, payment gateways, or LLM APIs to integrate",
              "Specify target hosting preferences (Vercel serverless, Docker on Ubuntu VPS, or hybrid)",
              "Note any NDA, staging-environment, or written security authorization constraints",
            ].map((tip) => (
              <div key={tip} className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#89AACC] shrink-0 mt-0.5" />
                <span>{tip}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-medium">
            <Link href="/project-estimator/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline">
              Check Indicative Cost Ranges <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/how-we-work/" className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
              Review 7-Step Delivery Lifecycle <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
