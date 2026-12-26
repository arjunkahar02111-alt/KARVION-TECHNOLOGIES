"use client";

import React, { useMemo, useState } from "react";
import { Activity, CheckCircle2, Cpu, Database, Globe, Lock, Play, Shield, Terminal } from "lucide-react";
import type { ProjectItem } from "@/lib/types";

interface BlueprintNode {
  id: string;
  stage: string;
  title: string;
  role: string;
  tech: string;
  control: string;
  samplePayload: string;
}

function buildProjectBlueprint(project: ProjectItem): BlueprintNode[] {
  const tech = project.technologies;
  const cat = project.category.toLowerCase();

  if (cat.includes("api")) {
    return [
      {
        id: "ingress",
        stage: "01 · EDGE & TLS",
        title: "Nginx Reverse Proxy",
        role: "Terminates TLS 1.3, enforces payload size caps, and forwards clean client IP headers.",
        tech: tech.find((t) => t.toLowerCase().includes("nginx")) || "Nginx / TLS 1.3",
        control: "Strict request body bounds & HSTS enforcement",
        samplePayload: "GET /v1/telemetry/usage HTTP/2\nAuthorization: Bearer <scoped-api-token>\nX-Forwarded-Proto: https",
      },
      {
        id: "auth",
        stage: "02 · KEY & QUOTA",
        title: "Sliding-Window Limiter",
        role: "Verifies SHA-256 hashed API key digest and enforces per-tier Redis token-bucket quotas.",
        tech: tech.find((t) => t.toLowerCase().includes("redis")) || "Redis Sliding Window",
        control: "Sub-millisecond key revocation & 429 Retry-After headers",
        samplePayload: "KEY_DIGEST_OK · tier=enterprise\nremaining=4982/5000 · window_reset=54s",
      },
      {
        id: "runtime",
        stage: "03 · GATEWAY CORE",
        title: "Typed Route Dispatcher",
        role: "Validates schemas via Zod, normalizes upstream payloads, and strips sensitive error internals.",
        tech: tech.find((t) => t.toLowerCase().includes("type")) || "TypeScript / Node.js",
        control: "Zero-leak standardized JSON error envelopes",
        samplePayload: '{"ok":true,"upstreamLatencyMs":14,"schemaValidated":true}',
      },
      {
        id: "store",
        stage: "04 · AUDIT & STORAGE",
        title: "Relational Telemetry Store",
        role: "Persists aggregated usage metrics, key lifecycle events, and immutable admin audit trails.",
        tech: tech.find((t) => t.toLowerCase().includes("post")) || "PostgreSQL",
        control: "Parameterized queries & private bridge network",
        samplePayload: "INSERT INTO api_usage_rollups (key_id, status_2xx, latency_p95) -> COMMIT OK",
      },
    ];
  }

  if (cat.includes("ai")) {
    return [
      {
        id: "ingress",
        stage: "01 · INPUT GUARD",
        title: "Prompt & Schema Gate",
        role: "Sanitizes user queries, checks length limits, and prevents direct prompt-injection leakage.",
        tech: tech.find((t) => t.toLowerCase().includes("fast")) || "FastAPI / TypeScript",
        control: "Rate-limited intake & input validation",
        samplePayload: 'POST /api/assistant/query\n{"query":"Compare VPS security checklists","topK":4}',
      },
      {
        id: "auth",
        stage: "02 · RETRIEVAL",
        title: "Vector Knowledge Index",
        role: "Embeds the query and retrieves high-similarity verified company chunks with minimum threshold gating.",
        tech: tech.find((t) => t.toLowerCase().includes("post")) || "PostgreSQL / pgvector",
        control: "Declines unsupported answers below similarity threshold",
        samplePayload: "RETRIEVED 3 verified chunks (cosine >= 0.81)\nSources: [/vps-cloud/, /security-center/]",
      },
      {
        id: "runtime",
        stage: "03 · MODEL ROUTER",
        title: "Multi-LLM Orchestrator",
        role: "Dispatches grounded context to OpenAI/Gemini/Claude providers with strict JSON schema output.",
        tech: tech.find((t) => t.toLowerCase().includes("openai") || t.toLowerCase().includes("gemini")) || "LLM Provider Layer",
        control: "Provider timeout fallback & server-side API keys only",
        samplePayload: '{"grounded":true,"confidence":0.92,"escalateToHuman":false}',
      },
      {
        id: "store",
        stage: "04 · ESCALATION",
        title: "Audit & Human Handoff",
        role: "Logs source citations and routes uncertain or commercial queries directly to human specialists.",
        tech: "Structured Audit & Ticket Routing",
        control: "Zero fabricated pricing or policy guarantees",
        samplePayload: "RESPONSE_DELIVERED · citations=3 · human_escalation_ready=true",
      },
    ];
  }

  if (cat.includes("automation")) {
    return [
      {
        id: "ingress",
        stage: "01 · WEBHOOK VERIFY",
        title: "Signed Update Receiver",
        role: "Validates Telegram secret token headers and immediately acknowledges webhook delivery.",
        tech: tech.find((t) => t.toLowerCase().includes("telegram")) || "Telegram Bot API",
        control: "Secret-token header verification & replay guard",
        samplePayload: "POST /webhooks/telegram\nX-Telegram-Bot-Api-Secret-Token: verified",
      },
      {
        id: "auth",
        stage: "02 · ALLOWLIST",
        title: "Role & User-ID Policy",
        role: "Enforces strict operator Telegram user-ID allowlists before dispatching privileged commands.",
        tech: tech.find((t) => t.toLowerCase().includes("node")) || "Node.js / Python",
        control: "Least-privilege command RBAC",
        samplePayload: "AUTH_CHECK · user_id=allowlisted_ops · command=/status_vps",
      },
      {
        id: "runtime",
        stage: "03 · WORKER QUEUE",
        title: "Async Retry Pipeline",
        role: "Offloads external API lookups and scheduled digests to Redis-backed workers with exponential backoff.",
        tech: tech.find((t) => t.toLowerCase().includes("redis")) || "Redis Queue",
        control: "Idempotent job keys & dead-letter logging",
        samplePayload: "JOB_ENQUEUED id=job_8421 · backoff=exponential(max=5)",
      },
      {
        id: "store",
        stage: "04 · STATE & ALERTS",
        title: "Persistent Ops Ledger",
        role: "Records command execution history, alert acknowledgements, and operational state.",
        tech: tech.find((t) => t.toLowerCase().includes("post")) || "PostgreSQL",
        control: "Immutable operator action log",
        samplePayload: "AUDIT_LOGGED · status=DISPATCHED · inline_keyboard=rendered",
      },
    ];
  }

  if (cat.includes("cloud") || cat.includes("infrastructure")) {
    return [
      {
        id: "ingress",
        stage: "01 · WAF & FIREWALL",
        title: "Cloudflare + UFW Edge",
        role: "Blocks non-web ports via UFW/nftables and filters abusive edge traffic before it reaches origin.",
        tech: tech.find((t) => t.toLowerCase().includes("cloud") || t.toLowerCase().includes("ufw")) || "Cloudflare / UFW",
        control: "Only 80/443 exposed publicly; SSH key-only",
        samplePayload: "UFW_ALLOW 443/tcp · FAIL2BAN active · SSH passwordAuth=no",
      },
      {
        id: "auth",
        stage: "02 · TLS PROXY",
        title: "Hardened Nginx Proxy",
        role: "Enforces TLS 1.3, HSTS, CSP, X-Frame-Options, and per-route request rate-limiting zones.",
        tech: tech.find((t) => t.toLowerCase().includes("nginx")) || "Nginx / Certbot",
        control: "Automated certificate renewal & security headers",
        samplePayload: "TLSv1.3 · HSTS=enabled · CSP=enforced · X-Frame-Options=DENY",
      },
      {
        id: "runtime",
        stage: "03 · CONTAINERS",
        title: "Isolated Docker Runtime",
        role: "Runs stateless app containers on private Docker bridge networks gated by /api/health/ probes.",
        tech: tech.find((t) => t.toLowerCase().includes("docker")) || "Docker Compose",
        control: "Health-checked zero-downtime rollouts & rollback tags",
        samplePayload: "CONTAINER karvion-web:healthy · bridge=172.20.0.0/16",
      },
      {
        id: "store",
        stage: "04 · VAULT & PATCH",
        title: "Backups & CVE Lifecycle",
        role: "Executes unattended security updates and ships AES-256 encrypted Restic/pg_dump snapshots off-site.",
        tech: tech.find((t) => t.toLowerCase().includes("restic") || t.toLowerCase().includes("post")) || "Restic / PostgreSQL",
        control: "Periodic ephemeral restore drills & checksum verification",
        samplePayload: "SNAPSHOT_VERIFIED · sha256=ok · off_site_sync=COMPLETE",
      },
    ];
  }

  return [
    {
      id: "ingress",
      stage: "01 · SSR & EDGE",
      title: "App Router Edge Layer",
      role: "Delivers server-rendered HTML, canonical metadata, JSON-LD schema, and security headers.",
      tech: tech[0] || "Next.js",
      control: "CSP, HSTS & strict canonical URL routing",
      samplePayload: "GET /services/cybersecurity/ -> 200 OK (SSR + JSON-LD)",
    },
    {
      id: "auth",
      stage: "02 · VALIDATION",
      title: "Zod & Auth Guard",
      role: "Validates forms, uploads, and admin session cookies with rate limiting and RBAC checks.",
      tech: tech[2] || "TypeScript / Zod",
      control: "HttpOnly cookies, rate limits & magic-byte upload checks",
      samplePayload: "SCHEMA_VALIDATED · csrf_origin=verified · rate_limit=OK",
    },
    {
      id: "runtime",
      stage: "03 · BUSINESS LOGIC",
      title: "CRM & CMS Engine",
      role: "Generates deterministic KT-ENQ/KT-TKT IDs, dispatches email templates, and powers search.",
      tech: tech[1] || "React / Server Actions",
      control: "Zero client secret exposure",
      samplePayload: "RECORD_CREATED · ref=KT-ENQ-2026-0412 · email_queued=true",
    },
    {
      id: "store",
      stage: "04 · DATA LAYER",
      title: "Parameterized Persistence",
      role: "Stores enquiries, tickets, audit logs, and CMS records with clean backup and export support.",
      tech: tech.find((t) => t.toLowerCase().includes("post")) || "PostgreSQL / SQLite",
      control: "Parameterized queries & audit trail logging",
      samplePayload: "COMMIT OK · audit_log_recorded=true",
    },
  ];
}

