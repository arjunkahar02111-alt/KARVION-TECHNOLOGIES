"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, Copy, Cpu, ShieldCheck, Terminal } from "lucide-react";
import type { ProductItem } from "@/lib/types";

type PreviewTab = "workflow" | "output" | "safeguards";

interface WorkbenchSpec {
  stages: Array<{ code: string; name: string; detail: string }>;
  sampleLabel: string;
  sampleCode: string;
  safeguards: string[];
  tryHref?: { label: string; href: string };
}

function buildWorkbenchSpec(product: ProductItem): WorkbenchSpec {
  switch (product.slug) {
    case "karvion-ai-studio":
      return {
        stages: [
          { code: "01", name: "Document Chunking", detail: "Approved PDFs and docs split with source permissions" },
          { code: "02", name: "pgvector Retrieval", detail: "Hybrid semantic + keyword lookup before model generation" },
          { code: "03", name: "Schema & Citation Guard", detail: "Strict Zod response checks and human ticket handoff" },
        ],
        sampleLabel: "POST /studio/v1/query · Grounded Output",
        sampleCode: `{\n  "grounded": true,\n  "model": "multi-provider-router",\n  "sources": ["security-policy.md#L12"],\n  "handoffRequired": false,\n  "answer": "Authorized security audits require a signed Rules of Engagement document prior to testing."\n}`,
        safeguards: [
          "Strict source-document tenant isolation (zero cross-client retrieval)",
          "Prompt-injection boundary checks before LLM invocation",
          "Automatic fallback to human ticketing when confidence drops",
        ],
        tryHref: { label: "Try Live Company Assistant", href: "/assistant/" },
      };
    case "karvion-developer-tools":
      return {
        stages: [
          { code: "01", name: "Client-Side Decode", detail: "JWT, JSON, UUID, Base64 & CIDR stay in browser memory" },
          { code: "02", name: "Server TLS Probe", detail: "Live HTTPS, CSP, HSTS & DNS inspection via hardened API" },
          { code: "03", name: "SEO Schema Audit", detail: "Meta length, robots, sitemap & JSON-LD syntax validation" },
        ],
        sampleLabel: "Header & DNS Probe Result",
        sampleCode: `{\n  "target": "karviontechnologies.in",\n  "strictTransportSecurity": "present",\n  "contentSecurityPolicy": "enforced",\n  "xFrameOptions": "SAMEORIGIN",\n  "localToolsPrivacy": "no payload leaves browser"\n}`,
        safeguards: [
          "SSRF-blocked private IP range filtering on remote header probes",
          "Zero server persistence for JWT, Base64, hash, or JSON inputs",
          "Transparent scoring mapped directly to fix recommendations",
        ],
        tryHref: { label: "Open Live Free Dev Tools", href: "/free-tools/" },
      };
    case "karvion-api-manager":
      return {
        stages: [
          { code: "01", name: "SHA-256 Key Lookup", detail: "Plaintext keys never stored; scoped permissions verified" },
          { code: "02", name: "Redis Rate Limiter", detail: "Sliding-window per-tenant quotas with standard 429 headers" },
          { code: "03", name: "Signed Webhook Queue", detail: "Idempotent dispatch with HMAC-SHA256 replay protection" },
        ],
        sampleLabel: "Gateway Quota & Audit Trace",
        sampleCode: `{\n  "keyDigest": "sha256:9b1e...4f20",\n  "scope": ["orders:read", "webhooks:dispatch"],\n  "rateLimitRemaining": 498,\n  "webhookSignature": "verified_within_300s"\n}`,
        safeguards: [
          "Zero plaintext secret storage inside operational databases",
          "Instant per-key revocation and granular endpoint scopes",
          "Tamper-evident audit logs for billing & quota events",
        ],
        tryHref: { label: "Inspect API Gateway Case Study", href: "/projects/api-management-platform/" },
      };
    case "karvion-security-intelligence":
      return {
        stages: [
          { code: "01", name: "Signed RoE Lock", detail: "Engagements locked strictly to authorized domain/IP scope" },
          { code: "02", name: "OWASP & Header Audit", detail: "Checks auth boundaries, IDOR, XSS, and TLS posture" },
          { code: "03", name: "Reproducible PoC & Retest", detail: "Developer-ready fix steps followed by patch verification" },
        ],
        sampleLabel: "Structured Finding Summary (Sample)",
        sampleCode: `{\n  "engagementPolicy": "signed-roe-required",\n  "category": "API Authentication Boundary",\n  "status": "Verified Fixed on Retest",\n  "evidence": "Redacted request/response diff archived"\n}`,
        safeguards: [
          "Zero unauthorized scanning—explicit written owner approval required",
          "Controlled request rates to protect production availability",
          "Developer-focused remediation guidance included for every finding",
        ],
        tryHref: { label: "Explore Security Knowledge Centre", href: "/security-center/" },
      };
    case "karvion-network-intelligence":
      return {
        stages: [
          { code: "01", name: "UFW & SSH Guard", detail: "Minimal port exposure, key-only SSH, and Fail2ban rules" },
          { code: "02", name: "Container & TLS Watch", detail: "Docker bridge isolation, Nginx upstream health & TLS renewal" },
          { code: "03", name: "Patch & Backup Drills", detail: "Tracked CVE OS patching and encrypted off-site backups" },
        ],
        sampleLabel: "Ubuntu VPS Posture Snapshot",
        sampleCode: `{\n  "hostRole": "isolated-docker-vps",\n  "firewall": "ufw_active_ports_80_443_only",\n  "tlsCertificate": "valid_auto_renew",\n  "backupVerification": "encrypted_snapshot_ok"\n}`,
        safeguards: [
          "Internal database & Redis containers restricted to private bridges",
          "Scheduled unattended security updates verified with service checks",
          "Zero shared public DB port exposure",
        ],
        tryHref: { label: "Visit VPS & Cloud Hub", href: "/vps-cloud/" },
      };
    default:
      return {
        stages: product.capabilities.slice(0, 3).map((cap, idx) => ({
          code: `0${idx + 1}`,
          name: `Module 0${idx + 1}`,
          detail: cap,
        })),
        sampleLabel: `${product.name} · Configuration Overview`,
        sampleCode: JSON.stringify(
          {
            product: product.slug,
            status: product.status,
            stack: product.techStack.slice(0, 4),
          },
          null,
          2
        ),
        safeguards: product.features.slice(0, 3),
      };
  }
}

