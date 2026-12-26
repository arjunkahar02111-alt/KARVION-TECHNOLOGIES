"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileCode2, ShieldCheck } from "lucide-react";

interface MilestoneStage {
  step: string;
  windowLabel: string;
  title: string;
  plainSummary: string;
  artifacts: string[];
  signOffGate: string;
}

interface ProjectTrack {
  id: string;
  label: string;
  timeline: string;
  stages: MilestoneStage[];
}

const TRACKS: ProjectTrack[] = [
  {
    id: "saas",
    label: "Web / SaaS App",
    timeline: "4–10 weeks",
    stages: [
      {
        step: "01",
        windowLabel: "Week 1",
        title: "Architecture & Scope Spec",
        plainSummary: "We map every screen, user role, database model, and milestone cost before coding starts.",
        artifacts: ["System architecture diagram", "SQL schema draft", "Fixed milestone plan"],
        signOffGate: "Signed scope spec & milestone schedule",
      },
      {
        step: "02",
        windowLabel: "Weeks 2–4",
        title: "Core Backend & Auth Build",
        plainSummary: "Your database, login permissions, and core REST APIs go up on a private staging URL.",
        artifacts: ["PostgreSQL migrations", "Role-based auth + validation", "Staging preview URL"],
        signOffGate: "Staging API & login verification",
      },
      {
        step: "03",
        windowLabel: "Weeks 5–7",
        title: "UI Polish, QA & Hardening",
        plainSummary: "We connect the responsive frontend, tune load speed, and run full functional and security checks.",
        artifacts: ["Responsive UI build", "Security header & input checks", "Automated route QA"],
        signOffGate: "Pre-launch UAT sign-off",
      },
      {
        step: "04",
        windowLabel: "Launch",
        title: "VPS Deployment & Full IP Handover",
        plainSummary: "Everything deploys cleanly to your server with full Git history, docs, and zero lock-in.",
        artifacts: ["Versioned Git repo (100% IP)", "Nginx TLS & backup config", "Operations runbook"],
        signOffGate: "Final delivery acceptance",
      },
    ],
  },
  {
    id: "ai",
    label: "Applied AI & RAG",
    timeline: "3–8 weeks",
    stages: [
      {
        step: "01",
        windowLabel: "Week 1",
        title: "Data Audit & Guardrail Scope",
        plainSummary: "We identify which approved docs the AI may read and what questions must route to human staff.",
        artifacts: ["Approved source inventory", "Policy & escalation boundary", "Eval question set"],
        signOffGate: "Knowledge & safety rules sign-off",
      },
      {
        step: "02",
        windowLabel: "Weeks 2–3",
        title: "RAG Index & Retrieval Engine",
        plainSummary: "Documents are chunked cleanly into pgvector so answers stay grounded with exact source citations.",
        artifacts: ["Chunking & metadata ACLs", "pgvector hybrid search", "Citation builder"],
        signOffGate: "Retrieval accuracy benchmark check",
      },
      {
        step: "03",
        windowLabel: "Weeks 4–6",
        title: "Tool Guardrails & UI Widget",
        plainSummary: "We enforce schema validation, prompt-injection filters, and connect lead/support handoff forms.",
        artifacts: ["Zod / FastAPI tool schemas", "Anti-injection filters", "Branded chat UI"],
        signOffGate: "Adversarial prompt & handoff test",
      },
      {
        step: "04",
        windowLabel: "Launch",
        title: "Telemetry & Model Handover",
        plainSummary: "You receive usage logging controls, key isolation configs, and complete source ownership.",
        artifacts: ["Audit log exporter", "Docker service stack", "Prompt & key handbook"],
        signOffGate: "Production accuracy acceptance",
      },
    ],
  },
  {
    id: "api",
    label: "API & Backend",
    timeline: "3–7 weeks",
    stages: [
      {
        step: "01",
        windowLabel: "Week 1",
        title: "OpenAPI Contract & Auth Design",
        plainSummary: "Every endpoint payload, error shape, and permission scope is agreed cleanly on paper first.",
        artifacts: ["OpenAPI 3.1 contract", "SHA-256 key & JWT policy", "Rate-limit budget"],
        signOffGate: "API schema approval",
      },
      {
        step: "02",
        windowLabel: "Weeks 2–4",
        title: "Endpoints, Queues & Webhooks",
        plainSummary: "We build validated REST routes, background workers, and HMAC-signed outgoing webhooks.",
        artifacts: ["Zod-validated endpoints", "Redis rate limiter", "Webhook retry queue"],
        signOffGate: "Staging contract test pass",
      },
      {
        step: "03",
        windowLabel: "Week 5",
        title: "Load, Retry & Error Auditing",
        plainSummary: "We verify idempotency keys, cleanly redacted errors, and resilience under burst requests.",
        artifacts: ["Idempotency checks", "Sanitized audit logs", "Failover smoke suite"],
        signOffGate: "Reliability & error-handling sign-off",
      },
      {
        step: "04",
        windowLabel: "Launch",
        title: "Docs & Infrastructure Handover",
        plainSummary: "Your team gets clean API docs, Dockerized deployment scripts, and full repository ownership.",
        artifacts: ["Interactive API reference", "Docker Compose + Nginx", "Secret rotation guide"],
        signOffGate: "Live endpoint acceptance",
      },
    ],
  },
  {
    id: "security",
    label: "Authorized Audit",
    timeline: "1–3 weeks",
    stages: [
      {
        step: "01",
        windowLabel: "Day 1–2",
        title: "Written RoE & Asset Scope",
        plainSummary: "We confirm written authorization, exact domains/IPs, test windows, and emergency contacts.",
        artifacts: ["Signed Rules of Engagement", "In-scope asset inventory", "Safe rate caps"],
        signOffGate: "Mandatory written owner permission",
      },
      {
        step: "02",
        windowLabel: "Days 3–7",
        title: "Manual & OWASP Testing",
        plainSummary: "Engineers test business logic, auth tokens, permissions, and server headers carefully.",
        artifacts: ["Auth & RBAC test matrix", "API & injection probes", "Header/TLS inspection"],
        signOffGate: "Validated non-destructive PoC log",
      },
      {
        step: "03",
        windowLabel: "Days 8–10",
        title: "Actionable Remediation Report",
        plainSummary: "You receive clear reproduction steps and plain developer fix examples sorted by risk.",
        artifacts: ["CVSS severity breakdown", "Code-level patch guidance", "Executive summary PDF"],
        signOffGate: "Engineering fix walkthrough call",
      },
      {
        step: "04",
        windowLabel: "Retest",
        title: "Fix Verification & Closure",
        plainSummary: "Once your team applies patches, we re-test every finding and issue a clean updated status.",
        artifacts: ["Before/after verification", "Updated closure report", "Hardening checklist"],
        signOffGate: "Verified remediation sign-off",
      },
    ],
  },
];

