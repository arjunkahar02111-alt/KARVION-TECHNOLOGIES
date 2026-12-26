import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { DeliveryMilestoneScrubber } from "@/components/DeliveryMilestoneScrubber";
import { PageHeader } from "@/components/PageHeader";
import { DELIVERY_PROCESS_STEPS } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "How We Work | Delivery Process | Karvion Technologies",
  description:
    "See how Karvion Technologies takes projects from initial discussion and requirement analysis through QA testing, deployment, and ongoing support.",
  path: "/how-we-work/",
});

const HANDOVER_ARTIFACTS = [
  "Versioned Git repository with clean commit history and environment variable templates",
  "API schema specs (OpenAPI / Zod validation) and database migration scripts",
  "Hardened Docker Compose, Nginx TLS, and UFW/Fail2ban infrastructure configs",
  "Verified QA checklist, security review summary, and post-launch maintenance runbook",
];

export default function HowWeWorkPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Delivery Methodology"
        title="How we"
        accentTitle="work"
        description="A transparent, milestone-driven 7-step software and security delivery lifecycle."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "How We Work", path: "/how-we-work/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <div className="space-y-3">
          <div className="text-xs font-medium uppercase tracking-[0.18em] text-[#89AACC]">
            Interactive Delivery Simulator
          </div>
          <DeliveryMilestoneScrubber />
        </div>

        <div className="space-y-4">
          {DELIVERY_PROCESS_STEPS.map((st) => (
            <div key={st.step} className="liquid-glass rounded-3xl p-6 sm:p-7 border border-white/10 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="text-3xl sm:text-4xl font-semibold tracking-tight accent-text-gradient shrink-0 w-20">
                {st.step}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-white mb-1">{st.title}</h2>
                <p className="text-sm text-neutral-300 font-light leading-relaxed">{st.description}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Standard Production Handover Deliverables</h2>
            <Link href="/pricing/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              View Engagement Models →
            </Link>
          </div>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Every engagement follows strict milestone acceptance criteria so stakeholders can verify functionality, security controls, database integrity, and deployment readiness before final release. Rather than opaque black-box delivery, our teams document architecture decisions, configuration variables, and rollback instructions cleanly alongside production source code.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HANDOVER_ARTIFACTS.map((item) => (
              <div key={item} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Async &amp; Scheduled Reviews</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Structured progress updates, staging preview links, and scheduled architecture checkpoints aligned across global time zones.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Automated Quality Gates</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Strict TypeScript checks, schema validation tests, API endpoint probes, and security header checks before staging promotion.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Post-Launch Continuity</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Optional monthly retainers for dependency patching, Linux VPS monitoring, encrypted backup drills, and roadmap expansion.
              </p>
            </div>
          </div>
        </section>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
          <Link href="/contact/" className="inline-flex px-8 py-3.5 rounded-full accent-gradient text-black font-semibold text-sm">
            Start Step 01 — Initial Discussion
          </Link>
          <Link href="/project-planner/" className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full liquid-glass text-sm text-white hover:border-[#89AACC]">
            Prepare Project Brief <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