export function ProductPreviewWorkbench({ product }: { product: ProductItem }) {
  const [tab, setTab] = useState<PreviewTab>("workflow");
  const [copied, setCopied] = useState(false);
  const spec = buildWorkbenchSpec(product);

  const handleCopy = () => {
    navigator.clipboard?.writeText(spec.sampleCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section
      id="product-workbench"
      className="scroll-mt-32 liquid-glass-strong rounded-2xl border border-white/15 overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-white/10 bg-black/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-4 h-4 text-[#89AACC]" />
          <span className="text-xs font-semibold text-white">{product.name} Architecture Preview</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/15 text-[11px] font-medium text-[#c8def4]">
            Status: {product.status}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-white/[0.04] p-1 rounded-full border border-white/10">
          {(
            [
              { id: "workflow", label: "Core Workflow" },
              { id: "output", label: "Runtime Schema" },
              { id: "safeguards", label: "Safeguards" },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative px-3 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                  active ? "text-black font-semibold" : "text-neutral-300 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="prodWorkbenchTab"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white -z-10"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 sm:p-6 bg-[#090b10]/70">
        <AnimatePresence mode="wait">
          {tab === "workflow" && (
            <motion.div
              key="workflow"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
            >
              {spec.stages.map((st) => (
                <div key={st.code} className="rounded-xl bg-[#0d1017] border border-white/10 p-4 space-y-1.5">
                  <div className="text-[11px] font-mono-tech text-[#89AACC]">Stage {st.code}</div>
                  <div className="text-sm font-semibold text-white">{st.name}</div>
                  <p className="text-xs text-neutral-300 leading-relaxed">{st.detail}</p>
                </div>
              ))}
            </motion.div>
          )}

          {tab === "output" && (
            <motion.div
              key="output"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="rounded-xl bg-[#06080c] border border-white/10 overflow-hidden"
            >
              <div className="px-4 py-2 border-b border-white/10 flex items-center justify-between gap-2 text-xs text-neutral-400">
                <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#89AACC]">
                  <Terminal className="w-3.5 h-3.5" /> {spec.sampleLabel}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <pre className="p-4 text-xs font-mono-tech text-[#c8def4] whitespace-pre-wrap break-all leading-relaxed">
                {spec.sampleCode}
              </pre>
            </motion.div>
          )}

          {tab === "safeguards" && (
            <motion.div
              key="safeguards"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-3.5"
            >
              {spec.safeguards.map((sg) => (
                <div key={sg} className="rounded-xl bg-[#0d1017] border border-white/10 p-4 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-neutral-200 leading-relaxed">{sg}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {spec.tryHref && (
          <div className="pt-4 mt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Representative engineering preview · {product.status} status
            </span>
            <Link
              href={spec.tryHref.href}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#89AACC] hover:text-white"
            >
              {spec.tryHref.label} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
