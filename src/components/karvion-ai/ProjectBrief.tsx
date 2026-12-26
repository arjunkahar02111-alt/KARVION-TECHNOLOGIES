"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Briefcase, Check, Copy, Download, Loader2, Send, X } from "lucide-react";

const PROJECT_CATEGORIES = [
  "Software Development",
  "Website Development",
  "Application Development",
  "Cybersecurity",
  "AI Solutions",
  "API Development",
  "Other",
] as const;

export interface ProjectBriefFormData {
  projectType: string;
  projectName: string;
  projectDescription: string;
  targetPlatform: string;
  techPreferences: string;
  estimatedBudget: string;
  expectedTimeline: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  preferredChannel: "Email" | "Phone" | "Telegram" | "WhatsApp";
  privacyConsent: boolean;
}

interface ProjectBriefProps {
  initialData: ProjectBriefFormData;
  conversationId: string;
  conversationSummary: string;
  pathname: string;
  onSubmitted: (ref: string, message: string) => void;
  onClose: () => void;
  onNavigate?: () => void;
}

export function ProjectBrief({
  initialData,
  conversationId,
  conversationSummary,
  pathname,
  onSubmitted,
  onClose,
  onNavigate,
}: ProjectBriefProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [form, setForm] = useState<ProjectBriefFormData>(initialData);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ref: string; message: string } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const validateStep = (targetStep: number): boolean => {
    setErrorMsg("");
    if (targetStep === 2) {
      if (!form.projectType.trim()) {
        setErrorMsg("Select a project category to continue.");
        return false;
      }
    }
    if (targetStep === 3) {
      if (form.projectName.trim().length < 2) {
        setErrorMsg("Enter a project title (at least 2 characters).");
        return false;
      }
      if (form.projectDescription.trim().length < 6) {
        setErrorMsg("Describe your core project requirements (at least 6 characters).");
        return false;
      }
    }
    if (targetStep === 4) {
      if (form.fullName.trim().length < 2) {
        setErrorMsg("Enter your full name.");
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        setErrorMsg("Enter a valid business email address.");
        return false;
      }
      if (!form.privacyConsent) {
        setErrorMsg("Privacy consent is required before reviewing and submitting.");
        return false;
      }
    }
    return true;
  };

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    if (next > step && !validateStep(next)) return;
    setStep(next);
  };

  const handleSubmit = async () => {
    if (submitting || !validateStep(4)) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/ai/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "project_brief",
          conversationId,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          preferredChannel: form.preferredChannel,
          projectName: form.projectName.trim(),
          projectType: form.projectType,
          targetPlatform: form.targetPlatform.trim() || "Web / API",
          techPreferences: form.techPreferences.trim(),
          projectDescription: form.projectDescription.trim(),
          estimatedBudget: form.estimatedBudget.trim() || "To be discussed",
          expectedTimeline: form.expectedTimeline.trim() || "Flexible",
          conversationSummary,
          sourcePath: pathname,
          privacyConsent: form.privacyConsent,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json.data?.referenceCode) {
        setErrorMsg(json?.error?.message || "Unable to submit project brief. Please try again.");
        return;
      }
      const nextRes = {
        ref: String(json.data.referenceCode),
        message: String(json.data.message || "Project brief logged successfully."),
      };
      setResult(nextRes);
      setStep(5);
      onSubmitted(nextRes.ref, nextRes.message);
    } catch {
      setErrorMsg("Network error while submitting project brief.");
    } finally {
      setSubmitting(false);
    }
  };

  const exportMarkdown = () => {
    const md = `# KARVION TECHNOLOGIES — Project Brief
- **Category:** ${form.projectType}
- **Project Title:** ${form.projectName}
- **Target Platform:** ${form.targetPlatform || "To be finalized"}
- **Preferred Stack:** ${form.techPreferences || "Open to recommendation"}
- **Contact:** ${form.fullName} (${form.email})
${result ? `- **Reference Number:** ${result.ref}` : ""}

## Requirements
${form.projectDescription}

*Note: Indicative discussion brief only; formal scope & quotation follow engineering review.*`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `karvion-project-brief-${result?.ref || "draft"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Guided Project Brief Builder"
      className="rounded-xl bg-[#14171f] border border-white/15 p-4 space-y-4"
    >
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2 min-w-0">
          <Briefcase className="w-4 h-4 text-[#89AACC] shrink-0" />
          <div className="min-w-0">
            <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#89AACC]">
              Step {step} of 5 · Project Brief
            </div>
            <h3 className="text-[13.5px] font-semibold text-white truncate">
              {step === 1
                ? "Project Category"
                : step === 2
                  ? "Project Details"
                  : step === 3
                    ? "Contact Details"
                    : step === 4
                      ? "Review Summary"
                      : "Brief Submitted"}
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project brief builder"
          className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((n) => (
          <div
            key={n}
            className={`h-1 rounded-full transition-colors ${
              n <= step ? "bg-[#89AACC]" : "bg-white/10"
            }`}
          />
        ))}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="px-3 py-2 rounded-lg bg-[#C83B45]/15 border border-[#C83B45]/40 text-[11.5px] text-[#FCA5A5]"
        >
          {errorMsg}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PROJECT_CATEGORIES.map((cat) => {
              const selected = form.projectType === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, projectType: cat }))}
                  className={`text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer min-h-[42px] ${
                    selected
                      ? "bg-[#89AACC]/15 border-[#89AACC] text-white"
                      : "bg-[#0d0f14] border-white/10 text-neutral-300 hover:border-[#89AACC]/60"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              Continue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-2.5">
          <div>
            <label htmlFor="pb-title" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
              Project Title *
            </label>
            <input
              id="pb-title"
              type="text"
              required
              value={form.projectName}
              onChange={(e) => setForm((p) => ({ ...p, projectName: e.target.value }))}
              placeholder="e.g. Zero-Trust Customer Portal & API"
              className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="pb-desc" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
              Project Description &amp; Main Requirements *
            </label>
            <textarea
              id="pb-desc"
              rows={3}
              required
              value={form.projectDescription}
              onChange={(e) => setForm((p) => ({ ...p, projectDescription: e.target.value }))}
              placeholder="Key features, security goals, integrations, or target milestones..."
              className="w-full bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="pb-platform" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                Target Platform
              </label>
              <input
                id="pb-platform"
                type="text"
                value={form.targetPlatform}
                onChange={(e) => setForm((p) => ({ ...p, targetPlatform: e.target.value }))}
                placeholder="Web, API, Mobile, Linux VPS"
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pb-timeline" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                Timeline (Optional)
              </label>
              <input
                id="pb-timeline"
                type="text"
                value={form.expectedTimeline}
                onChange={(e) => setForm((p) => ({ ...p, expectedTimeline: e.target.value }))}
                placeholder="e.g. 4–8 weeks"
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              Continue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="pb-name" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                Full Name *
              </label>
              <input
                id="pb-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                placeholder="Your full name"
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pb-email" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                Business Email *
              </label>
              <input
                id="pb-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@company.com"
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="pb-phone" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                Phone (Optional)
              </label>
              <input
                id="pb-phone"
                type="tel"
                value={form.phoneNumber}
                onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                placeholder="+91 ..."
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="pb-channel" className="block font-mono-tech text-[10px] uppercase text-neutral-400 mb-1">
                Preferred Channel
              </label>
              <select
                id="pb-channel"
                value={form.preferredChannel}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    preferredChannel: e.target.value as ProjectBriefFormData["preferredChannel"],
                  }))
                }
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
              >
                <option value="Email">Email</option>
                <option value="Phone">Phone</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Telegram">Telegram</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2 text-[11px] text-neutral-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.privacyConsent}
              onChange={(e) => setForm((p) => ({ ...p, privacyConsent: e.target.checked }))}
              className="mt-0.5 accent-[#89AACC]"
            />
            <span>
              I consent to KARVION TECHNOLOGIES processing this brief per the{" "}
              <Link href="/privacy-policy/" onClick={onNavigate} className="text-[#89AACC] underline">
                Privacy Policy
              </Link>{" "}
              (scope review only; not a binding quote).
            </span>
          </label>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold cursor-pointer min-h-[40px]"
            >
              Review Summary <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-3">
          <div className="p-3 rounded-lg bg-[#0d0f14] border border-white/10 space-y-1.5 text-xs">
            <div>
              <span className="text-neutral-400">Category:</span>{" "}
              <span className="text-white font-medium">{form.projectType}</span>
            </div>
            <div>
              <span className="text-neutral-400">Project Title:</span>{" "}
              <span className="text-white font-medium">{form.projectName}</span>
            </div>
            <div>
              <span className="text-neutral-400">Platform:</span>{" "}
              <span className="text-neutral-300">{form.targetPlatform || "Web / API"}</span>
            </div>
            <div>
              <span className="text-neutral-400">Contact:</span>{" "}
              <span className="text-neutral-300">
                {form.fullName} · {form.email} ({form.preferredChannel})
              </span>
            </div>
            <div className="pt-1 border-t border-white/10 text-neutral-300 whitespace-pre-wrap">
              {form.projectDescription}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Edit
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={exportMarkdown}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-neutral-300 hover:text-white cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> .MD
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold cursor-pointer disabled:opacity-50 min-h-[40px]"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                Submit Brief
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {step === 5 && result ? (
        <div className="space-y-3">
          <div className="p-3.5 rounded-lg bg-[#16865B]/15 border border-[#16865B]/45 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#6EE7B7]">
                <Check className="w-3.5 h-3.5" /> Reference Confirmed
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(result.ref).catch(() => {});
                  setCopiedRef(true);
                  setTimeout(() => setCopiedRef(false), 1600);
                }}
                className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-white cursor-pointer"
              >
                {copiedRef ? <Check className="w-3 h-3 text-[#6EE7B7]" /> : <Copy className="w-3 h-3" />}
                {copiedRef ? "COPIED" : "COPY"}
              </button>
            </div>
            <div className="font-mono-tech text-sm font-bold text-white tracking-wider">{result.ref}</div>
            <p className="text-xs text-neutral-300 leading-relaxed">{result.message}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/track-enquiry/?ref=${encodeURIComponent(result.ref)}`}
              onClick={onNavigate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-black text-xs font-semibold"
            >
              Track Enquiry Status <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={exportMarkdown}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download .MD
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
