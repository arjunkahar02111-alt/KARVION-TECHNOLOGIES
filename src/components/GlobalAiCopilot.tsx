"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Briefcase,
  Check,
  Download,
  Expand,
  Headphones,
  Loader2,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";

interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  text: string;
  links?: Array<{ label: string; href: string }>;
  suggestedAction?: "none" | "open_project_brief" | "offer_lead_capture" | "offer_human_handoff";
  feedback?: number;
}

interface PublicConciergeConfig {
  enabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  assistantName: string;
  welcomeMessage: string;
  introText: string;
  suggestedPrompts: string[];
  launcherPosition: "bottom-right" | "bottom-left";
  launcherSize: "compact" | "standard" | "large";
  windowWidthPx: number;
  windowHeightPx: number;
  showUnreadDot: boolean;
  storeConversations: boolean;
  retentionDays: number;
  modelLabel: string;
}

const DEFAULT_PUBLIC_CONFIG: PublicConciergeConfig = {
  enabled: true,
  maintenanceMode: false,
  maintenanceMessage:
    "KARVION AI Concierge is temporarily undergoing maintenance. Please use /contact/ or /project-planner/.",
  assistantName: "KARVION AI",
  welcomeMessage:
    "Hello! Welcome to KARVION TECHNOLOGIES.\n\nI'm KARVION AI, your virtual assistant. I can help you explore our technology services, discover our products, understand our solutions, or discuss your next project.\n\nHow can I help you today?",
  introText: "Verified AI Representative · Grounded in Karvion Knowledge",
  suggestedPrompts: [
    "Explore Our Services",
    "Discover Our Products",
    "Discuss a Project",
    "Cybersecurity Solutions",
    "AI & Software Development",
    "Contact Our Team",
  ],
  launcherPosition: "bottom-right",
  launcherSize: "standard",
  windowWidthPx: 420,
  windowHeightPx: 580,
  showUnreadDot: true,
  storeConversations: true,
  retentionDays: 14,
  modelLabel: "gemini-2.5-flash",
};

const CONV_STORAGE_KEY = "karvion_ai_conversation_id";