export function DeliveryMilestoneScrubber({ compact = false }: { compact?: boolean }) {
  const [trackId, setTrackId] = useState<string>(TRACKS[0].id);
  const [stageIdx, setStageIdx] = useState<number>(0);

  const track = TRACKS.find((t) => t.id === trackId) || TRACKS[0];
  const stage = track.stages[stageIdx] || track.stages[0];

  return (
    <div className="liquid-glass rounded-2xl p-5 sm:p-6 border border-white/10 space-y-5">
      {/* Track Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Project Delivery Tracks">
          {TRACKS.map((t) => {
            const active = t.id === track.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTrackId(t.id);
                  setStageIdx(0);
                }}
                className={`relative px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? "text-black font-semibold"
                    : "bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={compact ? "deliveryTrackCompact" : "deliveryTrackFull"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white -z-10"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>
        <span className="text-[11px] font-mono-tech text-[#89AACC]">
          Typical cycle: {track.timeline}
        </span>
      </div>

      {/* Interactive Scrubber Timeline */}
      <div className="space-y-2.5">
        <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-2">
          {track.stages.map((st, idx) => {
            const active = idx === stageIdx;
            const passed = idx <= stageIdx;
            return (
              <button
                key={st.step}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  active
                    ? "bg-[#121722] border-[#89AACC]/70"
                    : passed
                    ? "bg-white/[0.04] border-white/15 hover:border-white/30"
                    : "bg-white/[0.02] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[10px] font-mono-tech mb-1">
                  <span className={active ? "text-[#89AACC]" : "text-neutral-400"}>{st.step}</span>
                  <span className="text-neutral-500">{st.windowLabel}</span>
                </div>
                <div className="text-xs font-semibold text-white line-clamp-1">{st.title}</div>
              </button>
            );
          })}
        </div>

        {/* Progress Bar */}
        <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
          <motion.div
            className="h-full rounded-full accent-gradient"
            animate={{ width: `${((stageIdx + 1) / track.stages.length) * 100}%` }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      {/* Milestone Details */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${track.id}-${stage.step}`}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="rounded-xl bg-black/45 border border-white/10 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-white">
              Stage {stage.step}: {stage.title}
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> {stage.signOffGate}
            </span>
          </div>
          <p className="text-[13px] text-neutral-300 leading-relaxed">{stage.plainSummary}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {stage.artifacts.map((art) => (
              <span
                key={art}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] text-neutral-200"
              >
                <FileCode2 className="w-3 h-3 text-[#89AACC] shrink-0" />
                <span>{art}</span>
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {!compact && (
        <div className="pt-1 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            100% source code &amp; documentation ownership on completion
          </span>
          <Link href="/how-we-work/" className="text-[#89AACC] font-medium hover:text-white inline-flex items-center gap-1">
            Explore Full 7-Step Process <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
