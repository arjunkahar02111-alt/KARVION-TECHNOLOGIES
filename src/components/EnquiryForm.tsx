"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Paperclip, Send, AlertCircle, Copy, Download, ArrowRight, ArrowLeft } from "lucide-react";
import { trackAnnouncementConversionIfAttributed } from "@/lib/announcement-tracking";

interface DynamicFieldDef {
  key: string;
  label: string;
  placeholder: string;
  options?: string[];
}

function getDynamicServiceFields(serviceName: string): DynamicFieldDef[] {
  const s = serviceName.toLowerCase();
  if (s.includes("cybersecurity") || s.includes("penetration") || s.includes("security")) {
    return [
      {
        key: "Target Asset Scope",
        label: "Target Asset Scope",
        placeholder: "Web App, REST API, Mobile App, or Linux Server",
        options: ["Web Application", "REST / GraphQL API", "Linux VPS / Cloud", "Mobile App", "Full Stack Scope"],
      },
      {
        key: "Authorization / RoE Status",
        label: "Written Authorization Status",
        placeholder: "Asset ownership / written RoE status",
        options: ["Owned Asset — Ready to Sign RoE", "Authorized Client Asset (Written Consent)", "Advisory / Hardening Only"],
      },
    ];
  }
  if (s.includes("ai") || s.includes("rag") || s.includes("llm")) {
    return [
      {
        key: "AI Architecture Type",
        label: "AI Architecture Focus",
        placeholder: "RAG Assistant, Autonomous Agent, or Workflow Pipeline",
        options: ["Grounded RAG Knowledge Assistant", "Multi-Step AI Workflow Agent", "Document Extraction / Classification", "Custom LLM API Integration"],
      },
      {
        key: "Knowledge & Data Source",
        label: "Primary Data Source",
        placeholder: "PDFs, SQL DB, CRM docs, internal wiki",
      },
    ];
  }
  if (s.includes("vps") || s.includes("cloud") || s.includes("devops")) {
    return [
      {
        key: "Preferred Region & Spec",
        label: "Target Region & Compute Spec",
        placeholder: "e.g. India/EU/US · 4 vCPU / 8 GB RAM · Ubuntu 24.04",
      },
      {
        key: "Management Tier",
        label: "Infrastructure Requirement",
        placeholder: "Hardened VPS + Docker + Backups",
        options: ["VPS Selling & Provisioning", "Full Managed DevOps + Security Patching", "CI/CD & High-Availability Migration"],
      },
    ];
  }
  if (s.includes("telegram") || s.includes("discord") || s.includes("bot") || s.includes("automation")) {
    return [
      {
        key: "Automation Platform",
        label: "Target Platform / Channels",
        placeholder: "Telegram, Discord, Webhook APIs, CRM",
        options: ["Telegram Bot + Admin Ops", "Discord Community / Role Bot", "Cross-Platform Webhook Automation", "Telegram + Payment/API Integration"],
      },
      {
        key: "Integration Endpoints",
        label: "APIs / Databases to Connect",
        placeholder: "e.g. Stripe, PostgreSQL, Google Sheets, Custom REST API",
      },
    ];
  }
  if (s.includes("api")) {
    return [
      {
        key: "API Protocol & Auth",
        label: "API Style & Authentication",
        placeholder: "REST/GraphQL · JWT, OAuth2, or API Keys",
        options: ["REST API (OpenAPI / Zod)", "GraphQL / Realtime WebSocket", "Third-Party API Gateway & Rate Limiter"],
      },
      {
        key: "Expected Throughput",
        label: "Expected Traffic Scale",
        placeholder: "e.g. 50k requests/day, low-latency webhooks",
      },
    ];
  }
  if (s.includes("mobile") || s.includes("app")) {
    return [
      {
        key: "Target Mobile Platforms",
        label: "Target Platforms",
        placeholder: "iOS, Android, or Cross-Platform",
        options: ["iOS & Android (Cross-Platform)", "Android Native / Play Store", "iOS Native / App Store", "Mobile App + Backend API"],
      },
      {
        key: "Core App Capabilities",
        label: "Key Features Needed",
        placeholder: "e.g. Push notifications, auth, offline sync, payments",
      },
    ];
  }
  return [
    {
      key: "Target Platform & Stack",
      label: "Preferred Platform / Stack",
      placeholder: "e.g. Next.js Web Platform, SaaS Dashboard, or Custom Stack",
    },
    {
      key: "Key Integrations",
      label: "Required Integrations",
      placeholder: "e.g. Auth, CRM, Admin CMS, Analytics, or Email",
    },
  ];
}

