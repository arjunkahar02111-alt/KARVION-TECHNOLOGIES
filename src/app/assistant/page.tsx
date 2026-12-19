import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Shield } from "lucide-react";
import { CompanyAssistantClient } from "@/components/CompanyAssistantClient";
import { PageHeader } from "@/components/PageHeader";
import { getAllFaqs } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Virtual Assistant | Services & FAQ | Karvion Technologies",
  description:
    "Interactive rule-based company assistant helping clients discover services, understand delivery steps, and escalate directly to engineering.",
  path: "/assistant/",
});

const ASSISTANT_TOPICS = [
  {
    title: "Authorized Cybersecurity & Penetration Testing",
    summary:
      "Review how written authorization, Rules of Engagement (RoE), staging vs. production scoping, and remediation re-testing work before an audit begins.",
    links: [
      { label: "Penetration Testing Services", href: "/services/penetration-testing/" },
      { label: "Security Knowledge Centre", href: "/security-center/" },
    ],
  },
  {
    title: "Custom Software, Databases & Game Backends",
    summary:
      "Explore full-stack SaaS architecture, PostgreSQL/MongoDB optimization, REST APIs, and authoritative multiplayer or tournament backends.",
    links: [
      { label: "Database Engineering", href: "/services/database-development/" },
      { label: "Game Backend & APIs", href: "/services/game-backend-development/" },
    ],
  },
  {
    title: "Managed Linux VPS, Hosting & Server Security",
    summary:
      "Compare custom NVMe Linux VPS provisioning, unattended CVE patching, UFW/Fail2ban hardening, Docker isolation, and encrypted Restic backups.",
    links: [
      { label: "VPS & Cloud Hub", href: "/vps-cloud/" },
      { label: "VPS Management", href: "/services/vps-management/" },
    ],
  },
  {
    title: "AI Chatbots, RAG Pipelines & Quotations",
    summary:
      "Understand grounded Retrieval-Augmented Generation (RAG) workflows, multi-LLM routing, indicative cost ranges, and milestone-based project scoping.",
    links: [
      { label: "AI Development", href: "/services/ai-development/" },
      { label: "Project Cost Estimator", href: "/project-estimator/" },
    ],
  },
];

export default async function AssistantPage() {
  await ensurePublicCmsHydrated();
  const faqs = getAllFaqs();

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// COMPANY ASSISTANT"
        title="Interactive"
        accentTitle="assistant"
        description="Get instant answers from approved Karvion Technologies service guides and FAQs, or escalate directly to our team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Assistant", path: "/assistant/" },
        ]}
      />
      <div className="max-w-5xl mx-auto px-6 md:px-12 pt-10 space-y-12">
        <CompanyAssistantClient faqs={faqs} />

        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC] flex items-center gap-2 mb-1">
                <Compass className="w-3.5 h-3.5" /> Verified Routing Topics
              </div>
              <h2 className="text-2xl sm:text-3xl font-display italic text-white">
                What the Karvion Assistant Covers
              </h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light mt-1 max-w-2xl">
                Every response is matched strictly against our published engineering catalog and approved FAQ policies—never fabricating pricing, timelines, or compliance certifications.
              </p>
            </div>
            <Link href="/faq/" className="text-xs font-mono-tech text-[#89AACC] hover:underline shrink-0">
              Browse Full FAQ ({faqs.length}) →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ASSISTANT_TOPICS.map((topic) => (
              <div key={topic.title} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <h3 className="text-lg font-display italic text-white">{topic.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{topic.summary}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {topic.links.map((l) => (
                    <Link
                      key={l.href}
                      href={l.href}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-[11px] text-[#89AACC] hover:text-white hover:border-[#89AACC]/50"
                    >
                      {l.label} <ArrowRight className="w-3 h-3" />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2">
              <Shield className="w-3.5 h-3.5" /> Direct Engineering Escalation
            </div>
            <h2 className="text-2xl font-display italic text-white">Ready to prepare a formal scope brief?</h2>
            <ul className="space-y-1.5 text-xs text-neutral-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Use the Interactive Project Planner to export a structured Markdown specification.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Submit requirements via our Contact form for an engineering review and tailored quotation.
              </li>
            </ul>
          </div>
          <div className="md:col-span-4 flex flex-wrap md:flex-col gap-3">
            <Link
              href="/project-planner/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs"
            >
              Open Project Planner
            </Link>
            <Link
              href="/contact/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]"
            >
              Talk to Engineering Team
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
