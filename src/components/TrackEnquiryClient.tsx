"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Check, Clock, Loader2, Mail, Search, ShieldCheck } from "lucide-react";

interface TimelineStage {
  step: string;
  title: string;
  description: string;
  state: "completed" | "current" | "upcoming";
}

interface TrackingResult {
  referenceCode: string;
  submittedAt: string;
  lastUpdatedAt: string;
  requiredService: string;
  projectTitle: string;
  status: string;
  tone: "info" | "warning" | "success" | "neutral";
  summary: string;
  nextSteps: string;
  timeline: TimelineStage[];
}

function formatReadableDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return `${new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d)} IST`;
}

function getToneBadgeClasses(tone: TrackingResult["tone"]): string {
  switch (tone) {
    case "success":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
    case "warning":
      return "bg-amber-500/15 text-amber-200 border-amber-500/40";
    case "neutral":
      return "bg-white/10 text-neutral-300 border-white/20";
    case "info":
    default:
      return "bg-[#89AACC]/15 text-[#c8def4] border-[#89AACC]/40";
  }
}

export function TrackEnquiryClient() {
  const [referenceCode, setReferenceCode] = useState("");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);

  const performLookup = useCallback(
    async (opts: { ref: string; emailVal: string; tokenVal: string }) => {
      setLoading(true);
      setErrorMsg("");
      try {
        const res = await fetch("/api/enquiries/track/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            referenceCode: opts.ref.trim().toUpperCase(),
            email: opts.emailVal.trim(),
            token: opts.tokenVal.trim(),
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok || !json.data) {
          setResult(null);
          setErrorMsg(
            json?.error?.message ||
              "No matching enquiry was found. Please verify your reference number and email address."
          );
          return;
        }
        setResult(json.data as TrackingResult);
      } catch {
        setResult(null);
        setErrorMsg("Unable to reach the tracking service right now. Please try again shortly.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const qRef = (sp.get("ref") || "").trim().toUpperCase();
    const qToken = (sp.get("token") || "").trim();
    if (qRef) setReferenceCode(qRef);
    if (qToken) setToken(qToken);
    if (qRef && qToken) {
      void performLookup({ ref: qRef, emailVal: "", tokenVal: qToken });
    }
  }, [performLookup]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referenceCode.trim()) {
      setErrorMsg("Please enter your enquiry reference number (e.g. KT-ENQ-2026-0016).");
      return;
    }
    if (!email.trim() && !token.trim()) {
      setErrorMsg("Please enter the email address used when submitting your enquiry.");
      return;
    }
    void performLookup({ ref: referenceCode, emailVal: email, tokenVal: token });
  };

  return (
    <div className="space-y-8">
      <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Verify &amp; Retrieve Status</h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-1">
              Enter your reference number and the email address used during submission to view live progress.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-[#89AACC]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Protected Lookup
          </span>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="track-ref-input"
              className="block text-xs font-medium text-neutral-300 mb-1.5"
            >
              Reference Number *
            </label>
            <input
              id="track-ref-input"
              type="text"
              required
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value.toUpperCase())}
              placeholder="KT-ENQ-2026-0016"
              className="w-full min-h-[44px] bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-base sm:text-sm font-mono-tech text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#89AACC]"
            />
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="track-email-input"
              className="block text-xs font-medium text-neutral-300 mb-1.5"
            >
              Submission Email Address {token ? "(Optional with email link)" : "*"}
            </label>
            <input
              id="track-email-input"
              type="email"
              required={!token}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full min-h-[44px] bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#89AACC]"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl accent-gradient hover:opacity-95 text-black font-semibold text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#89AACC]"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>{loading ? "Checking" : "Track"}</span>
            </button>
          </div>
        </form>

        {errorMsg ? (
          <div
            role="alert"
            className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs sm:text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
            <span>{errorMsg}</span>
          </div>
        ) : null}
      </div>

      {result ? (
        <div
          aria-live="polite"
          className="liquid-glass-strong rounded-2xl p-6 sm:p-8 border border-white/15 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/10">
            <div className="space-y-1.5">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">
                Verified Enquiry Record
              </div>
              <h3 className="text-2xl font-mono-tech font-bold text-white tracking-wide">
                {result.referenceCode}
              </h3>
              <p className="text-sm text-neutral-300">{result.projectTitle}</p>
            </div>
            <div className="flex flex-col sm:items-end gap-2">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-medium uppercase tracking-wider ${getToneBadgeClasses(
                  result.tone
                )}`}
              >
                <Clock className="w-3.5 h-3.5" />
                {result.status}
              </span>
              <span className="text-xs text-neutral-400">
                Service: <span className="text-neutral-200">{result.requiredService}</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-black/40 border border-white/10">
              <div className="text-xs font-medium text-neutral-400 mb-1">Submission Date</div>
              <div className="text-sm font-medium text-white">{formatReadableDate(result.submittedAt)}</div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/10">
              <div className="text-xs font-medium text-neutral-400 mb-1">Last Updated</div>
              <div className="text-sm font-medium text-white">{formatReadableDate(result.lastUpdatedAt)}</div>
            </div>
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 sm:col-span-2 lg:col-span-1">
              <div className="text-xs font-medium text-neutral-400 mb-1">Requested Service</div>
              <div className="text-sm font-medium text-white">{result.requiredService}</div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">
              Progress Timeline
            </div>
            <ol className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {result.timeline.map((stage) => {
                const isDone = stage.state === "completed";
                const isCurrent = stage.state === "current";
                return (
                  <li
                    key={stage.step}
                    className={`p-4 rounded-xl border transition-colors ${
                      isCurrent
                        ? "bg-[#89AACC]/12 border-[#89AACC]/55"
                        : isDone
                          ? "bg-emerald-500/10 border-emerald-500/30"
                          : "bg-white/[0.02] border-white/10 opacity-80"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-mono-tech text-xs font-bold text-[#89AACC]">{stage.step}</span>
                      <span
                        className={`text-[10px] font-medium uppercase px-2 py-0.5 rounded-full border ${
                          isCurrent
                            ? "bg-[#89AACC]/20 text-[#c8def4] border-[#89AACC]/45"
                            : isDone
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/35"
                              : "bg-white/5 text-neutral-400 border-white/10"
                        }`}
                      >
                        {isDone ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="w-3 h-3" /> Done
                          </span>
                        ) : isCurrent ? (
                          "Active"
                        ) : (
                          "Pending"
                        )}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white mb-1">{stage.title}</div>
                    <p className="text-xs text-neutral-300 leading-relaxed">{stage.description}</p>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">Current Summary</div>
              <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{result.summary}</p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">Relevant Next Steps</div>
              <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed">{result.nextSteps}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/10 text-xs text-slate-300">
            <div className="flex items-start gap-2.5 min-w-0">
              <Mail className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed min-w-0">
                Questions about this enquiry? Reply to your confirmation email or write to{" "}
                <a
                  href="mailto:admin@karviontechnologies.in"
                  className="text-sky-300 hover:underline font-mono-tech break-all sm:break-normal"
                >
                  admin@karviontechnologies.in
                </a>
                .
              </p>
            </div>
            <Link
              href="/contact/"
              className="interactive-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-white hover:border-[#89AACC] shrink-0 whitespace-nowrap"
            >
              Submit Another Enquiry
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
