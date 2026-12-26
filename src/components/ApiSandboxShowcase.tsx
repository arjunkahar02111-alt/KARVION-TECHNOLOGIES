"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Copy, Play, Terminal, Webhook } from "lucide-react";

type CodeLang = "curl" | "typescript" | "python";

interface SandboxEndpoint {
  id: string;
  method: "GET" | "POST";
  path: string;
  title: string;
  badge: string;
  isLive?: boolean;
  plainSummary: string;
  traceSteps: string[];
  snippets: Record<CodeLang, string>;
  sampleResponse: string;
  defaultStatus: string;
}

const ENDPOINTS: SandboxEndpoint[] = [
  {
    id: "health",
    method: "GET",
    path: "/api/health/",
    title: "Live Platform Health Probe",
    badge: "Live Probe",
    isLive: true,
    plainSummary: "Checks live response availability from this site's production Next.js server and datastore.",
    traceSteps: ["TLS 1.3 Edge", "Route Handler", "DB Readiness", "JSON Status"],
    snippets: {
      curl: `curl -i https://www.karviontechnologies.in/api/health/`,
      typescript: `const res = await fetch("/api/health/");\nconst data = await res.json();\nconsole.log(res.status, data);`,
      python: `import requests\nres = requests.get("https://www.karviontechnologies.in/api/health/", timeout=5)\nprint(res.status_code, res.json())`,
    },
    sampleResponse: `{\n  "ok": true,\n  "service": "karvion-web-platform"\n}`,
    defaultStatus: "200 OK",
  },
  {
    id: "rag",
    method: "POST",
    path: "/v1/rag/query",
    title: "Citation-Backed RAG Query",
    badge: "Simulated Trace",
    plainSummary: "Shows how an applied AI search API retrieves matching document passages and returns verified citations.",
    traceSteps: ["Input Guard", "pgvector Match", "Source Filter", "Cited Payload"],
    snippets: {
      curl: `curl -X POST https://api.example.com/v1/rag/query \\\n  -H "Authorization: Bearer kv_live_..." \\\n  -H "Content-Type: application/json" \\\n  -d '{"query":"Scope rules for pentesting","topK":3}'`,
      typescript: `const res = await fetch("/v1/rag/query", {\n  method: "POST",\n  headers: { Authorization: "Bearer kv_live_...", "Content-Type": "application/json" },\n  body: JSON.stringify({ query: "Scope rules for pentesting", topK: 3 }),\n});`,
      python: `res = requests.post(\n  "https://api.example.com/v1/rag/query",\n  headers={"Authorization": "Bearer kv_live_..."},\n  json={"query": "Scope rules for pentesting", "topK": 3},\n)`,
    },
    sampleResponse: `{\n  "ok": true,\n  "grounded": true,\n  "citations": [\n    { "doc": "roe-security-policy.md", "score": 0.91 }\n  ],\n  "answer": "Written Rules of Engagement must be signed before authorized testing."\n}`,
    defaultStatus: "200 OK",
  },
  {
    id: "webhook",
    method: "POST",
    path: "/v1/webhooks/verify",
    title: "HMAC Webhook Verification",
    badge: "Simulated Trace",
    plainSummary: "Verifies incoming webhook signatures with timestamp replay protection before queuing background jobs.",
    traceSteps: ["Timestamp Check", "HMAC-SHA256", "Idempotency", "202 Accepted"],
    snippets: {
      curl: `curl -X POST https://api.example.com/v1/webhooks/verify \\\n  -H "X-Karvion-Signature: t=1766700000,v1=9f8a..." \\\n  -d '{"event":"deployment.ready","env":"production"}'`,
      typescript: `const valid = verifyHmacSha256({\n  header: req.headers.get("x-karvion-signature"),\n  rawBody,\n  secret: process.env.WEBHOOK_SECRET!,\n  toleranceSec: 300,\n});`,
      python: `expected = hmac.new(secret.encode(), f"{ts}.{raw_body}".encode(), "sha256").hexdigest()\nis_valid = hmac.compare_digest(expected, signature_v1)`,
    },
    sampleResponse: `{\n  "verified": true,\n  "replayWindow": "within_300s",\n  "idempotencyKey": "evt_92a4c1e",\n  "queued": true\n}`,
    defaultStatus: "202 ACCEPTED",
  },
  {
    id: "quota",
    method: "GET",
    path: "/v1/gateway/quota",
    title: "Scoped API Key & Quota Check",
    badge: "Simulated Trace",
    plainSummary: "Validates a SHA-256 hashed API key and enforces per-tenant sliding-window rate limits cleanly.",
    traceSteps: ["SHA-256 Digest", "Role Scope Check", "Redis Window", "Rate Headers"],
    snippets: {
      curl: `curl -i https://api.example.com/v1/gateway/quota \\\n  -H "X-API-Key: kv_client_94x7"`,
      typescript: `const res = await fetch("/v1/gateway/quota", {\n  headers: { "X-API-Key": process.env.API_KEY! },\n});\n// X-RateLimit-Remaining: 499 / 500`,
      python: `res = requests.get(\n  "https://api.example.com/v1/gateway/quota",\n  headers={"X-API-Key": os.environ["API_KEY"]},\n)`,
    },
    sampleResponse: `{\n  "keyDigest": "sha256:4c9d...81a0",\n  "scope": ["orders:read", "webhooks:emit"],\n  "limit": 500,\n  "remaining": 499,\n  "resetInSeconds": 58\n}`,
    defaultStatus: "200 OK",
  },
];

