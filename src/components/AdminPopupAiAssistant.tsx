"use client";

import React, { useCallback, useEffect, useState } from "react";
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
    <div className="liquid-glass rounded-3xl border border-[#89AACC]/25 bg-gradient-to-br from-[#14161B]/90 to-[#0A0A0A] overflow-hidden">
      <div className="px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#4E85BF]/20 border border-[#89AACC]/40 flex items-center justify-center">
            <Bot className="w-4 h-4 text-[#89AACC]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-white">KARVION AI Campaign &amp; Design Assistant</div>
            <div className="text-[11px] font-mono-tech text-neutral-400">
              Generate complete popup layouts, headlines, CTAs, targeting rules &amp; performance diagnostics
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-mono-tech border ${
              geminiStatus?.configured
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-[#4E85BF]/15 text-[#89AACC] border-[#89AACC]/30"
            }`}
          >
            {geminiStatus?.configured
              ? `Gemini Live (${geminiStatus.source === "env" ? "Env" : "Encrypted Vault"})`
              : "Built-in Engine (Optional Gemini Key)"}
          </span>

          <button
            type="button"
            onClick={() => setShowKeyForm((v) => !v)}
            className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[11px] text-neutral-200 hover:text-white inline-flex items-center gap-1 cursor-pointer"
          >
            <KeyRound className="w-3 h-3 text-[#89AACC]" />
            {geminiStatus?.configured ? "Key Settings" : "Connect Gemini API Key"}
          </button>

          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? "Collapse AI Assistant" : "Expand AI Assistant"}
            className="p-1.5 rounded-full bg-white/5 text-neutral-300 hover:text-white cursor-pointer"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Secure Server-Side Encrypted Gemini API Key Vault */}
      {showKeyForm ? (
        <form onSubmit={handleSaveKey} className="px-6 py-4 bg-black/40 border-b border-white/10 space-y-2.5 text-xs">
          <div className="text-neutral-300">
            Store your Google Gemini API key encrypted server-side (AES-256-GCM in admin vault). It is never exposed in client code. You can also set <code className="text-[#89AACC]">GEMINI_API_KEY</code> in Vercel environment variables.
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="password"
              required
              autoComplete="off"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="Paste AIza... Gemini API Key"
              className="flex-1 min-w-[240px] bg-white/5 border border-white/15 rounded-full px-4 py-2 font-mono-tech text-white"
            />
            <button
              type="submit"
              disabled={savingKey}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#4E85BF] to-[#89AACC] text-[#0A0A0A] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              {savingKey ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              Save Encrypted Key
            </button>
            {geminiStatus?.source === "admin_vault" ? (
              <button
                type="button"
                onClick={() => void handleClearKey()}
                className="px-3.5 py-2 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 cursor-pointer"
              >
                Clear Vault Key
              </button>
            ) : null}
          </div>
        </form>
      ) : null}

      {expanded ? (
        <div className="p-6 space-y-5 text-xs">
          {/* AI Design Assistant Natural-Language Generator */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tech text-[#89AACC] uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5" />
                AI Design Assistant — Describe Your Popup Experience
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Create a futuristic blue promotional popup announcing our new AI development services.",
                  "Corporate security audit invitation popup for returning enterprise visitors.",
                  "Minimal notification toast inviting blog readers to subscribe for engineering updates.",
                ].map((sample, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setDesignPrompt(sample)}
                    className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-300 hover:text-white cursor-pointer"
                  >
                    Prompt #{i + 1}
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
                className="flex-1 bg-black/40 border border-white/15 focus:border-[#89AACC] rounded-2xl px-4 py-2.5 text-white"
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
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#4E85BF] to-[#89AACC] text-[#0A0A0A] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {busyAction === "generateDesign" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Generate &amp; Preview Popup
              </button>
            </div>
          </div>

          {lastBlueprintNote ? (
            <div className="rounded-2xl bg-white/[0.04] border border-[#89AACC]/25 p-3.5 space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech text-[#89AACC]">
                <span>Engine: {lastBlueprintNote.provider}</span>
                <span>· Recommended Media: {lastBlueprintNote.dimensions}</span>
              </div>
              <p className="text-neutral-200">{lastBlueprintNote.rationale}</p>
              {lastBlueprintNote.note ? (
                <p className="text-[11px] text-neutral-400">{lastBlueprintNote.note}</p>
              ) : null}
            </div>
          ) : null}

          {/* Quick Action Suite */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
            <select
              aria-label="AI rewrite tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as "professional" | "friendly" | "corporate")}
              className="bg-[#14161B] border border-white/15 rounded-full px-3 py-1.5 text-white"
            >
              <option value="professional">Tone: Professional</option>
              <option value="friendly">Tone: Friendly</option>
              <option value="corporate">Tone: Corporate</option>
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
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 hover:border-[#89AACC]/60 text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {busyAction === "rewriteTone" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5 text-[#89AACC]" />}
              Rewrite Current Copy
            </button>

            <button
              type="button"
              disabled={busyAction === "suggestCopy"}
              onClick={async () => {
                const data = await callAi("suggestCopy", { topic: designPrompt || draft.heading });
                if (data) setCopyResult(data);
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 hover:border-[#89AACC]/60 text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {busyAction === "suggestCopy" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#89AACC]" />}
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
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 hover:border-[#89AACC]/60 text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {busyAction === "suggestAudience" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Target className="w-3.5 h-3.5 text-[#89AACC]" />}
              Suggest Layout, Dimensions &amp; Audience
            </button>

            <button
              type="button"
              disabled={busyAction === "analyzePerformance"}
              onClick={async () => {
                const data = await callAi("analyzePerformance", { campaignId: draft.id || undefined });
                if (data) setPerfResult(data);
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 hover:border-[#89AACC]/60 text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {busyAction === "analyzePerformance" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Activity className="w-3.5 h-3.5 text-[#89AACC]" />}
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
      ) : null}
    </div>
  );
}
