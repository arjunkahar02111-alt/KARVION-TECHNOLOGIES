"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Send, SkipForward, X } from "lucide-react";
import { getStepsForFlow, type GuidedFlowState } from "@/components/karvion-ai/guidedFlows";

interface GuidedFlowCardProps {
  flow: GuidedFlowState;
  conversationId: string;
  conversationSummary: string;
  pathname: string;
  attachedFileSummary?: string;
  onSelectAnswer: (value: string) => void;
  onSkip: () => void;
  onCancel: () => void;
  onSubmitted: (ref: string, message: string) => void;
  onNavigate?: () => void;
}

export function GuidedFlowCard({
  flow,
  conversationId,
  conversationSummary,
  pathname,
  attachedFileSummary,
  onSelectAnswer,
  onSkip,
  onCancel,
  onSubmitted,
  onNavigate,
}: GuidedFlowCardProps) {
  const steps = getStepsForFlow(flow.kind);
  const currentStep = steps[flow.stepIndex] || steps[0];
  const isSupport = flow.kind === "technical_support";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrMsg("");

    if (fullName.trim().length < 2) {
      setErrMsg("Please enter your name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrMsg("Please enter a valid email address.");
      return;
    }
    if (!consent) {
      setErrMsg("Privacy consent is required before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const a = flow.answers;
      const summaryLines = isSupport
        ? [
            `Service: ${a.service || "Unspecified"}`,
            `Issue: ${a.problem || ""}`,
            `Started: ${a.started || "Unspecified"}`,
            a.error && a.error !== "Skipped" ? `Error / Status: ${a.error}` : "",
            attachedFileSummary ? `Attached file: ${attachedFileSummary}` : "",
          ]
            .filter(Boolean)
            .join("\n")
        : [
            `System Stage: ${a.systemType || "Unspecified"}`,
            `Problem to Solve: ${a.problem || ""}`,
            attachedFileSummary ? `Attached file: ${attachedFileSummary}` : "",
          ]
            .filter(Boolean)
            .join("\n");

      const res = await fetch("/api/ai/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: isSupport ? "human_handoff" : "project_brief",
          conversationId,
          fullName: fullName.trim(),
          email: email.trim(),
          preferredChannel: "Email",
          projectName: isSupport
            ? `Support: ${a.service || "Technical Issue"}`
            : a.build || "New Project Discussion",
          projectType: isSupport ? a.service || "Technical Support" : a.build || "Custom Software",
          projectDescription: summaryLines || a.problem || "Guided enquiry via KARVION AI CONCIERGE",
          estimatedBudget: a.budget && a.budget !== "Skipped" ? a.budget : "To be discussed",
          expectedTimeline: a.timeline && a.timeline !== "Skipped" ? a.timeline : "Flexible",
          conversationSummary,
          sourcePath: pathname,
          privacyConsent: consent,
        }),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json.data?.referenceCode) {
        setErrMsg(json?.error?.message || "Unable to submit request right now.");
        return;
      }

      onSubmitted(String(json.data.referenceCode), String(json.data.message || ""));
    } catch {
      setErrMsg("Network error while submitting. You can retry or visit /contact/.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl bg-[#14171f] border border-[#89AACC]/30 p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-medium text-[#89AACC]">
          {isSupport ? "Technical Support" : "Project Discovery"} · Question {flow.stepIndex + 1} of {steps.length}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="w-3 h-3" /> Exit guide
        </button>
      </div>

      {!currentStep.isContactFinal ? (
        <div className="space-y-2.5">
          {currentStep.chips && currentStep.chips.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {currentStep.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onSelectAnswer(chip)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/15 hover:border-[#89AACC] hover:bg-white/[0.08] text-xs font-medium text-white cursor-pointer transition-colors"
                >
                  <span>{chip}</span>
                  <ArrowRight className="w-3 h-3 text-[#89AACC]" />
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[11.5px] text-neutral-400">
              Type your response in the message box below and press Enter.
            </p>
          )}

          {currentStep.optional ? (
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex items-center gap-1 text-[11.5px] font-medium text-neutral-400 hover:text-[#89AACC] cursor-pointer"
            >
              <SkipForward className="w-3 h-3" /> Skip optional question
            </button>
          ) : null}
        </div>
      ) : (
        <form onSubmit={handleFinalSubmit} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="gf-name" className="sr-only">
                Your Name
              </label>
              <input
                id="gf-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Name *"
                className="w-full min-h-[38px] bg-[#0d0f14] border border-white/15 focus:border-[#89AACC] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="gf-email" className="sr-only">
                Business Email
              </label>
              <input
                id="gf-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Business Email *"
                className="w-full min-h-[38px] bg-[#0d0f14] border border-white/15 focus:border-[#89AACC] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 text-[11px] text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-0.5 accent-[#89AACC]"
            />
            <span>
              I agree to share this with Karvion&apos;s engineering team under the{" "}
              <Link href="/privacy-policy/" onClick={onNavigate} className="text-[#89AACC] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {errMsg ? (
            <div role="alert" className="text-[11px] text-red-400">
              {errMsg}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 min-h-[38px] px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>{isSupport ? "Submit Support Request" : "Send to Engineering Team"}</span>
            </button>
            {isSupport ? (
              <Link
                href="/support/"
                onClick={onNavigate}
                className="px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-neutral-300 hover:text-white inline-flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3 text-[#89AACC]" /> Support Portal
              </Link>
            ) : null}
          </div>
        </form>
      )}
    </div>
  );
}
