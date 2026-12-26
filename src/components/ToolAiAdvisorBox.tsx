"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, ShieldCheck } from "lucide-react";

interface RemediationFix {
  title: string;
  severity: string;
  explanation: string;
  snippet?: string;
}

export function ToolAiAdvisorBox({
  kind,
  target,
  reportData,
}: {
  kind: "security_headers" | "dns" | "seo_html";
  target: string;
  reportData: unknown;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    summary: string;
    riskLevel: string;
    fixes: RemediationFix[];
    recommendedHref: string;
  } | null>(null);

  const analyze = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/analyze/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          target,
          reportJson: typeof reportData === "string" ? reportData : JSON.stringify(reportData),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setError(json?.error?.message || "Analysis failed.");
      } else {
        setResult(json.data);
      }
    } catch {
      setError("Network error generating remediation steps.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#111318] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-medium text-[#93c5fd] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" />
          Remediation Guide
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void analyze()}
          className="px-4 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
          {result ? "Refresh Fix Steps" : "Generate Fix Steps"}
        </button>
      </div>

      {error ? <p className="text-xs text-red-400">{error}</p> : null}

      {result ? (
        <div className="space-y-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-neutral-200 leading-relaxed">{result.summary}</p>
            <span className="px-2.5 py-0.5 rounded-md font-mono-tech text-[11px] border border-white/15 text-[#93c5fd]">
              Risk: {result.riskLevel}
            </span>
          </div>

          <div className="space-y-2.5">
            {result.fixes.map((fix, i) => (
              <div key={i} className="rounded-lg bg-[#09090b] border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{fix.title}</span>
                  <span className="text-[11px] font-mono-tech text-[#93c5fd]">{fix.severity}</span>
                </div>
                <p className="text-neutral-300 leading-relaxed">{fix.explanation}</p>
                {fix.snippet ? (
                  <pre className="p-2.5 rounded-lg bg-black border border-white/10 text-[11px] font-mono-tech text-emerald-300 overflow-x-auto">
                    <code>{fix.snippet}</code>
                  </pre>
                ) : null}
              </div>
            ))}
          </div>

          <Link
            href={result.recommendedHref}
            className="inline-flex items-center gap-1.5 text-[#93c5fd] hover:underline text-xs"
          >
            Need help applying these fixes? View our services <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <p className="text-xs text-neutral-400">
          Turn these scan results into clear, prioritized steps with ready-to-use Nginx, DNS, or HTML snippets.
        </p>
      )}
    </div>
  );
}
