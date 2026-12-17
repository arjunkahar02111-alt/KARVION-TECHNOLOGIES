"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";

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
        setError(json?.error?.message || "AI analysis failed.");
      } else {
        setResult(json.data);
      }
    } catch {
      setError("Network error requesting AI remediation advice.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#00C8FF]/25 bg-[#0B1424]/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-mono-tech text-[#00C8FF] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          AI Security &amp; Remediation Advisor
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void analyze()}
          className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {result ? "Re-Analyze With AI" : "Explain & Fix With AI"}
        </button>
      </div>

      {error ? <p className="text-xs text-red-400">{error}</p> : null}

      {result ? (
        <div className="space-y-3 pt-1 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-neutral-200 leading-relaxed">{result.summary}</p>
            <span className="px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] border border-[#00C8FF]/35 text-[#00C8FF]">
              Risk: {result.riskLevel}
            </span>
          </div>

          <div className="space-y-2.5">
            {result.fixes.map((fix, i) => (
              <div key={i} className="rounded-xl bg-black/45 border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{fix.title}</span>
                  <span className="text-[10px] font-mono-tech text-[#89AACC]">{fix.severity}</span>
                </div>
                <p className="text-neutral-300 leading-relaxed">{fix.explanation}</p>
                {fix.snippet ? (
                  <pre className="p-2.5 rounded-lg bg-[#050810] border border-white/10 text-[11px] font-mono-tech text-emerald-300 overflow-x-auto">
                    <code>{fix.snippet}</code>
                  </pre>
                ) : null}
              </div>
            ))}
          </div>

          <Link
            href={result.recommendedHref}
            className="inline-flex items-center gap-1.5 text-[#00C8FF] hover:underline font-mono-tech text-[11px]"
          >
            Need engineering help implementing these fixes? Explore our services <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      ) : (
        <p className="text-xs text-neutral-400">
          Translate these scan findings into prioritized fixes and copy-paste Nginx / DNS / HTML remediation snippets.
        </p>
      )}
    </div>
  );
}
