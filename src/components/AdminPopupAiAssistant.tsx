"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  Bot,
  Check,
  ChevronDown,
  ChevronUp,
  KeyRound,
  Layers,
  Loader2,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import type { PopupCampaign, PopupLayoutTemplate } from "@/lib/types";

interface GeminiStatus {
  configured: boolean;
  source: "env" | "admin_vault" | "none";
  model: string;
}

export function AdminPopupAiAssistant({
  draft,
  onApplyPatch,
  onStatusMessage,
}: {
  draft: PopupCampaign;
  onApplyPatch: (patch: Partial<PopupCampaign>, openBuilder?: boolean) => void;
  onStatusMessage: (msg: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [geminiStatus, setGeminiStatus] = useState<GeminiStatus | null>(null);
  const [showKeyForm, setShowKeyForm] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savingKey, setSavingKey] = useState(false);

  const [designPrompt, setDesignPrompt] = useState(
    "Create a futuristic blue promotional popup announcing our new AI development services."
  );
  const [tone, setTone] = useState<"professional" | "friendly" | "corporate">("professional");
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const [lastBlueprintNote, setLastBlueprintNote] = useState<{
    provider: string;
    dimensions: string;
    rationale: string;
    note?: string;
  } | null>(null);

  const [copyResult, setCopyResult] = useState<{
    headlines: string[];
    ctas: Array<{ label: string; url: string }>;
    subtitle: string;
    description: string;
  } | null>(null);

  const [audienceResult, setAudienceResult] = useState<{
    layout: PopupLayoutTemplate;
    recommendedDimensions: string;
    visitorType: PopupCampaign["targeting"]["visitorType"];
    triggerType: PopupCampaign["targeting"]["triggerType"];
    delaySeconds: number;
    scrollPercent: number;
    frequencyMode: PopupCampaign["targeting"]["frequencyMode"];
    rationale: string;
  } | null>(null);

  const [perfResult, setPerfResult] = useState<{
    summary: string;
    recommendations: string[];
  } | null>(null);

  const loadStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/popup-ai/", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) setGeminiStatus(json.data);
    } catch {
      // non-fatal
    }
  }, []);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const callAi = async (action: string, payload: Record<string, unknown> = {}) => {
    setBusyAction(action);
    try {
      const res = await fetch("/api/admin/popup-ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, draft, tone, ...payload }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        onStatusMessage(json?.error?.message || "AI assistant request failed.");
        return null;
      }
      return json.data;
    } catch {
      onStatusMessage("Network error calling AI assistant.");
      return null;
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingKey(true);
    try {
      const res = await fetch("/api/admin/popup-ai/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "saveKey", apiKey: apiKeyInput.trim() }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        onStatusMessage(json?.error?.message || "Failed to store Gemini API key.");
        return;
      }
      setGeminiStatus(json.data);
      setApiKeyInput("");
      setShowKeyForm(false);
      onStatusMessage("Gemini API key encrypted and stored securely on the server.");
    } finally {
      setSavingKey(false);
    }
  };

  const handleClearKey = async () => {
    const res = await fetch("/api/admin/popup-ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clearKey" }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.ok) {
      setGeminiStatus(json.data);
      onStatusMessage("Vault Gemini API key removed.");
    }
  };

  return (
    <div className="relative rounded-3xl border border-sky-400/20 bg-[#0b101b]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_46px_rgba(2,6,18,0.45)] overflow-hidden">
      <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-8 w-80 h-40 rounded-full bg-indigo-500/[0.07] blur-3xl"
      />
      <div className="relative px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-sky-400/15 border border-sky-400/35 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.16)]">
            <Bot className="w-4 h-4 text-sky-300" />
          </div>
          <div>
            <div className="font-tech text-sm sm:text-[15px] font-bold tracking-tight text-white">
              KARVION AI Campaign &amp; Design Assistant
            </div>
            <div className="text-[11px] font-mono-tech text-slate-400">
              Generate complete popup layouts, headlines, CTAs, targeting rules &amp; performance diagnostics
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-tech border ${
              geminiStatus?.configured
                ? "bg-emerald-500/12 text-emerald-300 border-emerald-400/30"
                : "bg-sky-400/12 text-sky-200 border-sky-400/30"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${geminiStatus?.configured ? "bg-emerald-400 animate-pulse" : "bg-sky-400"}`}
              aria-hidden="true"
            />
            {geminiStatus?.configured
              ? `Gemini Live (${geminiStatus.source === "env" ? "Env" : "Encrypted Vault"})`
              : "Built-in Engine (Optional Gemini Key)"}
          </span>

          <button
            type="button"
            onClick={() => setShowKeyForm((v) => !v)}
            className="interactive-press px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-[11px] text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <KeyRound className="w-3 h-3 text-sky-300" />
            {geminiStatus?.configured ? "Key Settings" : "Connect Gemini API Key"}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? "Collapse AI Assistant" : "Expand AI Assistant"}
            className="p-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-300 hover:text-white hover:border-white/20 cursor-pointer transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Secure Server-Side Encrypted Gemini API Key Vault */}
      <AnimatePresence initial={false}>
        {showKeyForm ? (
          <motion.form
            key="ai-key-vault"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onSubmit={handleSaveKey}
            className="overflow-hidden border-b border-white/[0.08] bg-[#060911]/80"
          >
            <div className="px-6 py-4 space-y-2.5 text-xs">
              <div className="text-slate-300">
                Store your Google Gemini API key encrypted server-side (AES-256-GCM in admin vault). It is never exposed in client code. You can also set <code className="text-sky-300">GEMINI_API_KEY</code> in Vercel environment variables.
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  required
                  autoComplete="off"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Paste AIza... Gemini API Key"
                  className="input-surface flex-1 min-w-[240px] rounded-full px-4 py-2 font-mono-tech text-white focus:outline-none focus:border-sky-400/55"
                />
                <button
                  type="submit"
                  disabled={savingKey}
                  className="interactive-press px-4 py-2 rounded-full accent-gradient text-slate-950 font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {savingKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  Save Encrypted Key
                </button>
                {geminiStatus?.source === "admin_vault" ? (
                  <button
                    type="button"
                    onClick={() => void handleClearKey()}
                    className="px-3.5 py-2 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 cursor-pointer hover:bg-rose-500/25 transition-colors"
                  >
                    Clear Vault Key
                  </button>
                ) : null}
              </div>
            </div>
          </motion.form>
        ) : null}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            key="ai-assistant-body"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="p-6 space-y-5 text-xs">
              {/* AI Design Assistant Natural-Language Generator */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-tech font-semibold text-sky-300 uppercase tracking-[0.14em] text-[11px] flex items-center gap-1.5">
                    <Wand2 className="w-3.5 h-3.5" />
                    AI Design Assistant — Describe Your Popup Experience
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      {
                        label: "AI Launch",
                        prompt: "Create a futuristic blue promotional popup announcing our new AI development services.",
                      },
                      {
                        label: "Security Audit",
                        prompt: "Corporate security audit invitation popup for returning enterprise visitors.",
                      },
                      {
                        label: "Newsletter Toast",
                        prompt: "Minimal notification toast inviting blog readers to subscribe for engineering updates.",
                      },
                    ].map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => setDesignPrompt(sample.prompt)}
                        className="interactive-press px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.1] hover:border-sky-400/40 text-[10.5px] font-mono-tech text-slate-300 hover:text-white cursor-pointer transition-colors"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <textarea
                    rows={2}
                    value={designPrompt}
                    onChange={(e) => setDesignPrompt(e.target.value)}
                    placeholder="Describe colors, layout, topic, audience, or CTA goal..."
                    className="input-surface flex-1 rounded-2xl px-4 py-2.5 text-white focus:outline-none focus:border-sky-400/55 resize-none"
                  />
                  <button
                    type="button"
                    disabled={busyAction === "generateDesign" || !designPrompt.trim()}
                    onClick={async () => {
                      const data = await callAi("generateDesign", { prompt: designPrompt });
                      if (data?.campaignPatch) {
                        onApplyPatch(data.campaignPatch, true);
                        setLastBlueprintNote({
                          provider: data.providerUsed,
                          dimensions: data.recommendedDimensions,
                          rationale: data.rationale,
                          note: data.note,
                        });
                        onStatusMessage("AI Design Blueprint applied directly to Live Preview!");
                      }
                    }}
                    className="group/gen relative overflow-hidden interactive-press px-5 py-3 rounded-2xl accent-gradient text-slate-950 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0 shadow-[0_8px_24px_rgba(56,189,248,0.28)]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover/gen:translate-x-full"
                    />
                    {busyAction === "generateDesign" ? (
                      <Loader2 className="relative w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="relative w-4 h-4" />
                    )}
                    <span className="relative">Generate &amp; Preview Popup</span>
                  </button>
                </div>
              </div>

              {lastBlueprintNote ? (
                <div className="rounded-2xl bg-sky-400/[0.06] border border-sky-400/25 p-3.5 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-sky-300">
                    <span>Engine: {lastBlueprintNote.provider}</span>
                    <span>· Recommended Media: {lastBlueprintNote.dimensions}</span>
                  </div>
                  <p className="text-slate-200">{lastBlueprintNote.rationale}</p>
                  {lastBlueprintNote.note ? (
                    <p className="text-[11px] text-slate-400">{lastBlueprintNote.note}</p>
                  ) : null}
                </div>
              ) : null}

              {/* Quick Action Suite */}
              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
                <select
                  aria-label="AI rewrite tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as "professional" | "friendly" | "corporate")}
                  className="input-surface rounded-full px-3.5 py-1.5 text-white focus:outline-none focus:border-sky-400/55"
                >
                  <option value="professional" className="bg-[#0b101b]">Tone: Professional</option>
                  <option value="friendly" className="bg-[#0b101b]">Tone: Friendly</option>
                  <option value="corporate" className="bg-[#0b101b]">Tone: Corporate</option>
                </select>

                <button
                  type="button"
                  disabled={busyAction === "rewriteTone"}
                  onClick={async () => {
                    const data = await callAi("rewriteTone");
                    if (data?.heading) {
                      onApplyPatch(
                        {
                          heading: data.heading,
                          subtitle: data.subtitle,
                          description: data.description,
                          primaryCtaLabel: data.primaryCtaLabel,
                        },
                        true
                      );
                      onStatusMessage(`Rewrote popup copy in ${tone} tone.`);
                    }
                  }}
                  className="interactive-press px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.12] hover:border-sky-400/50 hover:bg-white/[0.08] text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {busyAction === "rewriteTone" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5 text-sky-300" />}
                  Rewrite Current Copy
                </button>

                <button
                  type="button"
                  disabled={busyAction === "suggestCopy"}
                  onClick={async () => {
                    const data = await callAi("suggestCopy", { topic: designPrompt || draft.heading });
                    if (data) setCopyResult(data);
                  }}
                  className="interactive-press px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.12] hover:border-sky-400/50 hover:bg-white/[0.08] text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {busyAction === "suggestCopy" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-sky-300" />}
                  Suggest Headlines &amp; CTAs
                </button>

                <button
                  type="button"
                  disabled={busyAction === "suggestAudience"}
                  onClick={async () => {
                    const data = await callAi("suggestAudience", {
                      pageContext: draft.targeting.pagePatterns.join(", "),
                    });
                    if (data) setAudienceResult(data);
                  }}
                  className="interactive-press px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.12] hover:border-sky-400/50 hover:bg-white/[0.08] text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {busyAction === "suggestAudience" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Target className="w-3.5 h-3.5 text-sky-300" />}
                  Suggest Layout, Dimensions &amp; Audience
                </button>

                <button
                  type="button"
                  disabled={busyAction === "analyzePerformance"}
                  onClick={async () => {
                    const data = await callAi("analyzePerformance", { campaignId: draft.id || undefined });
                    if (data) setPerfResult(data);
                  }}
                  className="interactive-press px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.12] hover:border-sky-400/50 hover:bg-white/[0.08] text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  {busyAction === "analyzePerformance" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5 text-sky-300" />}
                  Analyze Performance
                </button>
              </div>

          {/* Interactive Suggestion Cards */}
          {copyResult ? (
            <div className="rounded-2xl bg-black/40 border border-white/10 p-4 space-y-3">
              <div className="font-mono-tech text-[#89AACC] text-[11px] uppercase">
                Click any Headline or CTA below to apply to your popup
              </div>
              <div className="flex flex-wrap gap-2">
                {copyResult.headlines.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onApplyPatch({ heading: h }, true)}
                    className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#89AACC] text-left text-white cursor-pointer"
                  >
                    &ldquo;{h}&rdquo;
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {copyResult.ctas.map((c) => (
                  <button
                    key={c.label + c.url}
                    type="button"
                    onClick={() => onApplyPatch({ primaryCtaLabel: c.label, primaryCtaUrl: c.url }, true)}
                    className="px-3 py-1 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/40 text-[#89AACC] hover:text-white cursor-pointer"
                  >
                    {c.label} &rarr; {c.url}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    onApplyPatch({ subtitle: copyResult.subtitle, description: copyResult.description }, true)
                  }
                  className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 cursor-pointer"
                >
                  Apply Recommended Subtitle &amp; Description
                </button>
              </div>
            </div>
          ) : null}

          {audienceResult ? (
            <div className="rounded-2xl bg-black/40 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 max-w-2xl">
                <div className="font-mono-tech text-[#89AACC] text-[11px] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  Layout: {audienceResult.layout} · Image: {audienceResult.recommendedDimensions} · Audience: {audienceResult.visitorType} · Trigger: {audienceResult.triggerType}
                </div>
                <p className="text-neutral-300">{audienceResult.rationale}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onApplyPatch(
                    {
                      layout: audienceResult.layout,
                      targeting: {
                        ...draft.targeting,
                        visitorType: audienceResult.visitorType,
                        triggerType: audienceResult.triggerType,
                        delaySeconds: audienceResult.delaySeconds,
                        scrollPercent: audienceResult.scrollPercent,
                        frequencyMode: audienceResult.frequencyMode,
                      },
                    },
                    true
                  )
                }
                className="px-4 py-2 rounded-full bg-[#4E85BF] text-white font-semibold cursor-pointer"
              >
                Apply Layout &amp; Targeting
              </button>
            </div>
          ) : null}

          {perfResult ? (
            <div className="rounded-2xl bg-black/40 border border-white/10 p-4 space-y-2">
              <div className="font-medium text-white">{perfResult.summary}</div>
              <ul className="list-disc pl-5 space-y-1 text-neutral-300">
                {perfResult.recommendations.map((rec, idx) => (
                  <li key={idx}>{rec}</li>
                ))}
              </ul>
            </div>
          ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
