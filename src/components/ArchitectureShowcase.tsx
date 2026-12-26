"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { ArrowRight, CheckCircle2, Cloud, Cpu, Lock, Shield, Sparkles, Webhook } from "lucide-react";

interface BlueprintCanvasNode {
  id: string;
  step: string;
  label: string;
  kind: string;
  plainRole: string;
  techSpec: string;
  securityControl: string;
}

const LAYERS: Array<{
  id: string;
  badge: string;
  title: string;
  simpleSummary: string;
  subtitle: string;
  icon: typeof Shield;
  href: string;
  metrics: { label: string; value: string }[];
  stack: string[];
  nodes: BlueprintCanvasNode[];
}> = [
  {
    id: "security",
    badge: "Layer 01 · Security",
    title: "Authorized Security & AppSec",
    simpleSummary:
      "We test your applications and servers to find security weaknesses before attackers do, and give your team clear steps to fix them.",
    subtitle: "Authorized penetration testing, OWASP API auditing, role-based access control, TLS 1.3, and server firewall hardening.",
    icon: Shield,
    href: "/services/cybersecurity/",
    metrics: [
      { label: "Scope Policy", value: "Signed Rules of Engagement" },
      { label: "Coverage", value: "Web · API · Network · Linux" },
      { label: "Output", value: "PoCs + Remediation + Retest" },
    ],
    stack: ["OWASP ASVS", "Zero-Trust Auth", "Magic-Byte Upload Guard", "TLS 1.3 / CSP"],
    nodes: [
      {
        id: "roe",
        step: "01",
        label: "Scope & RoE Gate",
        kind: "Governance",
        plainRole: "Confirms written owner permission and safe test boundaries before any scan begins.",
        techSpec: "Signed authorization target list, IP allowlisting, and rate caps.",
        securityControl: "Zero unauthorized probing; strict out-of-scope isolation",
      },
      {
        id: "probe",
        step: "02",
        label: "App & API Audit",
        kind: "Testing",
        plainRole: "Checks login flows, user roles, forms, and APIs for real ways data could leak.",
        techSpec: "OWASP ASVS / API Top 10, IDOR, SSRF, and auth bypass checks.",
        securityControl: "Reproducible request PoCs mapped to CVSS severity",
      },
      {
        id: "retest",
        step: "03",
        label: "Patch & Retest",
        kind: "Verification",
        plainRole: "Guides fixes with clear examples and re-tests once patches are deployed.",
        techSpec: "Hardened CSP/HSTS headers, Zod input validation, and verification sign-off.",
        securityControl: "Before/after header & endpoint verification report",
      },
    ],
  },
  {
    id: "ai",
    badge: "Layer 02 · Applied AI",
    title: "Applied AI & RAG Pipelines",
    simpleSummary:
      "We build AI assistants and search tools that answer from your verified company documents without making up facts.",
    subtitle: "Citation-backed Retrieval-Augmented Generation (RAG), structured tool-calling agents, Zod schema guardrails, and human escalation.",
    icon: Sparkles,
    href: "/services/ai-development/",
    metrics: [
      { label: "Providers", value: "OpenAI · Gemini · Claude" },
      { label: "Grounding", value: "Citation-Backed RAG" },
      { label: "Safety", value: "Zod Schemas + Human Handoff" },
    ],
    stack: ["Python FastAPI", "pgvector", "Tool Calling", "Eval Harness"],
    nodes: [
      {
        id: "guard",
        step: "01",
        label: "Input & Guardrail",
        kind: "Sanitizer",
        plainRole: "Cleans incoming questions and blocks prompt injection or off-topic misuse.",
        techSpec: "FastAPI / Zod schema checks, token quotas, and role filtering.",
        securityControl: "Strict prompt-injection boundary & PII redaction",
      },
      {
        id: "retrieve",
        step: "02",
        label: "Vector Retrieval",
        kind: "Knowledge",
        plainRole: "Finds the exact matching paragraphs in your approved manuals, docs, or FAQs.",
        techSpec: "pgvector hybrid semantic + keyword ranking with metadata ACLs.",
        securityControl: "Source document ACL isolation & stale-doc pruning",
      },
      {
        id: "cite",
        step: "03",
        label: "Cited Output",
        kind: "Response",
        plainRole: "Returns clear answers with direct source links—or hands off to your team.",
        techSpec: "Streaming SSE response + grounded citation cards + escalation trigger.",
        securityControl: "No hallucinated pricing/policies; fallback to human support",
      },
    ],
  },
  {
    id: "api",
    badge: "Layer 03 · Connectivity",
    title: "REST APIs & Gateway Systems",
    simpleSummary:
      "We build and manage APIs that help your web apps, mobile apps, and external tools exchange data reliably.",
    subtitle: "REST and webhook endpoints with SHA-256 hashed API keys, JWT auth, Redis rate limiting, and OpenAPI documentation.",
    icon: Webhook,
    href: "/services/api-development/",
    metrics: [
      { label: "Auth", value: "Hashed Scoped Keys & JWT" },
      { label: "Throttling", value: "Redis Sliding Windows" },
      { label: "Specs", value: "OpenAPI 3.1 + Webhooks" },
    ],
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Redis"],
    nodes: [
      {
        id: "auth",
        step: "01",
        label: "Key & JWT Verify",
        kind: "Edge Auth",
        plainRole: "Verifies who is calling the API and ensures they only touch allowed actions.",
        techSpec: "SHA-256 hashed API keys, scoped permissions, and short-lived JWTs.",
        securityControl: "Zero plaintext keys stored; instant per-key revocation",
      },
      {
        id: "quota",
        step: "02",
        label: "Sliding Quota",
        kind: "Limiter",
        plainRole: "Prevents traffic spikes or abusive scripts from slowing down your system.",
        techSpec: "Redis sliding-window rate limiter with standard Retry-After headers.",
        securityControl: "Per-tenant burst protection & structured 429 JSON errors",
      },
      {
        id: "persist",
        step: "03",
        label: "Typed Handler & DB",
        kind: "Core",
        plainRole: "Validates every field and safely saves transactions or triggers webhooks.",
        techSpec: "Zod payload validation, parameterized SQL, and HMAC-signed webhooks.",
        securityControl: "Idempotency keys & tamper-evident audit logging",
      },
    ],
  },
  {
    id: "cloud",
    badge: "Layer 04 · Infrastructure",
    title: "Ubuntu VPS, Docker & DevOps",
    simpleSummary:
      "We set up, update, and monitor your cloud servers so your software stays online, fast, and backed up.",
    subtitle: "Private Docker bridge networks, Nginx TLS reverse proxies, Cloudflare WAF, automated CVE patching, and off-site backups.",
    icon: Cloud,
    href: "/services/cloud-computing/",
    metrics: [
      { label: "Networking", value: "Private Docker Bridge" },
      { label: "Proxy", value: "Nginx + Cloudflare Strict SSL" },
      { label: "Recovery", value: "Automated Encrypted Backups" },
    ],
    stack: ["Docker", "Nginx", "Ubuntu LTS", "GitHub Actions"],
    nodes: [
      {
        id: "edge",
        step: "01",
        label: "Cloudflare + UFW",
        kind: "Perimeter",
        plainRole: "Blocks bad traffic early and keeps unused server ports closed from the internet.",
        techSpec: "Strict TLS 1.3 edge proxy, UFW allowlist, and SSH key-only access.",
        securityControl: "Fail2ban brute-force bans & non-root SSH hardening",
      },
      {
        id: "proxy",
        step: "02",
        label: "Nginx Reverse Proxy",
        kind: "Routing",
        plainRole: "Routes traffic to the right app cleanly with HTTPS certificates auto-renewed.",
        techSpec: "Nginx HTTP/2 upstream proxy, gzip/brotli compression, and CSP headers.",
        securityControl: "Isolated loopback binding; internal services never public",
      },
      {
        id: "docker",
        step: "03",
        label: "Docker & Backups",
        kind: "Runtime",
        plainRole: "Runs your app and database in clean containers with automatic daily backups.",
        techSpec: "Docker Compose bridge network, health checks, and off-site encrypted snapshots.",
        securityControl: "Automated CVE OS patching & verified restore drills",
      },
    ],
  },
];

