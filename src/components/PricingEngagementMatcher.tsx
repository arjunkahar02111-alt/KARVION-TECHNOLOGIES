"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, Compass } from "lucide-react";

interface EngagementOption {
  id: string;
  needLabel: string;
  recommendedModel: string;
  timeline: string;
  billingStyle: string;
  plainSummary: string;
  includedItems: string[];
  estimatorHref: string;
  contactHref: string;
}

const MATCH_OPTIONS: EngagementOption[] = [
  {
    id: "fixed",
    needLabel: "Clear scope & launch target",
    recommendedModel: "Fixed-Price Milestone Build",
    timeline: "2 – 8 weeks",
    billingStyle: "Agreed milestone payments",
    plainSummary: "Best when your feature list is defined up front and you want predictable cost and delivery stages.",
    includedItems: [
      "Upfront system architecture & deliverable spec",
      "Staging previews at every milestone sign-off",
      "100% source code repository & docs handover",
    ],
    estimatorHref: "/project-estimator/?track=mvp",
    contactHref: "/contact/?kind=Quote&service=Fixed-Price+Projects",
  },
  {
    id: "retainer",
    needLabel: "Ongoing development & cloud ops",
    recommendedModel: "Monthly Engineering Retainer",
    timeline: "Ongoing monthly",
    billingStyle: "Reserved monthly sprint hours",
    plainSummary: "Ideal after launch when you need steady feature releases, CVE updates, backups, and support.",
    includedItems: [
      "Scheduled sprints & dependency / security updates",
      "Ubuntu VPS, Docker, and TLS monitoring maintenance",
      "Direct issue queue & priority response",
    ],
    estimatorHref: "/project-estimator/?track=saas",
    contactHref: "/contact/?kind=Quote&service=Maintenance+%26+Retainer",
  },
  {
    id: "security",
    needLabel: "Security test before release",
    recommendedModel: "Scoped Security Engagement",
    timeline: "1 – 3 weeks",
    billingStyle: "Per-application / API scope",
    plainSummary: "Built for teams that need an independent OWASP security review with clear fix steps and a retest.",
    includedItems: [
      "Written Rules of Engagement signed before testing",
      "Validated non-destructive PoCs mapped to fix code",
      "Complimentary verification retest after patching",
    ],
    estimatorHref: "/project-estimator/?track=security",
    contactHref: "/contact/?kind=Security+Assessment&service=Penetration+Testing+Services",
  },
  {
    id: "advisory",
    needLabel: "Uncertain scope — need guidance",
    recommendedModel: "Architecture Discovery Sprint",
    timeline: "3 – 5 days",
    billingStyle: "Flat advisory session / brief",
    plainSummary: "Choose this if you want a realistic build plan, tech stack recommendation, and itemized estimate first.",
    includedItems: [
      "Technical feasibility & risk trade-off assessment",
      "Recommended database, API & hosting blueprint",
      "Clear milestone estimate before committing to build",
    ],
    estimatorHref: "/project-planner/",
    contactHref: "/consultation/",
  },
];

export function PricingEngagementMatcher() {
  const [selectedId, setSelectedId] = useState<string>(MATCH_OPTIONS[0].id);
  const current = MATCH_OPTIONS.find((m) => m.id === selectedId) || MATCH_OPTIONS[0];

  return (
    <section className="liquid-glass-strong rounded-2xl p-6 sm:p-8 border border-white/15 space-y-6">
      <div className="space-y-4 border-b border-white/10 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#89AACC]">
            <Compass className="w-3.5 h-3.5 shrink-0" /> Interactive Engagement Matcher
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mt-1">
            Match your stage to the right engagement model
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2" role="tablist" aria-label="Engagement Stage Options">
          {MATCH_OPTIONS.map((opt) => {
            const active = opt.id === current.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(opt.id)}
                className={`relative isolate px-3.5 py-2.5 rounded-xl text-xs font-medium cursor-pointer transition-colors text-center ${
                  active ? "text-slate-950 font-semibold" : "bg-white/[0.04] border border-white/10 text-slate-300 hover:text-white hover:border-white/20"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pricingMatchPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-white z-0"
                  />
                )}
                <span className="relative z-10">{opt.needLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-semibold text-white">{current.recommendedModel}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-[11px] font-medium text-emerald-300">
                {current.timeline}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-[#c8def4]">
                {current.billingStyle}
              </span>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed">{current.plainSummary}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {current.includedItems.map((item) => (
                <div key={item} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex items-start gap-2 text-xs text-neutral-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#89AACC] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-2.5">
            <Link
              href={current.contactHref}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full accent-gradient text-black font-semibold text-xs hover:opacity-95 transition-opacity"
            >
              Request Quotation <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href={current.estimatorHref}
              className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-neutral-200 hover:text-white hover:border-[#89AACC]/50 transition-colors"
            >
              Open Scope / Cost Tool <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