export function EnquiryForm({
  defaultService = "Custom Software Development",
  defaultKind = "Project",
  budgetTiers,
  servicesList,
}: {
  defaultService?: string;
  defaultKind?: string;
  budgetTiers: string[];
  servicesList: string[];
}) {
  const [form, setForm] = useState({
    kind: defaultKind,
    fullName: "",
    organizationName: "",
    email: "",
    phoneCountryCode: "+91",
    phoneNumber: "",
    country: "",
    clientType: "Startup",
    requiredService: defaultService,
    projectTitle: "",
    projectDescription: "",
    estimatedBudget: budgetTiers[1] || "Need Scope Assessment First",
    expectedTimeline: "1 – 2 Months",
    preferredChannel: "Email",
    privacyConsent: false,
    websiteHp: "",
  });

  const [attachmentId, setAttachmentId] = useState<string | undefined>(undefined);
  const [attachmentName, setAttachmentName] = useState<string>("");
  const [additionalReqs, setAdditionalReqs] = useState<Record<string, string>>({});
  const [utmParams, setUtmParams] = useState({ utmSource: "", utmMedium: "", utmCampaign: "" });
  const [uploading, setUploading] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [copiedRef, setCopiedRef] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [referenceCode, setReferenceCode] = useState("");
  const startedRef = useRef(false);
  const submittedRef = useRef(false);

  const dynamicFields = useMemo(
    () => getDynamicServiceFields(form.requiredService),
    [form.requiredService]
  );

  const availableServices = useMemo(
    () =>
      form.requiredService && !servicesList.includes(form.requiredService)
        ? [form.requiredService, ...servicesList]
        : servicesList,
    [form.requiredService, servicesList]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hashRaw = window.location.hash.replace(/^#/, "");
    const hp = new URLSearchParams(hashRaw);
    const sp = new URLSearchParams(window.location.search);
    const preKind = (hp.get("kind") || sp.get("kind") || "").trim();
    const preService = (hp.get("service") || sp.get("service") || "").trim();
    if (preKind || preService) {
      setForm((prev) => ({
        ...prev,
        ...(preKind ? { kind: preKind } : {}),
        ...(preService ? { requiredService: preService } : {}),
      }));
    }
    setUtmParams({
      utmSource: (sp.get("utm_source") || "").slice(0, 80),
      utmMedium: (sp.get("utm_medium") || "").slice(0, 80),
      utmCampaign: (sp.get("utm_campaign") || "").slice(0, 120),
    });

    const onLeave = () => {
      if (startedRef.current && !submittedRef.current && typeof navigator !== "undefined" && navigator.sendBeacon) {
        const blob = new Blob(
          [
            JSON.stringify({
              eventType: "ENQUIRY_ABANDONED",
              path: window.location.pathname || "/contact/",
            }),
          ],
          { type: "application/json" }
        );
        navigator.sendBeacon("/api/analytics/event/", blob);
      }
    };
    window.addEventListener("pagehide", onLeave);
    return () => window.removeEventListener("pagehide", onLeave);
  }, []);

  const markStarted = () => {
    if (startedRef.current || typeof window === "undefined") return;
    startedRef.current = true;
    void fetch("/api/analytics/event/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "ENQUIRY_STARTED",
        path: window.location.pathname || "/contact/",
      }),
    }).catch(() => {});
  };

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads/", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error?.message || "Attachment upload failed.");
      } else {
        setAttachmentId(data.data.id);
        setAttachmentName(data.data.originalName);
      }
    } catch {
      setErrorMsg("Unable to upload attachment.");
    } finally {
      setUploading(false);
    }
  };

  const validateEssentialFields = (): boolean => {
    setErrorMsg("");
    if (form.fullName.trim().length < 2) {
      setStatus("error");
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus("error");
      setErrorMsg("Please enter a valid business email address.");
      return false;
    }
    if (form.projectTitle.trim().length < 2) {
      setStatus("error");
      setErrorMsg("Please enter a short project title (at least 2 characters).");
      return false;
    }
    if (form.projectDescription.trim().length < 4) {
      setStatus("error");
      setErrorMsg("Please briefly describe your project requirements.");
      return false;
    }
    if (!form.privacyConsent) {
      setStatus("error");
      setErrorMsg("Please accept the Privacy Policy before submitting.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEssentialFields()) return;

    setStatus("submitting");

    try {
      const res = await fetch("/api/enquiries/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          attachmentId,
          additionalRequirements: additionalReqs,
          ...utmParams,
          sourcePath: typeof window !== "undefined" ? window.location.pathname : "/contact/",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error?.message || "Please verify your details and try again.");
        return;
      }
      submittedRef.current = true;
      setReferenceCode(data.data.referenceCode);
      trackAnnouncementConversionIfAttributed(String(data.data.referenceCode));
      setStatus("success");
    } catch {
      setStatus("error");
      setErrorMsg("Network error while submitting enquiry.");
    }
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="liquid-glass-strong rounded-3xl p-7 sm:p-10 border border-emerald-400/30 space-y-6"
      >
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 22, delay: 0.08 }}
            className="w-14 h-14 rounded-2xl accent-gradient flex items-center justify-center text-black mx-auto shadow-[0_0_28px_rgba(137,170,204,0.45)]"
          >
            <Check className="w-7 h-7" />
          </motion.div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono-tech text-emerald-300 uppercase tracking-wider">
            Message Delivered · Engineering Desk Notified
          </div>
          <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Thank You — Your Request Is In Safe Hands
          </h3>
          <p className="text-sm text-neutral-300 max-w-lg mx-auto leading-relaxed">
            Your message has been delivered under reference{" "}
            <span className="font-mono-tech text-[#89AACC] font-semibold px-2 py-0.5 rounded-lg bg-[#89AACC]/10 border border-[#89AACC]/25">
              {referenceCode}
            </span>
            . A confirmation receipt has been dispatched to <span className="text-white font-medium">{form.email}</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          {[
            { step: "01", title: "Engineering Review", desc: "Lead architects evaluate your scope and technical requirements." },
            { step: "02", title: "Tailored Roadmap", desc: "We outline deliverables, timeline, and investment options." },
            { step: "03", title: "Direct Follow-Up", desc: `Expect a response via ${form.preferredChannel} within 4–12 business hours.` },
          ].map((item) => (
            <div key={item.step} className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
              <div className="text-[11px] font-mono-tech text-[#89AACC]">{item.step} · NEXT STEP</div>
              <div className="text-sm font-semibold text-white">{item.title}</div>
              <p className="text-xs text-neutral-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(referenceCode).catch(() => {});
              setCopiedRef(true);
              setTimeout(() => setCopiedRef(false), 1800);
            }}
            className="interactive-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-mono-tech text-[#89AACC] hover:text-white cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedRef ? "Reference Copied" : "Copy Reference"}
          </button>
          <button
            type="button"
            onClick={() => {
              const summary = [
                "KARVION TECHNOLOGIES — PROJECT ENQUIRY RECEIPT",
                `Reference: ${referenceCode}`,
                `Name: ${form.fullName}`,
                `Email: ${form.email}`,
                `Service: ${form.requiredService}`,
                `Title: ${form.projectTitle}`,
                `Budget: ${form.estimatedBudget}`,
                `Timeline: ${form.expectedTimeline}`,
                `Preferred Channel: ${form.preferredChannel}`,
                "",
                "Description:",
                form.projectDescription,
              ].join("\n");
              const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `karvion-enquiry-${referenceCode || "receipt"}.txt`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="interactive-press inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-200 hover:text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#89AACC]" />
            Download Summary
          </button>
          <Link
            href="/track-enquiry/"
            className="interactive-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs"
          >
            Track Enquiry Status
          </Link>
          <Link
            href="/support/"
            className="interactive-press inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full liquid-glass text-xs font-semibold text-white hover:bg-white/10"
          >
            Support Center
          </Link>
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setStep(1);
              setReferenceCode("");
              setForm((f) => ({ ...f, projectTitle: "", projectDescription: "" }));
            }}
            className="interactive-press px-5 py-2.5 rounded-full liquid-glass text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
          >
            Submit Another
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
      {/* 2-Step Progressive Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`px-3 py-1 rounded-full text-[11px] font-mono-tech cursor-pointer transition-colors ${
              step === 1 ? "bg-white text-black font-semibold" : "bg-white/5 text-neutral-300 border border-white/10"
            }`}
          >
            01 · Essential Scope
          </button>
          <button
            type="button"
            onClick={() => {
              if (validateEssentialFields()) setStep(2);
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-mono-tech cursor-pointer transition-colors ${
              step === 2 ? "bg-white text-black font-semibold" : "bg-white/5 text-neutral-300 border border-white/10"
            }`}
          >
            02 · Budget &amp; Brief (Optional)
          </button>
        </div>
        <span className="text-[11px] font-mono-tech text-[#89AACC]">Step {step} of 2</span>
      </div>

      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="p-3.5 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-300 text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="websiteHp"
        aria-label="Leave blank"
        tabIndex={-1}
        autoComplete="off"
        value={form.websiteHp}
        onChange={(e) => setForm({ ...form, websiteHp: e.target.value })}
        className="hidden"
        aria-hidden="true"
      />

      {step === 1 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enq-kind" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Enquiry Type *
              </label>
              <select
                id="enq-kind"
                value={form.kind}
                onChange={(e) => setForm({ ...form, kind: e.target.value })}
                className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Project">Start a Project</option>
                <option value="Quote">Request a Quote</option>
                <option value="Consultation">Book Technical Consultation</option>
                <option value="Security Assessment">Request Security Assessment</option>
                <option value="Partnership">Partnership / Agency Collaboration</option>
                <option value="Product Access">Product Early Access</option>
              </select>
            </div>

            <div>
              <label htmlFor="enq-service" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Required Service *
              </label>
              <select
                id="enq-service"
                value={form.requiredService}
                onChange={(e) => {
                  markStarted();
                  setForm({ ...form, requiredService: e.target.value });
                  setAdditionalReqs({});
                }}
                className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                {availableServices.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enq-full-name" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Full Name *
              </label>
              <input
                id="enq-full-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => {
                  markStarted();
                  setForm({ ...form, fullName: e.target.value });
                }}
                placeholder="Your full name"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
              />
            </div>
            <div>
              <label htmlFor="enq-email" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Email Address *
              </label>
              <input
                id="enq-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@company.com"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="enq-title" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
              Project Title *
            </label>
            <input
              id="enq-title"
              type="text"
              required
              minLength={2}
              data-gramm="false"
              value={form.projectTitle}
              onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
              placeholder="Short title for your requirement"
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
            />
          </div>

          <div>
            <label htmlFor="enq-description" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
              Project Description &amp; Technical Requirements *
            </label>
            <textarea
              id="enq-description"
              rows={4}
              required
              minLength={4}
              data-gramm="false"
              value={form.projectDescription}
              onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
              placeholder="Describe your objectives, features, integrations, or security scope..."
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
            />
          </div>

          {/* Dynamic Service-Specific Technical Scope Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
            {dynamicFields.map((df) => (
              <div key={df.key}>
                <label className="block text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC] mb-1.5">
                  {df.label} (Optional)
                </label>
                {df.options ? (
                  <select
                    value={additionalReqs[df.key] || ""}
                    onChange={(e) =>
                      setAdditionalReqs((prev) => ({ ...prev, [df.key]: e.target.value }))
                    }
                    className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  >
                    <option value="">Select option...</option>
                    {df.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={additionalReqs[df.key] || ""}
                    onChange={(e) =>
                      setAdditionalReqs((prev) => ({ ...prev, [df.key]: e.target.value }))
                    }
                    placeholder={df.placeholder}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
                  />
                )}
              </div>
            ))}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={form.privacyConsent}
              onChange={(e) => setForm({ ...form, privacyConsent: e.target.checked })}
              className="mt-0.5 accent-[#89AACC]"
            />
            <span>
              I consent to Karvion Technologies processing this enquiry in accordance with the{" "}
              <Link href="/privacy-policy/" className="text-[#89AACC] underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                if (validateEssentialFields()) {
                  setStep(2);
                  void fetch("/api/analytics/event/", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      eventType: "ENQUIRY_STEP_2",
                      path: typeof window !== "undefined" ? window.location.pathname || "/contact/" : "/contact/",
                    }),
                  }).catch(() => {});
                }
              }}
              className="flex-1 liquid-glass interactive-press rounded-full py-3.5 px-5 text-xs sm:text-sm font-medium text-white border border-white/15 hover:border-[#89AACC]/60 cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <span>Add Budget, Timeline &amp; Brief</span>
              <ArrowRight className="w-4 h-4 text-[#89AACC]" />
            </button>
            <motion.button
              type="submit"
              disabled={status === "submitting" || uploading}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.16 }}
              className="flex-1 accent-gradient text-black font-semibold rounded-full py-3.5 px-6 text-xs sm:text-sm hover:opacity-95 transition-opacity cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Enquiry...
                </>
              ) : (
                <>
                  Submit Enquiry Now
                  <Send className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enq-client-type" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Client Type
              </label>
              <select
                id="enq-client-type"
                value={form.clientType}
                onChange={(e) => setForm({ ...form, clientType: e.target.value })}
                className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                {["Individual", "Startup", "Small Business", "Medium Business", "Enterprise", "Agency", "Developer", "Other"].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>
            <div>
              <label htmlFor="enq-org" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Business / Organization
              </label>
              <input
                id="enq-org"
                type="text"
                value={form.organizationName}
                onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                placeholder="Company or Individual"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="enq-phone" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Phone (with Country Code)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.phoneCountryCode}
                  onChange={(e) => setForm({ ...form, phoneCountryCode: e.target.value })}
                  className="w-16 bg-white/5 border border-white/15 rounded-xl px-2.5 py-2.5 text-xs text-white text-center"
                  aria-label="Country code"
                />
                <input
                  id="enq-phone"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                  placeholder="Phone number"
                  className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-xs text-white placeholder-neutral-500 min-w-0"
                />
              </div>
            </div>
            <div>
              <label htmlFor="enq-country" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Country
              </label>
              <input
                id="enq-country"
                type="text"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                placeholder="e.g. India, USA, UK, UAE"
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="enq-budget" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Estimated Budget
              </label>
              <select
                id="enq-budget"
                value={form.estimatedBudget}
                onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })}
                className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                {budgetTiers.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="enq-timeline" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Expected Timeline
              </label>
              <select
                id="enq-timeline"
                value={form.expectedTimeline}
                onChange={(e) => setForm({ ...form, expectedTimeline: e.target.value })}
                className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Immediate (1-2 Weeks)">Immediate (1–2 Weeks)</option>
                <option value="1 – 2 Months">1 – 2 Months</option>
                <option value="3 – 6 Months">3 – 6 Months</option>
                <option value="Ongoing Retainer">Ongoing Retainer</option>
                <option value="Flexible / Exploring">Flexible / Exploring</option>
              </select>
            </div>
            <div>
              <label htmlFor="enq-channel" className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
                Preferred Communication
              </label>
              <select
                id="enq-channel"
                value={form.preferredChannel}
                onChange={(e) => setForm({ ...form, preferredChannel: e.target.value })}
                className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="Email">Email</option>
                <option value="Video Call">Video Call</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Phone Call">Phone Call</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 mb-1.5">
              Optional Scope Document / Brief (PDF, PNG, JPG, DOCX, TXT · Max 10MB)
            </label>
            <label className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-dashed border-white/20 hover:border-[#89AACC]/60 cursor-pointer text-xs text-neutral-300">
              <Paperclip className="w-4 h-4 text-[#89AACC] shrink-0" />
              <span className="truncate">
                {uploading ? "Verifying & uploading..." : attachmentName || "Attach project brief or RFP (optional)"}
              </span>
              <input type="file" onChange={handleFile} className="sr-only" />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="sm:w-44 liquid-glass interactive-press rounded-full py-3.5 px-5 text-xs sm:text-sm font-medium text-neutral-200 border border-white/15 hover:text-white cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Scope</span>
            </button>
            <motion.button
              type="submit"
              disabled={status === "submitting" || uploading}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.16 }}
              className="flex-1 accent-gradient text-black font-semibold rounded-full py-3.5 px-6 text-sm hover:opacity-95 transition-opacity cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {status === "submitting" ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting Enquiry...
                </>
              ) : (
                <>
                  Submit Business Enquiry
                  <Send className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </div>
        </>
      )}
    </form>
  );
}
