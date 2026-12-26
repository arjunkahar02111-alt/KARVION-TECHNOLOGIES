"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Cloud, Cpu, Lock, Shield, Webhook } from "lucide-react";

const LAYERS = [
  {
    id: "security",
    step: "01 · Security",
    title: "Access Control & Security Testing",
    plainSummary:
      "Protect user accounts, customer data, and public APIs before attackers find weak spots.",
    technicalDetail:
      "Authorized penetration testing, OWASP API checks, role-based access control, TLS 1.3, and strict server firewall rules.",
    icon: Shield,
    href: "/services/cybersecurity/",
    metrics: [
      { label: "Authorization", value: "Signed Written Scope (RoE)" },
      { label: "Coverage", value: "Web Apps · APIs · Linux VPS" },
      { label: "Deliverable", value: "Findings Report + Retest" },
    ],
    stack: ["OWASP ASVS", "RBAC & JWT", "TLS 1.3 & CSP", "Upload Validation"],
  },
  {
    id: "ai",
    step: "02 · Applied AI",
    title: "AI Assistants & Document Search",
    plainSummary:
      "Help customers and staff get accurate answers from your own documents without made-up claims.",
    technicalDetail:
      "Retrieval-Augmented Generation (RAG) with source citations, schema-validated tool calling, and direct fallback to human support.",
    icon: Cpu,
    href: "/services/ai-development/",
    metrics: [
      { label: "Models", value: "OpenAI · Gemini · Claude" },
      { label: "Accuracy", value: "Source-Cited RAG Retrieval" },
      { label: "Guardrails", value: "Schema Checks + Human Handoff" },
    ],
    stack: ["Python FastAPI", "PostgreSQL / pgvector", "Structured Output", "Eval Suite"],
  },
  {
    id: "api",
    step: "03 · APIs",
    title: "REST APIs & System Integrations",
    plainSummary:
      "Connect your web app, mobile app, billing, and partner services through fast, reliable endpoints.",
    technicalDetail:
      "Versioned REST and webhook services with hashed API keys, Redis rate limiting, and clean OpenAPI documentation.",
    icon: Webhook,
    href: "/services/api-development/",
    metrics: [
      { label: "Authentication", value: "Scoped API Keys & JWT" },
      { label: "Protection", value: "Redis Sliding-Window Limits" },
      { label: "Documentation", value: "OpenAPI 3.1 + Webhooks" },
    ],
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Redis"],
  },
  {
    id: "cloud",
    step: "04 · Infrastructure",
    title: "Linux Servers, Docker & Cloud",
    plainSummary:
      "Keep your software online, updated, and backed up without managing server maintenance yourself.",
    technicalDetail:
      "Isolated Docker containers behind Nginx and Cloudflare, unattended security patching, and encrypted off-site backups.",
    icon: Cloud,
    href: "/services/cloud-computing/",
    metrics: [
      { label: "Isolation", value: "Private Docker Networking" },
      { label: "Edge & SSL", value: "Nginx + Cloudflare Strict TLS" },
      { label: "Backups", value: "Encrypted Off-Site Snapshots" },
    ],
    stack: ["Ubuntu LTS", "Docker", "Nginx", "GitHub Actions"],
  },
];

export function ArchitectureShowcase() {
  const [selectedId, setSelectedId] = useState("security");
  const current = LAYERS.find((l) => l.id === selectedId) || LAYERS[0];

  return (
    <section className="relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
              System Architecture
            </div>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
              How every system is built
            </h2>
          </div>
          <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
            Every project follows four clear layers—combining straightforward usability for your team with solid engineering underneath.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div
            role="tablist"
            aria-label="Architecture Layers"
            className="lg:col-span-5 flex flex-col gap-2.5"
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
                  className={`text-left rounded-xl p-4 border transition-colors cursor-pointer flex items-center gap-3.5 ${
                    active
                      ? "bg-[#151821] border-[#60a5fa]/60"
                      : "bg-[#111318] border-white/10 hover:border-white/20"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      active ? "bg-white text-black" : "bg-white/5 text-[#93c5fd]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#93c5fd]">
                      {layer.step}
                    </div>
                    <div className="text-sm font-semibold text-white truncate">{layer.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#151821] p-6 sm:p-8 border border-white/12 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <div className="text-xs font-mono-tech uppercase tracking-wider text-[#93c5fd] mb-2">
                  {current.step}
                </div>
                <h3 className="text-2xl font-semibold text-white mb-3">{current.title}</h3>
                <div className="space-y-2.5 text-sm leading-relaxed">
                  <p className="text-neutral-200">{current.plainSummary}</p>
                  <p className="text-neutral-400">
                    <span className="text-neutral-200 font-medium">Technical stack: </span>
                    {current.technicalDetail}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {current.metrics.map((m) => (
                  <div key={m.label} className="p-3.5 rounded-xl bg-[#09090b] border border-white/10">
                    <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-1">{m.label}</div>
                    <div className="text-xs font-medium text-white">{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {current.stack.map((st) => (
                  <span
                    key={st}
                    className="px-3 py-1 rounded-md bg-white/[0.04] border border-white/10 text-xs font-mono-tech text-neutral-200"
                  >
                    {st}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
                <Lock className="w-3.5 h-3.5 text-emerald-400" /> Documented code and clear handover included
              </span>
              <Link
                href={current.href}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors"
              >
                Explore Service <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
