"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { ArrowRight, Cloud, Cpu, Lock, Shield, Sparkles, Webhook } from "lucide-react";

const LAYERS = [
  {
    id: "security",
    badge: "LAYER 01 · DEFENSE",
    title: "Authorized Security & AppSec",
    subtitle: "Penetration testing, OWASP API auditing, and hardened server boundaries.",
    icon: Shield,
    href: "/services/cybersecurity/",
    metrics: [
      { label: "Scope Policy", value: "Signed Rules of Engagement" },
      { label: "Coverage", value: "Web · API · Network · Linux" },
      { label: "Output", value: "PoCs + Remediation + Retest" },
    ],
    stack: ["OWASP ASVS", "Zero-Trust Auth", "Magic-Byte Upload Guard", "TLS 1.3 / CSP"],
  },
  {
    id: "ai",
    badge: "LAYER 02 · INTELLIGENCE",
    title: "Applied AI & RAG Pipelines",
    subtitle: "Grounded LLM assistants, tool-calling agents, and workflow automation.",
    icon: Sparkles,
    href: "/services/ai-development/",
    metrics: [
      { label: "Providers", value: "OpenAI · Gemini · Claude" },
      { label: "Grounding", value: "Citation-Backed RAG" },
      { label: "Safety", value: "Zod Schemas + Human Handoff" },
    ],
    stack: ["Python FastAPI", "pgvector", "Tool Calling", "Eval Harness"],
  },
  {
    id: "api",
    badge: "LAYER 03 · CONNECTIVITY",
    title: "REST APIs & Gateway Systems",
    subtitle: "Rate-limited gateways, API keys, webhooks, and developer portals.",
    icon: Webhook,
    href: "/services/api-development/",
    metrics: [
      { label: "Auth", value: "Hashed Scoped Keys & JWT" },
      { label: "Throttling", value: "Redis Sliding Windows" },
      { label: "Specs", value: "OpenAPI 3.1 + Webhooks" },
    ],
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Redis"],
  },
  {
    id: "cloud",
    badge: "LAYER 04 · INFRASTRUCTURE",
    title: "Ubuntu VPS, Docker & DevOps",
    subtitle: "Private container networks, Nginx TLS, Cloudflare WAF, and CI/CD.",
    icon: Cloud,
    href: "/services/cloud-computing/",
    metrics: [
      { label: "Networking", value: "Private Docker Bridge" },
      { label: "Proxy", value: "Nginx + Cloudflare Strict SSL" },
      { label: "Recovery", value: "Automated Encrypted Backups" },
    ],
    stack: ["Docker", "Nginx", "Ubuntu LTS", "GitHub Actions"],
  },
];

export function ArchitectureShowcase() {
  const [selectedId, setSelectedId] = useState("security");
  const current = LAYERS.find((l) => l.id === selectedId) || LAYERS[0];

  return (
    <section className="relative w-full bg-[#0a0a0a] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden">
      <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
      <AmbientBackdrop variant="subtle" />
      <div className="relative z-10 max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-mono-tech text-[#89AACC] uppercase tracking-[0.28em] mb-2">
              {"// INTERACTIVE ARCHITECTURE BLUEPRINT"}
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
              Four-layer <span className="font-display italic accent-text-gradient">system design</span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-md">
            Select any architectural tier to inspect how Karvion Technologies integrates defense, intelligence,
            connectivity, and cloud infrastructure.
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
                  onClick={() => setSelectedId(layer.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
                      e.preventDefault();
                      setSelectedId(LAYERS[(idx + 1) % LAYERS.length].id);
                    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
                      e.preventDefault();
                      setSelectedId(LAYERS[(idx - 1 + LAYERS.length) % LAYERS.length].id);
                    }
                  }}
                  className={`text-left rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer flex items-center gap-4 ${
                    active
                      ? "liquid-glass-strong border-[#89AACC]/60 shadow-[0_0_25px_rgba(137,170,204,0.16)]"
                      : "liquid-glass border-white/10 hover:border-white/25"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      active ? "accent-gradient text-black" : "bg-white/5 text-[#89AACC]"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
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
          <div className="lg:col-span-7 liquid-glass-strong border-beam rounded-3xl p-6 sm:p-8 border border-white/15 flex flex-col justify-between relative overflow-hidden">
            {/* Animated Signal Trace SVG */}
            <svg
              aria-hidden="true"
              className="absolute right-0 top-0 w-72 h-72 opacity-20 pointer-events-none"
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
                  <h3 className="text-2xl sm:text-3xl font-display italic text-white mb-2">{current.title}</h3>
                  <p className="text-sm text-neutral-300 font-light max-w-xl">{current.subtitle}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {current.metrics.map((m) => (
                    <div key={m.label} className="p-3.5 rounded-2xl bg-black/45 border border-white/10">
                      <div className="text-[10px] font-mono-tech uppercase text-neutral-400 mb-1">{m.label}</div>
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
