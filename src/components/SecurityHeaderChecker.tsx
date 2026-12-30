"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Globe, Lock, ShieldCheck, XCircle } from "lucide-react";
import { ToolAiAdvisorBox } from "@/components/ToolAiAdvisorBox";

interface HeaderCheckResult {
  header: string;
  label: string;
  status: "pass" | "warn" | "missing";
  value: string | null;
  recommendation: string | null;
}

interface SecurityHeaderReport {
  target: string;
  hostname: string;
  resolvedIp: string;
  httpStatus: number;
  redirects?: Array<{ status: number; from: string; to: string }>;
  score: number;
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  tls: {
    authorized: boolean;
    authorizationError: string | null;
    protocol: string | null;
    cipher: string | null;
    subjectCN: string | null;
    issuer: string | null;
    validFrom: string | null;
    validTo: string | null;
    daysRemaining: number | null;
    sanCount: number;
  };
  headers: HeaderCheckResult[];
  exposedHeaders: {
    server: string | null;
    xPoweredBy: string | null;
  };
  warnings: string[];
  checkedAt: string;
}

const PRESET_DOMAINS = ["www.karviontechnologies.in", "karviontechnologies.in", "cloudflare.com", "github.com"];

export function SecurityHeaderChecker({ compact = false }: { compact?: boolean }) {
  const [target, setTarget] = useState("www.karviontechnologies.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [report, setReport] = useState<SecurityHeaderReport | null>(null);

  async function runCheck(domainOverride?: string) {
    const queryTarget = (domainOverride ?? target).trim();
    if (!queryTarget) {
      setError("Enter a public domain name (e.g. karviontechnologies.in).");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/tools/security-headers/?target=${encodeURIComponent(queryTarget)}`);
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        setError(payload.error?.message || "Security inspection failed.");
        setReport(null);
      } else {
        setReport(payload.data);
      }
    } catch {
      setError("Network error while contacting the security header inspector.");
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  const gradeColor =
    report?.grade === "A+" || report?.grade === "A"
      ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
      : report?.grade === "B"
        ? "bg-[#89AACC]/20 border-[#89AACC]/40 text-[#a8c6e5]"
        : report?.grade === "C"
          ? "bg-amber-500/20 border-amber-400/40 text-amber-300"
          : "bg-red-500/20 border-red-400/40 text-red-300";

  return (
    <div className={compact ? "space-y-4" : "space-y-5"}>
      <div className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#89AACC] shrink-0" />
            <span>Live Server Header &amp; TLS Security Checker</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            Inspects live HTTPS TLS certificate trust, cipher suite, and OWASP HTTP security headers with SSRF-protected
            public DNS validation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.12em] text-slate-400 mr-1">Quick try:</span>
          {PRESET_DOMAINS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setTarget(preset);
                runCheck(preset);
              }}
              className="interactive-press px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-sky-400/50 text-[11px] font-mono-tech text-slate-300 hover:text-white cursor-pointer transition-colors whitespace-nowrap"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCheck();
        }}
        className="flex flex-col sm:flex-row gap-2.5"
      >
        <div className="relative flex-1">
          <Globe className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Target public domain"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            placeholder="Enter domain (e.g. example.com)"
            className="input-surface w-full rounded-full pl-10 pr-4 py-2.5 text-base sm:text-xs font-mono-tech"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-60 shrink-0"
        >
          {loading ? "Inspecting TLS & Headers..." : "Inspect Live Server"}
        </button>
      </form>

      {error ? (
        <div className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {report ? (
        <div className="space-y-4">
          {/* Summary Bar */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4 p-4 rounded-2xl bg-black/55 border border-white/10 flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-2xl font-bold shrink-0 ${gradeColor}`}>
                {report.grade}
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Security Posture Score</div>
                <div className="text-lg font-semibold text-white">{report.score} / 100</div>
                <div className="text-[11px] font-mono-tech text-[#89AACC] truncate">
                  HTTP {report.httpStatus} · {report.resolvedIp}
                </div>
              </div>
            </div>

            <div className="md:col-span-8 p-4 rounded-2xl bg-black/55 border border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-[#89AACC]" /> TLS Protocol
                </div>
                <div className="font-mono-tech text-white mt-1">{report.tls.protocol || "Unknown"}</div>
                <div className="text-[10px] text-neutral-400 mt-0.5">
                  {report.tls.authorized ? "Trusted Chain" : "Untrusted Chain"}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Issuer</div>
                <div className="text-white mt-1 truncate" title={report.tls.issuer || ""}>
                  {report.tls.issuer || "Unknown"}
                </div>
                <div className="text-[10px] text-neutral-400 mt-0.5">{report.tls.sanCount} SAN entries</div>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Cert Expiry</div>
                <div
                  className={`font-mono-tech mt-1 ${
                    report.tls.daysRemaining !== null && report.tls.daysRemaining < 14
                      ? "text-amber-300"
                      : "text-emerald-300"
                  }`}
                >
                  {report.tls.daysRemaining !== null ? `${report.tls.daysRemaining} days` : "N/A"}
                </div>
                <div className="text-[10px] text-neutral-400 truncate">{report.tls.subjectCN || report.hostname}</div>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">Cipher</div>
                <div className="font-mono-tech text-[11px] text-neutral-200 mt-1 break-words">
                  {report.tls.cipher || "N/A"}
                </div>
              </div>
            </div>
          </div>

          {report.redirects && report.redirects.length > 0 ? (
            <div className="p-3 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/25 text-[11px] font-mono-tech text-[#a8c6e5]">
              Followed {report.redirects.map((r) => `HTTP ${r.status} → ${r.to}`).join(" · ")}
            </div>
          ) : null}

          {report.warnings.length > 0 ? (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1 text-xs text-amber-200">
              {report.warnings.map((w) => (
                <div key={w} className="flex items-start gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          ) : null}

          {/* Individual Headers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {report.headers.map((h) => (
              <div key={h.header} className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{h.label}</span>
                  {h.status === "pass" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono-tech">
                      <CheckCircle2 className="w-3 h-3" /> Present
                    </span>
                  ) : h.status === "warn" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-mono-tech">
                      <AlertTriangle className="w-3 h-3" /> Weak
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 text-[10px] font-mono-tech">
                      <XCircle className="w-3 h-3" /> Missing
                    </span>
                  )}
                </div>
                {h.value ? (
                  <div className="text-[11px] font-mono-tech text-[#89AACC] break-all bg-black/40 p-2 rounded-lg border border-white/5">
                    {h.value}
                  </div>
                ) : null}
                {h.recommendation ? <p className="text-[11px] text-neutral-400">{h.recommendation}</p> : null}
              </div>
            ))}
          </div>

          <ToolAiAdvisorBox
            kind="security_headers"
            target={report.hostname}
            reportData={{
              grade: report.grade,
              score: report.score,
              tlsProtocol: report.tls.protocol,
              warnings: report.warnings,
              missingOrWeakHeaders: report.headers
                .filter((h) => h.status !== "pass")
                .map((h) => ({ header: h.header, status: h.status, recommendation: h.recommendation })),
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