export function ProjectCaseStudyInteractive({ project }: { project: ProjectItem }) {
  const nodes = useMemo(() => buildProjectBlueprint(project), [project]);
  const [view, setView] = useState<"topology" | "trace" | "controls">("topology");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0].id);
  const [traceStep, setTraceStep] = useState<number>(0);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];
  const activeTraceNode = nodes[traceStep] || nodes[0];

  const ICONS = [Globe, Lock, Cpu, Database];

  return (
    <section className="liquid-glass-strong rounded-3xl p-6 sm:p-8 border border-white/15 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
            {"// INTERACTIVE ARCHITECTURE BLUEPRINT"}
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-white mt-1">
            System Topology &amp; Execution Flow
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Inspect each architectural layer, step through a simulated request trace, or review verified hardening controls.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "topology", label: "Architecture Diagram" },
            { id: "trace", label: "Request Trace Demo" },
            { id: "controls", label: "Security & Reliability" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id as typeof view)}
              className={`px-4 py-2 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                view === t.id
                  ? "bg-white text-black font-semibold"
                  : "bg-white/5 border border-white/10 text-neutral-300 hover:text-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {view === "topology" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {nodes.map((node, idx) => {
              const Icon = ICONS[idx % ICONS.length];
              const isSelected = node.id === selectedNode.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer relative ${
                    isSelected
                      ? "bg-[#89AACC]/15 border-[#89AACC] shadow-[0_0_24px_rgba(137,170,204,0.18)]"
                      : "bg-black/50 border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono-tech text-[#89AACC]">{node.stage}</span>
                    <Icon className="w-4 h-4 text-[#89AACC]" />
                  </div>
                  <div className="text-sm font-semibold text-white">{node.title}</div>
                  <div className="text-[11px] font-mono-tech text-neutral-400 mt-1">{node.tech}</div>
                </button>
              );
            })}
          </div>

          <div className="p-5 rounded-2xl bg-black/60 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 space-y-2">
              <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">
                Selected Layer · {selectedNode.stage}
              </div>
              <h3 className="text-lg font-semibold text-white">{selectedNode.title}</h3>
              <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">{selectedNode.role}</p>
              <div className="pt-2 inline-flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-full">
                <Shield className="w-3.5 h-3.5" />
                <span>{selectedNode.control}</span>
              </div>
            </div>

            <div className="md:col-span-5 rounded-xl bg-[#07090d] border border-white/10 p-4 font-mono-tech text-[11px] text-[#a8c6e5] space-y-2">
              <div className="flex items-center gap-1.5 text-neutral-400 border-b border-white/10 pb-2">
                <Terminal className="w-3.5 h-3.5 text-[#89AACC]" />
                <span>Layer Telemetry Sample</span>
              </div>
              <pre className="whitespace-pre-wrap break-words leading-relaxed">{selectedNode.samplePayload}</pre>
            </div>
          </div>
        </div>
      )}

      {view === "trace" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-neutral-300">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span>
                Step {traceStep + 1} of {nodes.length}: <strong className="text-white">{activeTraceNode.title}</strong>
              </span>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTraceStep((s) => (s + 1) % nodes.length)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> Advance Trace Step
              </button>
              <button
                type="button"
                onClick={() => setTraceStep(0)}
                className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            {nodes.map((node, idx) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setTraceStep(idx)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                  idx === traceStep
                    ? "border-emerald-400/60 bg-emerald-500/15"
                    : idx < traceStep
                      ? "border-[#89AACC]/40 bg-[#89AACC]/10"
                      : "border-white/10 bg-black/40 opacity-70"
                }`}
              >
                <div className="text-[10px] font-mono-tech text-[#89AACC]">HOP {idx + 1}</div>
                <div className="text-xs font-semibold text-white mt-0.5">{node.title}</div>
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-black/75 border border-white/10 p-5 font-mono-tech text-xs space-y-2">
            <div className="text-neutral-400">{"// Simulated Execution Envelope — "}{activeTraceNode.stage}</div>
            <div className="text-emerald-300">{activeTraceNode.control}</div>
            <pre className="text-[#a8c6e5] whitespace-pre-wrap break-words pt-1">{activeTraceNode.samplePayload}</pre>
          </div>
        </div>
      )}

      {view === "controls" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {project.features.map((feat) => (
            <div
              key={feat}
              className="p-4 rounded-2xl bg-black/50 border border-white/10 flex items-start gap-2.5 text-xs text-neutral-200"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{feat}</span>
            </div>
          ))}
          {nodes.map((node) => (
            <div
              key={node.id}
              className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 flex items-start gap-2.5 text-xs text-neutral-300"
            >
              <Shield className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">{node.title} Control</strong>
                <span>{node.control}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