export function ArchitectureShowcase() {
  const [selectedId, setSelectedId] = useState("security");
  const [activeNodeIdx, setActiveNodeIdx] = useState(0);
  const current = LAYERS.find((l) => l.id === selectedId) || LAYERS[0];
  const activeNode = current.nodes[activeNodeIdx] || current.nodes[0];

  return (
    <section className="relative w-full bg-[#0d0f14] text-white py-16 md:py-20 px-6 md:px-12 overflow-hidden">
      <div className="laser-divider mb-12 relative z-10" aria-hidden="true" />
      <AmbientBackdrop variant="subtle" />
      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#89AACC] uppercase tracking-[0.18em] mb-2">
              <span className="w-6 h-px bg-[#89AACC]/60" />
              <span>System Architecture</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
              Four-layer <span className="font-display italic accent-text-gradient">system design</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-md leading-relaxed">
            Select any tier to see both what it delivers for your business and how our engineers implement it underneath.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Stack Selector */}
          <div
            role="tablist"
            aria-label="Architecture Layers"
            className="lg:col-span-5 flex flex-col gap-3"
          >
            {LAYERS.map((layer, idx) => {
              const Icon = layer.icon;
              const active = layer.id === selectedId;
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedId(layer.id);
                    setActiveNodeIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                      e.preventDefault();
                      setSelectedId(LAYERS[(idx + 1) % LAYERS.length].id);
                      setActiveNodeIdx(0);
                    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      setSelectedId(LAYERS[(idx - 1 + LAYERS.length) % LAYERS.length].id);
                      setActiveNodeIdx(0);
                    }
                  }}
                  className={`relative text-left rounded-2xl p-4 sm:p-5 border transition-colors cursor-pointer flex items-center gap-4 ${
                    active
                      ? "border-[#89AACC]/50 shadow-[0_0_18px_rgba(137,170,204,0.1)]"
                      : "liquid-glass border-white/10 hover:border-white/25"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="archTabActiveBg"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-2xl liquid-glass-strong -z-10 pointer-events-none"
                    />
                  )}
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      active ? "accent-gradient text-black" : "bg-white/5 text-[#89AACC]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium text-[#89AACC]">
                      {layer.badge}
                    </div>
                    <div className="text-sm sm:text-base font-semibold text-white truncate">{layer.title}</div>
                  </div>
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      active ? "bg-emerald-400 animate-pulse" : "bg-neutral-700"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Animated Live Specification Viewport */}
          <div className="lg:col-span-7 liquid-glass-strong border-beam rounded-2xl p-6 sm:p-8 border border-white/15 flex flex-col justify-between relative overflow-hidden">
            {/* Animated Signal Trace SVG */}
            <svg
              aria-hidden="true"
              className="absolute right-0 top-0 w-72 h-72 opacity-12 pointer-events-none"
              viewBox="0 0 240 240"
              fill="none"
            >
              <circle cx="180" cy="60" r="95" stroke="#89AACC" strokeDasharray="5 5" />
              <circle cx="180" cy="60" r="55" stroke="#4E85BF" strokeDasharray="3 4" />
              <path d="M40 60H180V190" stroke="#89AACC" strokeWidth="1.2" strokeOpacity="0.45" />
              <motion.path
                key={current.id}
                d="M40 60H180V190"
                stroke="#A8C6E5"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0.25, pathOffset: 0 }}
                animate={{ pathOffset: [0, 0.85] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
              />
              <motion.circle
                cx="180"
                cy="60"
                r="5"
                fill="#34D399"
                animate={{ scale: [1, 1.35, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            </svg>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-6 relative z-10"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-[#89AACC] mb-3">
                    <Cpu className="w-3 h-3" /> {current.badge}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mb-2.5">{current.title}</h3>
                  <p className="text-sm text-neutral-200 font-normal max-w-xl leading-relaxed mb-1.5">
                    {current.simpleSummary}
                  </p>
                  <p className="text-xs text-neutral-400 font-light max-w-xl leading-relaxed">
                    <span className="text-neutral-300 font-medium">Technical details:</span> {current.subtitle}
                  </p>
                </div>

                {/* Figma-Style Interactive Blueprint Node Canvas */}
                <div className="rounded-xl bg-[#090b10]/90 border border-white/10 p-4 space-y-3 figma-grid-bg">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-neutral-400">
                    <span className="inline-flex items-center gap-1.5 text-[#89AACC]">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Interactive Blueprint Canvas
                    </span>
                    <span>Click any node to inspect controls</span>
                  </div>

                  <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-stretch">
                    {/* Animated SVG connector behind nodes on sm+ */}
                    <svg
                      aria-hidden="true"
                      className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-0"
                      preserveAspectRatio="none"
                      viewBox="0 0 600 80"
                    >
                      <path
                        d="M110 40 C 175 40, 215 40, 300 40 C 385 40, 425 40, 490 40"
                        stroke="rgba(137,170,204,0.22)"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        fill="none"
                      />
                      <motion.path
                        key={`path-${current.id}`}
                        d="M110 40 C 175 40, 215 40, 300 40 C 385 40, 425 40, 490 40"
                        stroke="#89AACC"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        fill="none"
                        initial={{ pathLength: 0.16, pathOffset: 0 }}
                        animate={{ pathOffset: [0, 0.84] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                      />
                    </svg>

                    {current.nodes.map((node, nIdx) => {
                      const selectedNode = nIdx === activeNodeIdx;
                      return (
                        <button
                          key={node.id}
                          type="button"
                          onClick={() => setActiveNodeIdx(nIdx)}
                          className={`relative z-10 text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                            selectedNode
                              ? "bg-[#121722] border-[#89AACC] shadow-[0_0_0_1px_rgba(137,170,204,0.35)]"
                              : "bg-[#0e1118]/95 border-white/12 hover:border-white/30"
                          }`}
                        >
                          {/* Figma selection handles when active */}
                          {selectedNode && (
                            <>
                              <span aria-hidden="true" className="absolute -top-1 -left-1 w-2 h-2 bg-white border border-[#89AACC] rounded-[1px]" />
                              <span aria-hidden="true" className="absolute -top-1 -right-1 w-2 h-2 bg-white border border-[#89AACC] rounded-[1px]" />
                              <span aria-hidden="true" className="absolute -bottom-1 -left-1 w-2 h-2 bg-white border border-[#89AACC] rounded-[1px]" />
                              <span aria-hidden="true" className="absolute -bottom-1 -right-1 w-2 h-2 bg-white border border-[#89AACC] rounded-[1px]" />
                            </>
                          )}
                          <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#89AACC] mb-0.5">
                            <span>{node.step}</span>
                            <span className="font-sans text-[10px] text-neutral-400">{node.kind}</span>
                          </div>
                          <div className="text-xs font-semibold text-white truncate">{node.label}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Node Inspector Drawer */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${current.id}-${activeNode.id}`}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="rounded-lg bg-[#0c0f16] border border-white/10 p-3 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          Node {activeNode.step}: {activeNode.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                          <CheckCircle2 className="w-3 h-3 shrink-0" /> {activeNode.securityControl}
                        </span>
                      </div>
                      <p className="text-xs text-neutral-200 leading-relaxed">{activeNode.plainRole}</p>
                      <p className="text-[11px] font-mono-tech text-neutral-400">Spec: {activeNode.techSpec}</p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {current.metrics.map((m) => (
                    <div key={m.label} className="p-3.5 rounded-xl bg-black/45 border border-white/10">
                      <div className="text-[11px] font-medium text-neutral-400 mb-1">{m.label}</div>
                      <div className="text-xs font-medium text-white">{m.value}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  {current.stack.map((st) => (
                    <span
                      key={st}
                      className="px-3 py-1 rounded-full bg-[#89AACC]/10 border border-[#89AACC]/30 text-[11px] font-mono-tech text-[#a8c6e5]"
                    >
                      {st}
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="pt-6 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 relative z-10">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech text-neutral-400">
                <Lock className="w-3.5 h-3.5 text-emerald-400" /> Engineered for resilience &amp; auditability
              </span>
              <Link
                href={current.href}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors"
              >
                Explore Division <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
