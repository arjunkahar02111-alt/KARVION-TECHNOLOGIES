"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Copy,
  Cpu,
  Download,
  Expand,
  Headphones,
  Loader2,
  Minimize2,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  UserCheck,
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
    "Welcome to **KARVION TECHNOLOGIES**.\n\nI'm your virtual solutions specialist — ask about our custom software engineering, AI systems, APIs, managed cloud infrastructure, or authorized cybersecurity audits, or let's scope your project together.",
  introText: "Online · Virtual Engineering Specialist",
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
  modelLabel: "Karvion AI Engine",
};

const CONV_STORAGE_KEY = "karvion_ai_conversation_id";

function renderInlineMarkdown(line: string): React.ReactNode[] {
  const tokens = line.split(/(\*\*[^*]+\*\*|admin@karviontechnologies\.in)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part === "admin@karviontechnologies.in") {
      return (
        <a
          key={idx}
          href="mailto:admin@karviontechnologies.in"
          className="text-[#89AACC] hover:underline font-medium"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedConciergeText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);
  return (
    <div className="space-y-2.5 text-[12.5px] leading-[1.6] text-[#D7E0EB]">
      {blocks.map((block, bIdx) => {
        const lines = block
          .split("\n")
          .map((l) => l.trim())
          .filter(Boolean);
        const allBullets = lines.every((l) => /^[•\-*]\s+/.test(l));
        if (allBullets) {
          return (
            <ul key={bIdx} className="space-y-1.5 py-0.5">
              {lines.map((l, lIdx) => (
                <li key={lIdx} className="flex items-start gap-2.5">
                  <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#89AACC] shadow-[0_0_8px_rgba(137,170,204,0.55)] shrink-0" />
                  <span className="flex-1">{renderInlineMarkdown(l.replace(/^[•\-*]\s+/, ""))}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((l, lIdx) =>
              /^[•\-*]\s+/.test(l) ? (
                <div key={lIdx} className="flex items-start gap-2.5 pl-0.5">
                  <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#89AACC] shrink-0" />
                  <span className="flex-1">{renderInlineMarkdown(l.replace(/^[•\-*]\s+/, ""))}</span>
                </div>
              ) : (
                <p key={lIdx}>{renderInlineMarkdown(l)}</p>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}

function getPageContextBadge(pathname: string): string {
  const clean = pathname.replace(/^\/|\/$/g, "");
  if (!clean) return "Karvion Home";
  const last = clean.split("/").pop() || clean;
  return last
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function GlobalAiCopilot() {
  const pathname = usePathname() || "/";
  const prefersReduced = useReducedMotion();

  const [cfg, setCfg] = useState<PublicConciergeConfig>(DEFAULT_PUBLIC_CONFIG);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [cookieBannerVisible, setCookieBannerVisible] = useState(false);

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

  // Load admin-configured Concierge settings and sync mobile offset with Cookie Banner
  useEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const syncCookieBanner = () => {
      try {
        setCookieBannerVisible(!localStorage.getItem("karvion_cookie_consent"));
      } catch {
        setCookieBannerVisible(false);
      }
    };
    syncCookieBanner();
    window.addEventListener("karvion:cookie-consent", syncCookieBanner);
    fetch("/api/ai/config/", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.ok || !json.data) return;
        setCfg(json.data as PublicConciergeConfig);
      })
      .catch(() => {});
    return () => {
      active = false;
      window.removeEventListener("karvion:cookie-consent", syncCookieBanner);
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
      {/* Signature Floating Obsidian Command Launcher */}
      <AnimatePresence>
        {!open ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.92 }}
            whileHover={prefersReduced ? undefined : { scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onClick={() => setOpen(true)}
            aria-label={`Open ${cfg.assistantName} Concierge`}
            className={`group fixed ${
              cookieBannerVisible
                ? "bottom-[calc(env(safe-area-inset-bottom)+11rem)] sm:bottom-16"
                : "bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:bottom-16"
            } ${
              isLeft ? "left-4" : "right-4"
            } z-40 inline-flex items-center gap-2.5 rounded-full bg-[#121418]/95 border border-[#89AACC]/35 hover:border-[#89AACC]/75 text-white font-medium ${launcherSizing} shadow-[0_14px_38px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl cursor-pointer transition-all`}
          >
            <span className="relative flex items-center justify-center w-6 h-6 rounded-full accent-gradient text-[#0a0a0a] font-extrabold text-[11px] shadow-[0_0_12px_rgba(137,170,204,0.45)]">
              K
              {cfg.showUnreadDot ? (
                <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                  {!prefersReduced ? (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  ) : null}
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 border border-[#0a0a0a]" />
                </span>
              ) : null}
            </span>
            <span className="flex flex-col items-start leading-none text-left pr-0.5">
              <span className="text-xs font-semibold tracking-tight text-white">
                {cfg.assistantName}
              </span>
              <span className="text-[9px] text-[#89AACC] font-mono-tech tracking-wide uppercase">
                Ask Specialist
              </span>
            </span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Executive Obsidian Conversation Interface */}
      <AnimatePresence>
        {open ? (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label={`${cfg.assistantName} Concierge`}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            style={
              expanded
                ? undefined
                : {
                    maxWidth: "calc(100vw - 1.25rem)",
                    width: `${Math.max(410, cfg.windowWidthPx)}px`,
                    height: `min(84vh, ${Math.max(600, cfg.windowHeightPx)}px)`,
                  }
            }
            className={`${
              expanded
                ? "fixed inset-3 sm:inset-6 z-[78]"
                : `fixed bottom-3 ${isLeft ? "left-2.5 sm:left-4" : "right-2.5 sm:right-4"} z-[68]`
            } pb-[env(safe-area-inset-bottom)] rounded-[26px] border border-white/15 bg-[#0f1013]/95 bg-[radial-gradient(ellipse_at_top,rgba(137,170,204,0.12),transparent_58%)] backdrop-blur-2xl shadow-[0_32px_100px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] overflow-hidden flex flex-col`}
          >
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-white/10 bg-[#14161b]/90 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-9 h-9 rounded-2xl accent-gradient text-[#0a0a0a] font-extrabold text-sm flex items-center justify-center shadow-[0_6px_18px_rgba(78,133,191,0.35)] shrink-0">
                  K
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#14161b] ${
                      cfg.maintenanceMode ? "bg-amber-400" : "bg-emerald-400"
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-white flex items-center gap-1.5 truncate">
                    <span>{cfg.assistantName}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/10 border border-white/10 text-[9px] font-mono-tech text-[#89AACC]">
                      AI Concierge
                    </span>
                  </div>
                  <div className="text-[10px] text-neutral-400 flex items-center gap-1.5 truncate">
                    <span className="truncate">
                      {cfg.maintenanceMode ? "Scheduled Maintenance" : cfg.introText}
                    </span>
                    <span className="text-white/25">·</span>
                    <span className="text-[#a8c6e5] font-mono-tech shrink-0">
                      {getPageContextBadge(pathname)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleClearChat()}
                  title="Start fresh conversation"
                  aria-label="New conversation"
                  className="p-2 rounded-full bg-white/5 hover:bg-white/12 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  title={expanded ? "Restore compact window" : "Expand fullscreen"}
                  aria-label={expanded ? "Restore window" : "Expand fullscreen"}
                  className="p-2 rounded-full bg-white/5 hover:bg-white/12 text-neutral-300 hover:text-white transition-colors cursor-pointer hidden sm:inline-flex"
                >
                  {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Expand className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Concierge"
                  className="p-2 rounded-full bg-white/5 hover:bg-white/12 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Scrollable Conversation Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {/* Executive Welcome Card */}
              {messages.length === 0 ? (
                <div className="space-y-3.5">
                  <div className="rounded-2xl bg-gradient-to-br from-[#17191f]/95 to-[#101216]/95 border border-white/10 p-4 shadow-[0_12px_32px_rgba(0,0,0,0.35)] space-y-3">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#4E85BF]/15 border border-[#89AACC]/30 text-[10px] font-mono-tech text-[#89AACC]">
                      <Sparkles className="w-3 h-3" /> Instant Solutions Desk
                    </div>
                    <FormattedConciergeText text={cfg.welcomeMessage} />
                  </div>

                  {/* 2x2 Tactile Bento Action Grid */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerMode("project_brief");
                      }}
                      className="text-left p-3 rounded-2xl bg-[#14161b]/95 border border-white/10 hover:border-[#89AACC]/50 hover:bg-[#1a1d24] transition-all cursor-pointer group"
                    >
                      <Briefcase className="w-4 h-4 text-[#89AACC] mb-1.5 group-hover:scale-110 transition-transform" />
                      <div className="text-xs font-semibold text-white">Scope a Project</div>
                      <div className="text-[10px] text-neutral-400">Build a brief in 60s</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void sendQuestion("Does Karvion provide authorized penetration testing?")}
                      className="text-left p-3 rounded-2xl bg-[#14161b]/95 border border-white/10 hover:border-[#89AACC]/50 hover:bg-[#1a1d24] transition-all cursor-pointer group"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#89AACC] mb-1.5 group-hover:scale-110 transition-transform" />
                      <div className="text-xs font-semibold text-white">Security &amp; Pentest</div>
                      <div className="text-[10px] text-neutral-400">OWASP &amp; RoE scope</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void sendQuestion("What AI development and software services does Karvion offer?")}
                      className="text-left p-3 rounded-2xl bg-[#14161b]/95 border border-white/10 hover:border-[#89AACC]/50 hover:bg-[#1a1d24] transition-all cursor-pointer group"
                    >
                      <Cpu className="w-4 h-4 text-[#89AACC] mb-1.5 group-hover:scale-110 transition-transform" />
                      <div className="text-xs font-semibold text-white">AI &amp; Engineering</div>
                      <div className="text-[10px] text-neutral-400">SaaS, APIs &amp; RAG</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => void sendQuestion("Who is the founder of Karvion Technologies?")}
                      className="text-left p-3 rounded-2xl bg-[#14161b]/95 border border-white/10 hover:border-[#89AACC]/50 hover:bg-[#1a1d24] transition-all cursor-pointer group"
                    >
                      <UserCheck className="w-4 h-4 text-[#89AACC] mb-1.5 group-hover:scale-110 transition-transform" />
                      <div className="text-xs font-semibold text-white">Founder &amp; Story</div>
                      <div className="text-[10px] text-neutral-400">Leadership &amp; stack</div>
                    </button>
                  </div>

                  {/* Quick Topic Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {contextPrompts.slice(0, 4).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendQuestion(prompt)}
                        className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/12 hover:border-[#89AACC]/60 hover:bg-[#4E85BF]/15 text-[11px] text-neutral-300 hover:text-white cursor-pointer transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Message Feed */}
              {messages.map((m, idx) => (
                <motion.div
                  key={idx}
                  initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  {m.role === "assistant" ? (
                    <div className="flex items-center gap-1.5 mb-1 pl-1">
                      <span className="w-4 h-4 rounded-full accent-gradient text-[#0a0a0a] font-bold text-[8px] flex items-center justify-center">
                        K
                      </span>
                      <span className="text-[10px] font-medium text-neutral-400">
                        {cfg.assistantName}
                      </span>
                    </div>
                  ) : null}

                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-3 ${
                      m.role === "user"
                        ? "bg-gradient-to-br from-[#4E85BF] to-[#3B6B9E] text-white text-[12.5px] font-medium leading-relaxed shadow-[0_8px_24px_rgba(78,133,191,0.28)] rounded-br-md"
                        : "bg-gradient-to-br from-[#17191f]/95 to-[#101216]/95 border border-white/10 shadow-[0_8px_28px_rgba(0,0,0,0.38)] rounded-tl-md space-y-2.5"
                    }`}
                  >
                    {m.role === "user" ? (
                      <p className="whitespace-pre-line">{m.text}</p>
                    ) : (
                      <FormattedConciergeText text={m.text} />
                    )}

                    {m.links && m.links.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                        {m.links.slice(0, 3).map((l) => (
                          <Link
                            key={l.href + l.label}
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#4E85BF]/15 border border-[#89AACC]/30 hover:border-[#89AACC] hover:bg-[#4E85BF]/25 text-[10.5px] font-medium text-[#a8c6e5] hover:text-white transition-colors"
                          >
                            <span>{l.label}</span>
                            <ArrowUpRight className="w-3 h-3 opacity-80" />
                          </Link>
                        ))}
                      </div>
                    ) : null}

                    {m.role === "assistant" &&
                    (m.suggestedAction === "open_project_brief" || m.suggestedAction === "offer_lead_capture") ? (
                      <button
                        type="button"
                        onClick={() => setDrawerMode("project_brief")}
                        className="w-full justify-between inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#4E85BF]/25 to-[#89AACC]/15 border border-[#89AACC]/45 hover:border-[#89AACC] text-[11px] font-semibold text-white cursor-pointer transition-all"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Briefcase className="w-3.5 h-3.5 text-[#89AACC]" />
                          Open Guided Project Brief
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                      </button>
                    ) : null}

                    {m.role === "assistant" && m.suggestedAction === "offer_human_handoff" ? (
                      <button
                        type="button"
                        onClick={() => setDrawerMode("human_handoff")}
                        className="w-full justify-between inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.06] border border-white/20 hover:border-[#89AACC]/50 text-[11px] font-semibold text-white cursor-pointer transition-all"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Headphones className="w-3.5 h-3.5 text-[#89AACC]" />
                          Connect With Human Engineer
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                      </button>
                    ) : null}

                    {m.role === "assistant" ? (
                      <div className="flex items-center justify-between pt-1 text-neutral-500">
                        <div className="flex items-center gap-2.5">
                          {m.id ? (
                            <>
                              <button
                                type="button"
                                onClick={() => void handleFeedback(m.id, 1)}
                                aria-label="Helpful response"
                                className={`hover:text-emerald-300 transition-colors cursor-pointer ${
                                  m.feedback === 1 ? "text-emerald-300" : ""
                                }`}
                              >
                                <ThumbsUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleFeedback(m.id, -1)}
                                aria-label="Unhelpful response"
                                className={`hover:text-red-400 transition-colors cursor-pointer ${
                                  m.feedback === -1 ? "text-red-400" : ""
                                }`}
                              >
                                <ThumbsDown className="w-3 h-3" />
                              </button>
                            </>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(m.text).catch(() => {});
                              setCopiedIdx(idx);
                              setTimeout(() => setCopiedIdx(null), 1500);
                            }}
                            aria-label="Copy response"
                            className="hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1 text-[10px]"
                          >
                            {copiedIdx === idx ? (
                              <span className="text-emerald-300">Copied</span>
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </motion.div>
              ))}

              {loading ? (
                <div className="flex items-center gap-2.5 pl-1 py-1">
                  <span className="w-5 h-5 rounded-full accent-gradient text-[#0a0a0a] font-bold text-[9px] flex items-center justify-center">
                    K
                  </span>
                  <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#14161b] border border-white/10">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#89AACC] animate-bounce [animation-delay:-0.25s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#89AACC] animate-bounce [animation-delay:-0.12s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#89AACC] animate-bounce" />
                  </div>
                </div>
              ) : null}

              {/* Guided Project Requirement & Human Handoff Collector */}
              {drawerMode !== "none" ? (
                <div className="rounded-2xl bg-[#14161b] border border-[#89AACC]/40 p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      {drawerMode === "human_handoff" ? (
                        <>
                          <Headphones className="w-3.5 h-3.5 text-[#89AACC]" />
                          Human Handoff &amp; Summary
                        </>
                      ) : (
                        <>
                          <Briefcase className="w-3.5 h-3.5 text-[#89AACC]" />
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
                          className="accent-[#89AACC] mt-0.5"
                        />
                        <span>
                          I consent to submitting this brief per{" "}
                          <Link href="/privacy-policy/" className="text-[#89AACC] underline">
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
                          className="px-4 py-2 rounded-full accent-gradient text-[#0a0a0a] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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

            {/* Footer Controls + Live Follow-up Quick Replies */}
            <div className="border-t border-white/10 bg-[#14161b]/95 shrink-0">
              {messages.length > 0 && followUps.length > 0 && !loading && drawerMode === "none" ? (
                <div className="px-3.5 pt-2.5 pb-1 flex items-center gap-1.5 overflow-x-auto">
                  {followUps.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => void sendQuestion(f)}
                      className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/12 hover:border-[#89AACC]/60 hover:bg-[#4E85BF]/15 text-[10.5px] text-neutral-300 hover:text-white whitespace-nowrap cursor-pointer transition-colors"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="px-3.5 py-2 flex items-center justify-between gap-2 overflow-x-auto border-b border-white/5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDrawerMode(drawerMode === "project_brief" ? "none" : "project_brief")}
                    className="px-2.5 py-1 rounded-full bg-[#4E85BF]/15 border border-[#89AACC]/35 text-[10px] text-[#a8c6e5] whitespace-nowrap cursor-pointer"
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
                  className="flex-1 bg-white/5 border border-white/15 focus:border-[#89AACC] rounded-full px-4 py-2 text-xs text-white placeholder-neutral-500"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="w-9 h-9 rounded-full accent-gradient text-[#0a0a0a] flex items-center justify-center cursor-pointer disabled:opacity-45 shrink-0"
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