export function GlobalAiCopilot() {
  const pathname = usePathname() || "/";
  const prefersReduced = useReducedMotion();

  const [cfg, setCfg] = useState<PublicConciergeConfig>(DEFAULT_PUBLIC_CONFIG);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);

  // Inline Interactive Project Brief & Human Handoff Lead Drawer
  const [drawerMode, setDrawerMode] = useState<"none" | "project_brief" | "human_handoff">("none");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadResult, setLeadResult] = useState<{ ref: string; msg: string } | null>(null);
  const [leadErr, setLeadErr] = useState("");
  const [leadForm, setLeadForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    preferredChannel: "Email" as "Email" | "Phone" | "Telegram" | "WhatsApp",
    projectName: "",
    projectType: "Custom Software / AI",
    targetPlatform: "Web & Cloud API",
    techPreferences: "Next.js, TypeScript, PostgreSQL, Docker",
    estimatedBudget: "To be discussed",
    expectedTimeline: "Flexible",
    projectDescription: "",
    privacyConsent: false,
  });

  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Load admin-configured Concierge settings asynchronously after initial paint
  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    fetch("/api/ai/config/", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.ok || !json.data) return;
        setCfg(json.data as PublicConciergeConfig);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Restore session conversation when assistant opens cleanly
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    setTimeout(() => inputRef.current?.focus(), 60);
    const savedId = sessionStorage.getItem(CONV_STORAGE_KEY) || localStorage.getItem(CONV_STORAGE_KEY) || "";
    if (savedId && messages.length === 0 && cfg.storeConversations) {
      setConversationId(savedId);
      fetch(`/api/ai/chat/?conversationId=${encodeURIComponent(savedId)}`)
        .then((r) => r.json())
        .then((json) => {
          if (json?.ok && Array.isArray(json.data?.messages) && json.data.messages.length > 0) {
            setMessages(
              json.data.messages.map(
                (m: {
                  id: string;
                  role: "user" | "assistant";
                  content: string;
                  links?: Array<{ label: string; href: string }>;
                  feedback?: number;
                }) => ({
                  id: m.id,
                  role: m.role,
                  text: m.content,
                  links: m.links,
                  feedback: m.feedback,
                })
              )
            );
          }
        })
        .catch(() => {});
    }
  }, [open, cfg.storeConversations, messages.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, drawerMode]);

  const contextPrompts = useMemo(() => {
    if (followUps.length > 0) return followUps;
    if (pathname.includes("/penetration-testing") || pathname.includes("/cybersecurity")) {
      return ["Explain Penetration Testing Scope", "Authorized Security Process", "Discuss a Project", "Contact Our Team"];
    }
    if (pathname.includes("/vps-cloud")) {
      return ["Ubuntu VPS Hardening Details", "Backups & Disaster Recovery", "Discuss a Project", "Contact Our Team"];
    }
    return cfg.suggestedPrompts;
  }, [followUps, pathname, cfg.suggestedPrompts]);

  const sendQuestion = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q || loading) return;

      if (q === "Discuss a Project") {
        setDrawerMode("project_brief");
      }

      const historyPayload = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      setMessages((prev) => [...prev, { role: "user", text: q }]);
      setInput("");
      setLoading(true);

      try {
        const res = await fetch("/api/ai/chat/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: q,
            pagePath: pathname,
            conversationId: conversationId || undefined,
            history: historyPayload,
          }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          setMessages((prev) => [
            ...prev,
            {
              role: "assistant",
              text:
                json?.error?.message ||
                "KARVION AI Concierge is temporarily busy. You can prepare a brief or reach our team directly.",
              links: [
                { label: "Project Planner", href: "/project-planner/" },
                { label: "Contact Team", href: "/contact/" },
              ],
            },
          ]);
          return;
        }

        const d = json.data;
        if (d.conversationId) {
          setConversationId(d.conversationId);
          try {
            sessionStorage.setItem(CONV_STORAGE_KEY, d.conversationId);
            if (cfg.storeConversations) localStorage.setItem(CONV_STORAGE_KEY, d.conversationId);
          } catch {
            // ignore storage errors
          }
        }

        if (d.projectDraftPatch && typeof d.projectDraftPatch === "object") {
          setLeadForm((prev) => ({
            ...prev,
            projectName: String(d.projectDraftPatch.projectName || prev.projectName),
            projectType: String(d.projectDraftPatch.projectType || prev.projectType),
            targetPlatform: String(d.projectDraftPatch.targetPlatform || prev.targetPlatform),
            techPreferences: String(d.projectDraftPatch.techPreferences || prev.techPreferences),
            projectDescription: String(d.projectDraftPatch.description || prev.projectDescription),
          }));
        }

        setMessages((prev) => [
          ...prev,
          {
            id: d.messageId || undefined,
            role: "assistant",
            text: d.answer,
            links: d.links,
            suggestedAction: d.suggestedAction,
          },
        ]);

        if (Array.isArray(d.followUps) && d.followUps.length > 0) {
          setFollowUps(d.followUps);
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: "Network connection interrupted. Please try again or visit /contact/.",
            links: [{ label: "Contact Page", href: "/contact/" }],
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, messages, pathname, conversationId, cfg.storeConversations]
  );

  const handleClearChat = async () => {
    if (conversationId) {
      await fetch(`/api/ai/chat/?conversationId=${encodeURIComponent(conversationId)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
    try {
      sessionStorage.removeItem(CONV_STORAGE_KEY);
      localStorage.removeItem(CONV_STORAGE_KEY);
    } catch {
      // ignore
    }
    setConversationId("");
    setMessages([]);
    setFollowUps([]);
    setDrawerMode("none");
    setLeadResult(null);
  };

  const handleFeedback = async (msgId: string | undefined, value: 1 | -1) => {
    if (!msgId) return;
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, feedback: value } : m)));
    await fetch("/api/ai/feedback/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: msgId, feedback: value }),
    }).catch(() => {});
  };

  const downloadBriefMarkdown = () => {
    const md = `# KARVION TECHNOLOGIES — AI Concierge Project Brief
- **Project Name:** ${leadForm.projectName || "Untitled Project"}
- **Project Type:** ${leadForm.projectType}
- **Target Platform:** ${leadForm.targetPlatform}
- **Tech Stack:** ${leadForm.techPreferences}
- **Estimated Budget:** ${leadForm.estimatedBudget}
- **Expected Timeline:** ${leadForm.expectedTimeline}

## Requirements
${leadForm.projectDescription || "Generated during AI Concierge consultation."}

*Note: Indicative project brief only. Not a binding quotation or agreement.*`;
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "karvion-ai-project-brief.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const submitLeadOrHandoff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (leadSubmitting) return;
    setLeadSubmitting(true);
    setLeadErr("");
    try {
      const convSummary = messages
        .slice(-6)
        .map((m) => `${m.role === "user" ? "Visitor" : "AI"}: ${m.text.slice(0, 220)}`)
        .join("\n");

      const res = await fetch("/api/ai/lead/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: drawerMode === "human_handoff" ? "human_handoff" : "project_brief",
          conversationId,
          fullName: leadForm.fullName,
          email: leadForm.email,
          phoneNumber: leadForm.phoneNumber,
          preferredChannel: leadForm.preferredChannel,
          projectName: leadForm.projectName || (drawerMode === "human_handoff" ? "Human Engineering Assistance" : "Custom Software Inquiry"),
          projectType: leadForm.projectType,
          targetPlatform: leadForm.targetPlatform,
          techPreferences: leadForm.techPreferences,
          projectDescription:
            leadForm.projectDescription || convSummary || "Inquiry initiated via KARVION AI Concierge.",
          estimatedBudget: leadForm.estimatedBudget,
          expectedTimeline: leadForm.expectedTimeline,
          conversationSummary: convSummary,
          sourcePath: pathname,
          privacyConsent: leadForm.privacyConsent,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setLeadErr(json?.error?.message || "Failed to submit request.");
        return;
      }
      setLeadResult({ ref: json.data.referenceCode, msg: json.data.message });
    } catch {
      setLeadErr("Network error while submitting inquiry.");
    } finally {
      setLeadSubmitting(false);
    }
  };

  if (!cfg.enabled) return null;

  const isLeft = cfg.launcherPosition === "bottom-left";
  const launcherSizing =
    cfg.launcherSize === "compact"
      ? "px-3.5 py-2 text-[11px]"
      : cfg.launcherSize === "large"
        ? "px-5 py-3 text-sm"
        : "px-4 py-2.5 text-xs";

  return (
    <>
      {/* Floating KARVION AI Launcher */}
      <AnimatePresence>
        {!open ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            whileHover={prefersReduced ? undefined : { scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpen(true)}
            aria-label={`Open ${cfg.assistantName} Concierge`}
            className={`fixed bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:bottom-16 ${
              isLeft ? "left-4" : "right-4"
            } z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] font-semibold ${launcherSizing} shadow-[0_14px_40px_rgba(8,124,255,0.45)] cursor-pointer`}
          >
            <span className="relative flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
              {cfg.showUnreadDot && !prefersReduced ? (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white animate-ping opacity-75" />
              ) : null}
            </span>
            <span>{cfg.assistantName}</span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Enterprise Glassmorphism Conversation Interface */}
      <AnimatePresence>
        {open ? (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label={`${cfg.assistantName} Concierge`}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={
              expanded
                ? undefined
                : {
                    maxWidth: "calc(100vw - 1.5rem)",
                    width: `${cfg.windowWidthPx}px`,
                    height: `min(82vh, ${cfg.windowHeightPx}px)`,
                  }
            }
            className={`${
              expanded
                ? "fixed inset-3 sm:inset-6 z-[78]"
                : `fixed bottom-3 ${isLeft ? "left-3 sm:left-4" : "right-3 sm:right-4"} z-[68]`
            } pb-[env(safe-area-inset-bottom)] rounded-3xl border border-[#00C8FF]/30 bg-[#080D16]/95 backdrop-blur-2xl shadow-[0_28px_90px_rgba(0,0,0,0.85)] overflow-hidden flex flex-col`}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b border-white/10 bg-[#0B1424]/95 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-2xl bg-gradient-to-br from-[#087CFF]/30 to-[#00C8FF]/20 border border-[#00C8FF]/45 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-[#00C8FF]" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                    <span>{cfg.assistantName}</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#087CFF]/20 text-[9px] font-mono-tech text-[#00C8FF]">
                      AI
                    </span>
                  </div>
                  <div className="text-[10px] font-mono-tech text-[#C8D1DC] truncate">
                    {cfg.maintenanceMode ? "Maintenance Mode" : cfg.introText}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleClearChat()}
                  title="New conversation / Clear history"
                  aria-label="New conversation"
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  title={expanded ? "Restore floating size" : "Expand fullscreen"}
                  aria-label={expanded ? "Restore window" : "Expand fullscreen"}
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white cursor-pointer hidden sm:inline-flex"
                >
                  {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Expand className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Concierge"
                  className="p-1.5 rounded-full bg-white/5 hover:bg-white/15 text-neutral-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {/* Welcome Card */}
              {messages.length === 0 ? (
                <div className="rounded-2xl bg-[#0B1424]/80 border border-white/10 p-4 space-y-3 text-xs text-neutral-200">
                  <p className="whitespace-pre-line leading-relaxed">{cfg.welcomeMessage}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {contextPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendQuestion(prompt)}
                        className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 hover:border-[#00C8FF] text-[11px] text-white cursor-pointer transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Message Feed */}
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-white text-[#080D16] font-medium"
                        : "bg-[#0B1424] border border-white/10 text-neutral-200 space-y-2"
                    }`}
                  >
                    <p className="whitespace-pre-line">{m.text}</p>

                    {m.links && m.links.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                        {m.links.map((l) => (
                          <Link
                            key={l.href + l.label}
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#087CFF]/20 border border-[#00C8FF]/35 text-[10px] text-[#00C8FF] hover:text-white"
                          >
                            {l.label} <ArrowRight className="w-2.5 h-2.5" />
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {m.role === "assistant" &&
                    (m.suggestedAction === "open_project_brief" || m.suggestedAction === "offer_lead_capture") ? (
                      <button
                        type="button"
                        onClick={() => setDrawerMode("project_brief")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#087CFF]/25 border border-[#00C8FF]/50 text-[11px] text-white cursor-pointer"
                      >
                        <Briefcase className="w-3 h-3 text-[#00C8FF]" />
                        Open Project Brief &amp; Quote Request
                      </button>
                    ) : null}

                    {m.role === "assistant" && m.suggestedAction === "offer_human_handoff" ? (
                      <button
                        type="button"
                        onClick={() => setDrawerMode("human_handoff")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[11px] text-white cursor-pointer"
                      >
                        <Headphones className="w-3 h-3 text-[#00C8FF]" />
                        Request Human Engineering Handoff
                      </button>
                    ) : null}

                    {m.role === "assistant" && m.id ? (
                      <div className="flex items-center gap-2 pt-1 text-neutral-500">
                        <button
                          type="button"
                          onClick={() => void handleFeedback(m.id, 1)}
                          aria-label="Helpful response"
                          className={`hover:text-emerald-300 cursor-pointer ${m.feedback === 1 ? "text-emerald-300" : ""}`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleFeedback(m.id, -1)}
                          aria-label="Unhelpful response"
                          className={`hover:text-red-400 cursor-pointer ${m.feedback === -1 ? "text-red-400" : ""}`}
                        >
                          <ThumbsDown className="w-3 h-3" />
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}

              {loading ? (
                <div className="flex items-center gap-2 text-[11px] font-mono-tech text-[#00C8FF]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Searching verified Karvion knowledge...
                </div>
              ) : null}

              {/* Guided Project Requirement & Human Handoff Collector */}
              {drawerMode !== "none" ? (
                <div className="rounded-2xl bg-[#0B1424] border border-[#00C8FF]/40 p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      {drawerMode === "human_handoff" ? (
                        <>
                          <Headphones className="w-3.5 h-3.5 text-[#00C8FF]" />
                          Human Handoff &amp; Summary
                        </>
                      ) : (
                        <>
                          <Briefcase className="w-3.5 h-3.5 text-[#00C8FF]" />
                          Guided Project Brief Builder
                        </>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDrawerMode("none")}
                      className="text-neutral-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {leadResult ? (
                    <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 space-y-1.5">
                      <div className="font-semibold flex items-center gap-1.5">
                        <Check className="w-4 h-4" /> Confirmed Reference: {leadResult.ref}
                      </div>
                      <p>{leadResult.msg}</p>
                    </div>
                  ) : (
                    <form onSubmit={submitLeadOrHandoff} className="space-y-2.5">
                      <input
                        required
                        placeholder="Project / Inquiry Title *"
                        value={leadForm.projectName}
                        onChange={(e) => setLeadForm({ ...leadForm, projectName: e.target.value })}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                      {drawerMode === "project_brief" ? (
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            placeholder="Platform (Web / Android / API)"
                            value={leadForm.targetPlatform}
                            onChange={(e) => setLeadForm({ ...leadForm, targetPlatform: e.target.value })}
                            className="bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white"
                          />
                          <input
                            placeholder="Budget (optional)"
                            value={leadForm.estimatedBudget}
                            onChange={(e) => setLeadForm({ ...leadForm, estimatedBudget: e.target.value })}
                            className="bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white"
                          />
                        </div>
                      ) : null}
                      <textarea
                        required
                        rows={2}
                        placeholder="Key requirements or what you need help with... *"
                        value={leadForm.projectDescription}
                        onChange={(e) => setLeadForm({ ...leadForm, projectDescription: e.target.value })}
                        className="w-full bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          required
                          placeholder="Your Name *"
                          value={leadForm.fullName}
                          onChange={(e) => setLeadForm({ ...leadForm, fullName: e.target.value })}
                          className="bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white"
                        />
                        <input
                          required
                          type="email"
                          placeholder="Email Address *"
                          value={leadForm.email}
                          onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                          className="bg-black/40 border border-white/15 rounded-xl px-3 py-2 text-white"
                        />
                      </div>
                      <label className="flex items-start gap-2 text-[11px] text-neutral-300 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          checked={leadForm.privacyConsent}
                          onChange={(e) => setLeadForm({ ...leadForm, privacyConsent: e.target.checked })}
                          className="accent-[#00C8FF] mt-0.5"
                        />
                        <span>
                          I consent to submitting this brief per{" "}
                          <Link href="/privacy-policy/" className="text-[#00C8FF] underline">
                            Privacy Policy
                          </Link>{" "}
                          (indicative review only; not a binding quote).
                        </span>
                      </label>
                      {leadErr ? <div className="text-red-400 text-[11px]">{leadErr}</div> : null}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="submit"
                          disabled={leadSubmitting}
                          className="px-4 py-2 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {leadSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          Submit to Karvion
                        </button>
                        <button
                          type="button"
                          onClick={downloadBriefMarkdown}
                          className="px-3 py-2 rounded-full bg-white/5 border border-white/15 text-neutral-200 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> .MD
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : null}

              <div ref={endRef} />
            </div>

            {/* Footer Controls */}
            <div className="border-t border-white/10 bg-[#0B1424]/85 shrink-0">
              <div className="px-3.5 py-2 flex items-center justify-between gap-2 overflow-x-auto border-b border-white/5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawerMode(drawerMode === "project_brief" ? "none" : "project_brief")}
                    className="px-2.5 py-1 rounded-full bg-[#087CFF]/15 border border-[#00C8FF]/35 text-[10px] text-[#00C8FF] whitespace-nowrap cursor-pointer"
                  >
                    + Project Brief
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerMode(drawerMode === "human_handoff" ? "none" : "human_handoff")}
                    className="px-2.5 py-1 rounded-full bg-white/5 border border-white/15 text-[10px] text-neutral-200 whitespace-nowrap cursor-pointer"
                  >
                    Talk to Human
                  </button>
                  {messages.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => void handleClearChat()}
                      className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-400 hover:text-red-300 whitespace-nowrap inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" /> Clear
                    </button>
                  ) : null}
                </div>
                <span className="text-[10px] font-mono-tech text-neutral-500 whitespace-nowrap">
                  {cfg.storeConversations ? `${cfg.retentionDays}d retention` : "Stateless"}
                </span>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuestion(input);
                }}
                className="p-3 flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={`Message ${cfg.assistantName}...`}
                  className="flex-1 bg-white/5 border border-white/15 focus:border-[#00C8FF] rounded-full px-4 py-2 text-xs text-white placeholder-neutral-500"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="w-9 h-9 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] flex items-center justify-center cursor-pointer disabled:opacity-45 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
