"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Download, Info, Layers, Loader2, Send } from "lucide-react";

const FEATURE_OPTIONS = [
  "Role-Based Admin Dashboard",
  "REST / JSON API & Webhooks",
  "User Authentication & MFA",
  "PostgreSQL / MongoDB Database",
  "AI Chatbot / RAG Knowledge Base",
  "Payment / Billing Readiness",
  "Automated Email Notifications",
  "Penetration Testing / Security Audit",
  "Docker & Ubuntu VPS Deployment",
];

const DEFAULT_BUDGET_TIERS = [
  "Under $1,000 / ₹80,000",
  "$1,000 – $5,000",
  "$5,000 – $15,000",
  "$15,000 – $50,000",
  "$50,000+ (Enterprise)",
  "Hourly / Monthly Retainer",
  "Need Scope Assessment First",
];

export function ProjectPlannerClient({ budgetTiers }: { budgetTiers?: string[] }) {
  const tierOptions = budgetTiers && budgetTiers.length > 0 ? budgetTiers : DEFAULT_BUDGET_TIERS;
  const [form, setForm] = useState({
    projectType: "Custom Web Platform / SaaS",
    businessCategory: "Startup / SaaS",
    targetPlatform: "Web (Desktop + Mobile Responsive)",
    techPreferences: "Next.js, TypeScript, PostgreSQL, Docker",
    budget: tierOptions[1] || "$1,000 – $5,000",
    deadline: "1 – 2 Months",
    integrations: "Transactional Email, Analytics",
    notes: "",
    fullName: "",
    email: "",
  });
  const [features, setFeatures] = useState<string[]>(["Role-Based Admin Dashboard", "REST / JSON API & Webhooks"]);
  const [submittedRef, setSubmittedRef] = useState("");
  const [err, setErr] = useState("");
  const [aiIdea, setAiIdea] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiArchNote, setAiArchNote] = useState<{
    summary: string;
    checklist: string[];
    services: Array<{ label: string; href: string }>;
  } | null>(null);

  const generateWithAi = async () => {
    if (aiIdea.trim().length < 10 || aiLoading) return;
    setAiLoading(true);
    setErr("");
    try {
      const res = await fetch("/api/ai/architect/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: aiIdea.trim() }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setErr(json?.error?.message || "AI architect unavailable.");
        return;
      }
      const d = json.data;
      setForm((prev) => ({
        ...prev,
        techPreferences: d.recommendedStack || prev.techPreferences,
        budget: d.suggestedBudget || prev.budget,
        deadline: d.suggestedTimeline || prev.deadline,
        integrations: d.integrations || prev.integrations,
        notes: `${aiIdea.trim()}\n\n[AI Architecture Plan]\n${d.summary || ""}`,
      }));
      if (Array.isArray(d.features) && d.features.length > 0) {
        const matched = FEATURE_OPTIONS.filter((opt) =>
          d.features.some((f: string) => opt.toLowerCase().includes(f.toLowerCase().split(" ")[0]))
        );
        if (matched.length > 0) setFeatures(matched);
      }
      setAiArchNote({
        summary: d.summary || "",
        checklist: Array.isArray(d.securityChecklist) ? d.securityChecklist : [],
        services: Array.isArray(d.recommendedServices) ? d.recommendedServices : [],
      });
    } finally {
      setAiLoading(false);
    }
  };

  const toggleFeature = (f: string) =>
    setFeatures((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const briefMarkdown = `# Karvion Technologies — Project Brief
- **Project Type:** ${form.projectType}
- **Business Category:** ${form.businessCategory}
- **Target Platform:** ${form.targetPlatform}
- **Preferred Stack:** ${form.techPreferences}
- **Estimated Budget:** ${form.budget}
- **Target Deadline:** ${form.deadline}
- **Integrations:** ${form.integrations}

## Selected Features
${features.map((f) => `- ${f}`).join("\n")}

## Additional Requirements
${form.notes || "None specified."}
`;

  const downloadBrief = () => {
    const blob = new Blob([briefMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karvion-project-brief.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitToKarvion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (form.fullName.trim().length < 2) {
      setErr("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErr("Please enter a valid business email address.");
      return;
    }
    const res = await fetch("/api/enquiries/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "Project",
        fullName: form.fullName,
        email: form.email,
        clientType: form.businessCategory,
        requiredService: form.projectType,
        projectTitle: `${form.projectType} (${form.targetPlatform})`,
        projectDescription: briefMarkdown,
        estimatedBudget: form.budget,
        expectedTimeline: form.deadline,
        preferredChannel: "Email",
        privacyConsent: true,
        sourcePath: "/project-planner/",
      }),
    });
    const d = await res.json();
    if (!res.ok || !d.ok) setErr(d.error?.message || "Submission failed.");
    else setSubmittedRef(d.data.referenceCode);
  };

  return (
    <div className="space-y-8">
      {/* Architecture & Scope Assistant */}
      <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-[#89AACC]/25 bg-gradient-to-br from-[#141414]/95 to-[#0a0a0a] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Solution Scope Assistant
            </div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white mt-0.5">
              Describe what you want to build to draft a technical brief &amp; recommended stack
            </h2>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <textarea
            rows={2}
            value={aiIdea}
            onChange={(e) => setAiIdea(e.target.value)}
            placeholder="Example: Multi-tenant SaaS portal with Telegram bot alerts, Stripe billing webhooks, and hardened Ubuntu VPS deployment..."
            className="flex-1 bg-black/40 border border-white/15 focus:border-[#89AACC] rounded-xl px-4 py-2.5 text-base sm:text-sm text-white placeholder-neutral-400"
          />
          <button
            type="button"
            disabled={aiLoading || aiIdea.trim().length < 10}
            onClick={() => void generateWithAi()}
            className="px-5 py-3 rounded-xl accent-gradient text-[#0a0a0a] font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 shrink-0"
          >
            {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
            Draft Scope Brief
          </button>
        </div>

        {aiArchNote ? (
          <div className="rounded-xl bg-black/45 border border-white/10 p-4 space-y-3 text-xs">
            <p className="text-neutral-200 leading-relaxed">{aiArchNote.summary}</p>
            {aiArchNote.checklist.length > 0 ? (
              <div>
                <div className="font-medium text-[#89AACC] text-[11px] uppercase tracking-wider mb-1">
                  Recommended Security &amp; Architecture Controls
                </div>
                <ul className="list-disc pl-4 space-y-1 text-neutral-300">
                  {aiArchNote.checklist.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {aiArchNote.services.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {aiArchNote.services.map((s) => (
                  <Link
                    key={s.href + s.label}
                    href={s.href}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/35 text-[11px] text-[#a8c6e5] hover:text-white"
                  >
                    {s.label} <ArrowRight className="w-3 h-3" />
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Project Type</label>
            <select value={form.projectType} onChange={(e) => setForm({ ...form, projectType: e.target.value })} className="w-full bg-[#141414] border border-white/15 rounded-xl px-3 py-2 text-base sm:text-xs text-white">
              <option>Custom Web Platform / SaaS</option>
              <option>Corporate Website</option>
              <option>Android / iOS Mobile App</option>
              <option>AI Chatbot / Agent System</option>
              <option>REST API &amp; Gateway</option>
              <option>Cybersecurity Assessment</option>
              <option>Automation / Bot System</option>
              <option>Game / Multiplayer Backend</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Business Category</label>
            <input type="text" value={form.businessCategory} onChange={(e) => setForm({ ...form, businessCategory: e.target.value })} className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-base sm:text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Target Platform</label>
            <input type="text" value={form.targetPlatform} onChange={(e) => setForm({ ...form, targetPlatform: e.target.value })} className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-base sm:text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Technology Preferences</label>
            <input type="text" value={form.techPreferences} onChange={(e) => setForm({ ...form, techPreferences: e.target.value })} className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-base sm:text-xs text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Estimated Budget Range</label>
            <select
              value={tierOptions.includes(form.budget) ? form.budget : tierOptions[1]}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full bg-[#141414] border border-white/15 rounded-xl px-3 py-2 text-base sm:text-xs text-white"
            >
              {tierOptions.map((tier) => (
                <option key={tier} value={tier}>
                  {tier}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1.5">Target Deadline</label>
            <input type="text" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-base sm:text-xs text-white" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-300 mb-2">Required Capabilities</label>
          <div className="flex flex-wrap gap-2">
            {FEATURE_OPTIONS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFeature(f)}
                className={`px-3 py-1.5 rounded-full text-xs cursor-pointer ${
                  features.includes(f) ? "bg-white text-black font-semibold" : "bg-white/5 border border-white/10 text-neutral-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-neutral-300 mb-1.5">Integrations &amp; Notes</label>
          <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Describe workflows, user roles, or security goals..." className="w-full bg-white/5 border border-white/15 rounded-xl p-3 text-base sm:text-xs text-white placeholder-neutral-400" />
        </div>
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-white">Generated Project Brief</h2>
            <button type="button" onClick={downloadBrief} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass text-xs text-[#89AACC] cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Download .MD
            </button>
          </div>
          <pre className="p-4 rounded-xl bg-black/60 border border-white/10 text-[11px] font-mono-tech text-neutral-200 whitespace-pre-wrap max-h-64 overflow-y-auto">
            {briefMarkdown}
          </pre>
        </div>

        <form onSubmit={submitToKarvion} className="liquid-glass-strong rounded-2xl p-6 border border-white/20 space-y-3">
          <h3 className="text-base font-semibold text-white">Submit Brief Directly to Karvion</h3>
          {submittedRef ? (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0" /> Brief submitted! Reference: {submittedRef}
            </div>
          ) : (
            <>
              {err ? <p className="text-xs text-red-400">{err}</p> : null}
              <input type="text" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Your Name *" className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-base sm:text-xs text-white placeholder-neutral-400" />
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Business Email *" className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-base sm:text-xs text-white placeholder-neutral-400" />
              <button type="submit" className="w-full py-2.5 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer">
                Submit Project Brief <Send className="w-3.5 h-3.5" />
              </button>
              <p className="text-[11px] text-neutral-400 flex items-start gap-1.5 pt-1 leading-relaxed">
                <Info className="w-3.5 h-3.5 text-[#89AACC] shrink-0 mt-0.5" />
                <span>Budget selections are indicative planning ranges—not a binding quotation until technical scoping is complete.</span>
              </p>
            </>
          )}
        </form>
      </div>
    </div>
    </div>
  );
}
