"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, Copy, Headphones, Loader2, Mail, Send, X } from "lucide-react";

interface HumanSupportPanelProps {
  conversationId: string;
  conversationSummary: string;
  pathname: string;
  onSubmitted: (ref: string, message: string) => void;
  onClose: () => void;
  onNavigate?: () => void;
}

export function HumanSupportPanel({
  conversationId,
  conversationSummary,
  pathname,
  onSubmitted,
  onClose,
  onNavigate,
}: HumanSupportPanelProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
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
    if (topic.trim().length < 6) {
      setErrMsg("Please briefly describe what our engineering team should follow up on.");
      return;
    }
    if (!privacyConsent) {
      setErrMsg("Privacy consent is required.");
      return;
    }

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
          projectName: "Human Engineering Escalation",
          projectType: "Support & Engineering Consultation",
          projectDescription: topic.trim(),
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
      aria-label="Connect with the KARVION TECHNOLOGIES Engineering Team"
      className="rounded-xl bg-[#0B1424] border border-[#202B3B] p-4 space-y-3.5"
    >
      <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#202B3B]">
        <div className="flex items-start gap-2.5">
          <Headphones className="w-4 h-4 text-[#00C8FF] shrink-0 mt-0.5" />
          <div>
            <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#00C8FF]">
              HUMAN ESCALATION &amp; CONTACT
            </div>
            <h3 className="text-[13.5px] font-semibold text-white">Connect With Our Team</h3>
            <p className="text-[11.5px] text-[#94A3B8] mt-0.5 leading-relaxed">
              Live chat agents are not connected in this AI console. Submit a direct follow-up below or use our verified channels:
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close team contact panel"
          className="p-1.5 rounded-lg bg-[#151D2B] border border-[#202B3B] text-[#94A3B8] hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Verified Contact Channels */}
      <div className="p-3 rounded-lg bg-[#080D16] border border-[#202B3B] space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-3.5 h-3.5 text-[#087CFF] shrink-0" />
            <a
              href="mailto:admin@karviontechnologies.in"
              className="font-mono-tech text-white hover:text-[#00C8FF] truncate"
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
            className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#94A3B8] hover:text-white cursor-pointer shrink-0"
          >
            {copiedEmail ? <Check className="w-3 h-3 text-[#16865B]" /> : <Copy className="w-3 h-3" />}
            {copiedEmail ? "COPIED" : "COPY"}
          </button>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#94A3B8]">
          <Clock className="w-3.5 h-3.5 text-[#087CFF] shrink-0" />
          <span>Monday – Saturday · 09:30 – 19:00 IST (UTC +5:30)</span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            href="/contact/"
            onClick={onNavigate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] hover:border-[#087CFF] text-[11px] text-white"
          >
            Full Enquiry Form <ArrowUpRight className="w-3 h-3 text-[#00C8FF]" />
          </Link>
          <Link
            href="/support/"
            onClick={onNavigate}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] hover:border-[#087CFF] text-[11px] text-[#C8D1DC]"
          >
            Support Tickets <ArrowUpRight className="w-3 h-3 text-[#00C8FF]" />
          </Link>
        </div>
      </div>

      {submittedRef ? (
        <div className="p-3 rounded-lg bg-[#16865B]/15 border border-[#16865B]/45 text-xs text-[#C8D1DC] space-y-1.5">
          <div className="font-mono-tech text-[11px] font-semibold text-[#6EE7B7]">
            Escalation Logged · Reference: {submittedRef}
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
                className="w-full min-h-[40px] bg-[#111827] border border-[#202B3B] focus:border-[#087CFF] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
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
                className="w-full min-h-[40px] bg-[#111827] border border-[#202B3B] focus:border-[#087CFF] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="hs-topic" className="sr-only">
              How can our team assist you
            </label>
            <textarea
              id="hs-topic"
              rows={2}
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Briefly describe what you'd like our engineers to review... *"
              className="w-full bg-[#111827] border border-[#202B3B] focus:border-[#087CFF] rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          {conversationSummary ? (
            <label className="flex items-start gap-2 text-[11px] text-[#94A3B8] cursor-pointer">
              <input
                type="checkbox"
                checked={includeContext}
                onChange={(e) => setIncludeContext(e.target.checked)}
                className="mt-0.5 accent-[#087CFF]"
              />
              <span>Include recent AI conversation summary for engineering context</span>
            </label>
          ) : null}

          <label className="flex items-start gap-2 text-[11px] text-[#C8D1DC] cursor-pointer">
            <input
              type="checkbox"
              required
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              className="mt-0.5 accent-[#087CFF]"
            />
            <span>
              I consent to submitting this request under the{" "}
              <Link href="/privacy-policy/" onClick={onNavigate} className="text-[#00C8FF] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          {errMsg ? (
            <div role="alert" className="text-[11px] text-[#FCA5A5]">
              {errMsg}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-[#087CFF] hover:bg-[#1989FF] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Request Direct Follow-Up
          </button>
        </form>
      )}
    </section>
  );
}