export function ApiSandboxShowcase({ className = "bg-[#0a0a0a]" }: { className?: string }) {
  const [selectedId, setSelectedId] = useState<string>(ENDPOINTS[0].id);
  const [lang, setLang] = useState<CodeLang>("curl");
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeStage, setActiveStage] = useState<number>(3);
  const [output, setOutput] = useState<{
    status: string;
    latencyMs: number;
    body: string;
    modeLabel: string;
  }>({
    status: ENDPOINTS[0].defaultStatus,
    latencyMs: 18,
    body: ENDPOINTS[0].sampleResponse,
    modeLabel: "Ready — click Run Request",
  });

  const current = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];

  const selectEndpoint = (ep: SandboxEndpoint) => {
    setSelectedId(ep.id);
    setActiveStage(3);
    setOutput({
      status: ep.defaultStatus,
      latencyMs: ep.isLive ? 18 : 24,
      body: ep.sampleResponse,
      modeLabel: ep.isLive ? "Live endpoint ready" : "Sample response",
    });
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(current.snippets[lang]).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const runProbe = async () => {
    if (running) return;
    setRunning(true);
    setActiveStage(0);

    for (let s = 1; s <= 3; s++) {
      await new Promise((r) => setTimeout(r, 110));
      setActiveStage(s);
    }

    if (current.isLive) {
      const started = performance.now();
      try {
        const res = await fetch(current.path, { cache: "no-store" });
        const json = await res.json().catch(() => null);
        const ms = Math.max(1, Math.round(performance.now() - started));
        setOutput({
          status: `${res.status} ${res.ok ? "OK" : "ERR"}`,
          latencyMs: ms,
          body: json ? JSON.stringify(json, null, 2) : current.sampleResponse,
          modeLabel: "Executed live against /api/health/",
        });
      } catch {
        setOutput({
          status: "503 ERR",
          latencyMs: 0,
          body: `{\n  "ok": false,\n  "message": "Network unreachable"\n}`,
          modeLabel: "Live probe failed",
        });
      }
    } else {
      setOutput({
        status: current.defaultStatus,
        latencyMs: 21,
        body: current.sampleResponse,
        modeLabel: "Simulated architecture trace",
      });
    }
    setRunning(false);
  };

  return (
    <section className={`cv-auto relative w-full ${className} border-t border-white/[0.06] text-white py-14 md:py-16 px-6 md:px-12 overflow-hidden`}>
      <div className="laser-divider mb-10 relative z-10" aria-hidden="true" />
      <div className="relative z-10 max-w-[1200px] mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#89AACC] uppercase tracking-[0.18em] mb-2">
              <span className="w-6 h-px bg-[#89AACC]/60" />
              <span>Interactive API Explorer</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight text-white">
              Inspect live requests,{" "}
              <span className="font-display italic accent-text-gradient">step by step</span>
            </h2>
            <p className="text-sm text-neutral-400 mt-2 max-w-2xl leading-relaxed">
              Test our real health endpoint or inspect how we structure RAG retrieval, HMAC webhooks, and rate-limited APIs.
            </p>
          </div>
          <Link
            href="/services/api-development/"
            className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1 shrink-0"
          >
            API Engineering Division <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Endpoint Selector Rail */}
          <div className="lg:col-span-4 flex flex-col gap-2.5">
            {ENDPOINTS.map((ep) => {
              const active = ep.id === current.id;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => selectEndpoint(ep)}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                    active
                      ? "liquid-glass-strong border-[#89AACC]/55"
                      : "liquid-glass border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono-tech text-[10px] font-semibold ${
                        ep.method === "GET"
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-[#89AACC]/15 text-[#c8def4] border border-[#89AACC]/35"
                      }`}
                    >
                      {ep.method}
                    </span>
                    <span className="text-[10px] font-medium text-neutral-400">{ep.badge}</span>
                  </div>
                  <div className="text-sm font-semibold text-white">{ep.title}</div>
                  <div className="text-[11px] font-mono-tech text-[#89AACC] mt-0.5 truncate">{ep.path}</div>
                </button>
              );
            })}
          </div>

          {/* Split IDE Request & Response Inspector */}
          <div className="lg:col-span-8 liquid-glass-strong rounded-2xl border border-white/15 overflow-hidden flex flex-col justify-between">
            {/* Top Request Bar */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-black/35 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Webhook className="w-4 h-4 text-[#89AACC] shrink-0" />
                <span className="font-mono-tech text-xs text-white truncate">
                  {current.method} {current.path}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-white/5 p-0.5 rounded-full border border-white/10">
                  {(["curl", "typescript", "python"] as CodeLang[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setLang(item)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                        lang === item ? "bg-white text-black font-semibold" : "text-neutral-300 hover:text-white"
                      }`}
                    >
                      {item === "curl" ? "cURL" : item === "typescript" ? "TypeScript" : "Python"}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void runProbe()}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-60"
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>{running ? "Running..." : "Run Request"}</span>
                </button>
              </div>
            </div>

            {/* Plain Summary + Animated 4-Stage Pipeline Trace */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 space-y-3 bg-[#090b10]/70">
              <p className="text-[13px] text-neutral-300 leading-relaxed">{current.plainSummary}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {current.traceSteps.map((step, sIdx) => {
                  const lit = sIdx <= activeStage;
                  return (
                    <div
                      key={step}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-medium flex items-center gap-1.5 transition-colors ${
                        lit
                          ? "bg-[#89AACC]/10 border-[#89AACC]/40 text-white"
                          : "bg-black/40 border-white/10 text-neutral-500"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          lit ? "bg-emerald-400" : "bg-neutral-600"
                        }`}
                      />
                      <span className="truncate">{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Code + Output Split Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/10 flex-1 bg-[#07090d]">
              <div className="p-4 flex flex-col justify-between space-y-2">
                <div className="flex items-center justify-between text-[11px] text-neutral-400">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Terminal className="w-3.5 h-3.5 text-[#89AACC]" /> Request Snippet
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="text-[11px] sm:text-xs font-mono-tech text-[#c8def4] whitespace-pre-wrap break-all leading-relaxed py-2">
                  {current.snippets[lang]}
                </pre>
              </div>

              <div className="p-4 flex flex-col justify-between space-y-2 bg-[#06080b]">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-neutral-400">{output.modeLabel}</span>
                  <div className="flex items-center gap-2 font-mono-tech">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                      {output.status}
                    </span>
                    <span className="text-neutral-400">{output.latencyMs}ms</span>
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.pre
                    key={`${current.id}-${output.status}-${output.latencyMs}`}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    className="text-[11px] sm:text-xs font-mono-tech text-neutral-200 whitespace-pre-wrap break-all leading-relaxed py-2"
                  >
                    {output.body}
                  </motion.pre>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
