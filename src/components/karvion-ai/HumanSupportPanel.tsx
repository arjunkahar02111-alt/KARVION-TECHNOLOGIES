"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, Copy, Headphones, Loader2, Mail, Send, X } from "lucide-react";

interface HumanSupportPanelProps {
  conversationId: string;
  conversationSummary: string;
  pathname: string;
  attachedFileSummary?: string;
  onSubmitted: (ref: string, message: string) => void;
  onClose: () => void;
  onNavigate?: () => void;
}

export function HumanSupportPanel({
  conversationId,
  conversationSummary,
  pathname,
  attachedFileSummary,
  onSubmitted,
  onClose,
  onNavigate,
}: HumanSupportPanelProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [includeContext, setIncludeContext] = useState(true);
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrMsg("");

    if (fullName.trim().length < 2) {
      setErrMsg("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrMsg("Please enter a valid email address.");
      return;
    }
    if (subject.trim().length < 3) {
      setErrMsg("Please enter a brief subject for your request.");
      return;
    }
    if (topic.trim().length < 6) {
      setErrMsg("Please briefly describe what our support team should follow up on.");
      return;
    }
    if (!privacyConsent) {
      setErrMsg("Privacy consent is required.");
      return;
    }

    const fullNotes = [
      topic.trim(),
      attachedFileSummary ? `\nAttached file: ${attachedFileSummary}` : "",
    ]
      .filter(Boolean)
      .join("");

    setSubmitting(true);
    try {
      const res = await fetch("/api/ai/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "human_handoff",
          conversationId,
          fullName: fullName.trim(),
          email: email.trim(),
          preferredChannel: "Email",
          projectName: subject.trim(),
          projectType: "Support & Engineering Consultation",
          projectDescription: fullNotes,
          conversationSummary: includeContext ? conversationSummary : "",
          sourcePath: pathname,
          privacyConsent,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json.data?.referenceCode) {
        setErrMsg(json?.error?.message || "Unable to log handoff request.");
        return;
      }
      setSubmittedRef(String(json.data.referenceCode));
      onSubmitted(String(json.data.referenceCode), String(json.data.message || ""));
    } catch {
      setErrMsg("Network error while sending request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Talk to a Human Support Specialist"
      className="rounded-xl bg-[#14171f] border border-white/15 p-4 space-y-3.5"
    >
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-start gap-2.5">
          <Headphones className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-[14px] font-semibold text-white">Talk to a Human</h3>
            <p className="text-[12px] text-neutral-400 mt-0.5 leading-relaxed">
              This is not live 24/7 chat — submit your details below and our engineering support team will reply via email within 4–12 business hours (Mon–Sat, IST).
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close team contact panel"
          className="p-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-3 rounded-lg bg-[#0d0f14] border border-white/10 space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
            <a
              href="mailto:admin@karviontechnologies.in"
              className="font-mono-tech text-white hover:text-[#89AACC] truncate"
            >
              admin@karviontechnologies.in
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText("admin@karviontechnologies.in").catch(() => {});
              setCopiedEmail(true);
              setTimeout(() => setCopiedEmail(false), 1600);
            }}
            className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white cursor-pointer shrink-0"
          >
            {copiedEmail ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copiedEmail ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-neutral-400">
          <Clock className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
          <span>Monday – Saturday · 09:30 – 19:00 IST (UTC +5:30)</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href="/contact/"
            onClick={onNavigate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 hover:border-[#89AACC]/60 text-[11px] text-white"
          >
            Full Enquiry Form <ArrowUpRight className="w-3 h-3 text-[#89AACC]" />
          </Link>
          <Link
            href="/support/"
            onClick={onNavigate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white/[0.05] border border-white/10 hover:border-[#89AACC]/60 text-[11px] text-neutral-300"
          >
            Support Tickets <ArrowUpRight className="w-3 h-3 text-[#89AACC]" />
          </Link>
        </div>
      </div>

      {submittedRef ? (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs text-neutral-200 space-y-1.5">
          <div className="font-mono-tech text-[11px] font-semibold text-emerald-300">
            Request Logged · Reference: {submittedRef}
          </div>
          <p>
            Our engineering team has received your contact request and will follow up via email.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label htmlFor="hs-name" className="sr-only">
                Full Name
              </label>
              <input
                id="hs-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your Name *"
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/15 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="hs-email" className="sr-only">
                Email Address
              </label>
              <input
                id="hs-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address *"
                className="w-full min-h-[40px] bg-[#0d0f14] border border-white/15 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="hs-subject" className="sr-only">
              Subject
            </label>
            <input
              id="hs-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (e.g. Support Issue, Project Quote, Security Scope) *"
              className="w-full min-h-[40px] bg-[#0d0f14] border border-white/15 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="hs-topic" className="sr-only">
              Message
            </label>
            <textarea
              id="hs-topic"
              rows={2}
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Describe how our team can assist you... *"
              className="w-full bg-[#0d0f14] border border-white/15 focus:border-[#89AACC] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          {conversationSummary ? (
            <label className="flex items-start gap-2 text-[11px] text-neutral-400 cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="mt-0.5 accent-[#89AACC]"
              />
              <span>Include recent conversation context for our team</span>
            </label>
          ) : null}

          <label className="flex items-start gap-2 text-[11px] text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              className="mt-0.5 accent-[#89AACC]"
            />
            <span>
              I consent to submitting this request under the{" "}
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-colors"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Send to Engineering Team
          </button>
        </form>
      )}
    </section>
  );
}
