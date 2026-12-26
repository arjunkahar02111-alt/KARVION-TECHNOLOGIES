"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CommandComposer, type UploadedComposerAttachment } from "@/components/karvion-ai/CommandComposer";
import { ConversationControls } from "@/components/karvion-ai/ConversationControls";
import { ConversationViewport } from "@/components/karvion-ai/ConversationViewport";
import { KarvionAIHeader } from "@/components/karvion-ai/KarvionAIHeader";
import { KarvionAILauncher } from "@/components/karvion-ai/KarvionAILauncher";
import type { ProjectBriefFormData } from "@/components/karvion-ai/ProjectBrief";
import { SuggestionPanel, type SuggestionItem } from "@/components/karvion-ai/SuggestionPanel";
import { getSupportDeskStatus, type SupportDeskStatus } from "@/components/karvion-ai/supportStatus";
import {
  CONV_STORAGE_KEY,
  DEFAULT_PUBLIC_CONFIG,
  SUPPORT_DISMISSED_HINT_KEY,
  WIDGET_OPEN_STORAGE_KEY,
  type AiThinkingState,
  type ChatMessage,
  type PublicConciergeConfig,
} from "@/components/karvion-ai/types";

export function KarvionAIWidget() {
  const pathname = usePathname() || "/";
  const prefersReduced = Boolean(useReducedMotion());

  const [cfg, setCfg] = useState<PublicConciergeConfig>(DEFAULT_PUBLIC_CONFIG);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [thinkingState, setThinkingState] = useState<AiThinkingState>("idle");
  const [composerError, setComposerError] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [cookieBannerVisible, setCookieBannerVisible] = useState(false);
  const [hasUnreadHint, setHasUnreadHint] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [attachment, setAttachment] = useState<UploadedComposerAttachment | null>(null);
  const [lastAttachedSummary, setLastAttachedSummary] = useState("");
  const [deskStatus, setDeskStatus] = useState<SupportDeskStatus>({
    mode: "after_hours",
    shortLabel: "Support Desk",
    subtitle: "We're here to help.",
    dotClass: "bg-[#89AACC]",
  });
  const [drawerMode, setDrawerMode] = useState<"none" | "project_brief" | "human_handoff">("none");
  const [mobileViewportHeight, setMobileViewportHeight] = useState<number | null>(null);

  const [projectDraft, setProjectDraft] = useState<ProjectBriefFormData>({
    projectType: "Software Development",
    projectName: "",
    projectDescription: "",
    targetPlatform: "Web & Cloud API",
    techPreferences: "Next.js, TypeScript, PostgreSQL, Docker",
    estimatedBudget: "To be discussed",
    expectedTimeline: "Flexible",
    fullName: "",
    email: "",
    phoneNumber: "",
    preferredChannel: "Email",
    privacyConsent: false,
  });

  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const processingTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);

  // Sync admin concierge config + cookie banner visibility + session open/minimized preference + live IST desk status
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
    try {
      if (sessionStorage.getItem(WIDGET_OPEN_STORAGE_KEY) === "open") {
        setOpen(true);
      }
      if (!sessionStorage.getItem(SUPPORT_DISMISSED_HINT_KEY)) {
        setHasUnreadHint(true);
      }
    } catch {
      // ignore storage errors
    }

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

  useEffect(() => {
    setDeskStatus(getSupportDeskStatus(cfg.maintenanceMode));
    const timer = window.setInterval(() => {
      setDeskStatus(getSupportDeskStatus(cfg.maintenanceMode));
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [cfg.maintenanceMode]);

  const setOpenPersisted = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    try {
      sessionStorage.setItem(WIDGET_OPEN_STORAGE_KEY, nextOpen ? "open" : "minimized");
      if (nextOpen) {
        sessionStorage.setItem(SUPPORT_DISMISSED_HINT_KEY, "1");
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Restore session conversation when opened
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    setHasUnreadHint(false);
    const focusTimer = window.setTimeout(() => composerRef.current?.focus(), 90);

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
                  intent?: string;
                  links?: Array<{ label: string; href: string }>;
                  sources?: ChatMessage["sources"];
                  feedback?: number;
                  createdAt?: string;
                }) => ({
                  id: m.id,
                  role: m.role,
                  text: m.content,
                  intent: m.intent,
                  links: m.links,
                  sources: m.sources,
                  feedback: m.feedback,
                  createdAt: m.createdAt,
                })
              )
            );
          }
        })
        .catch(() => {});
    }

    return () => window.clearTimeout(focusTimer);
  }, [open, cfg.storeConversations, messages.length]);

  // Mobile keyboard-aware visualViewport + scroll lock when fullscreen on mobile (<640px)
  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const isMobile = window.innerWidth < 640;
    const prevOverflow = document.body.style.overflow;
    if (isMobile) {
      document.body.style.overflow = "hidden";
    }

    const vv = window.visualViewport;
    const updateHeight = () => {
      if (window.innerWidth < 640 && vv) {
        setMobileViewportHeight(Math.round(vv.height));
      } else {
        setMobileViewportHeight(null);
      }
    };
    updateHeight();
    vv?.addEventListener("resize", updateHeight);
    window.addEventListener("resize", updateHeight);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenPersisted(false);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      vv?.removeEventListener("resize", updateHeight);
      window.removeEventListener("resize", updateHeight);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, setOpenPersisted]);

  useEffect(() => {
    return () => {
      if (processingTimerRef.current) window.clearTimeout(processingTimerRef.current);
      if (completeTimerRef.current) window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  const sendQuestion = useCallback(
    async (raw: string, opts?: { skipUserAppend?: boolean; historyOverride?: ChatMessage[] }) => {
      const q = raw.trim();
      if (!q || loading || cfg.maintenanceMode) return;

      setComposerError("");
      setDrawerMode("none");
      const activeAttachment = attachment;
      const nowIso = new Date().toISOString();
      const baseHistory = opts?.historyOverride ?? messages;
      const historyPayload = baseHistory.slice(-6).map((m) => ({ role: m.role, text: m.text }));
      const outgoingQuestion = activeAttachment
        ? `${q}\n[Attached file: ${activeAttachment.originalName}]`
        : q;

      let appendedUserIndex = -1;
      if (!opts?.skipUserAppend) {
        appendedUserIndex = messages.length;
        setMessages((prev) => [
          ...prev,
          {
            role: "user",
            text: q,
            status: "sending",
            createdAt: nowIso,
            attachmentName: activeAttachment?.originalName,
            attachmentId: activeAttachment?.id,
          },
        ]);
        setInput("");
        if (activeAttachment) {
          setLastAttachedSummary(`${activeAttachment.originalName} (id: ${activeAttachment.id})`);
          setAttachment(null);
        }
      }

      setLoading(true);
      setThinkingState("thinking");
      if (processingTimerRef.current) window.clearTimeout(processingTimerRef.current);
      if (completeTimerRef.current) window.clearTimeout(completeTimerRef.current);
      processingTimerRef.current = window.setTimeout(() => {
        setThinkingState("processing");
      }, 420);

      try {
        const res = await fetch("/api/ai/chat/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: outgoingQuestion,
            pagePath: pathname,
            conversationId: conversationId || undefined,
            history: historyPayload,
          }),
        });
        const json = await res.json().catch(() => null);

        if (processingTimerRef.current) window.clearTimeout(processingTimerRef.current);

        if (!res.ok || !json?.ok || !json.data) {
          setThinkingState("idle");
          setMessages((prev) => {
            const updated =
              appendedUserIndex >= 0
                ? prev.map((m, idx) => (idx === appendedUserIndex ? { ...m, status: "error" as const } : m))
                : prev;
            return [
              ...updated,
              {
                role: "assistant",
                text:
                  json?.error?.message ||
                  "Support Desk could not complete that request right now. You can retry or contact our team directly.",
                links: [
                  { label: "Contact Engineering Desk", href: "/contact/" },
                  { label: "Project Planner", href: "/project-planner/" },
                ],
                suggestedAction: "offer_human_handoff",
                isError: true,
                retryPrompt: q,
                createdAt: new Date().toISOString(),
              },
            ];
          });
          return;
        }

        const d = json.data;
        setThinkingState("responding");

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
          setProjectDraft((prev) => ({
            ...prev,
            projectName: String(d.projectDraftPatch.projectName || prev.projectName),
            projectType: String(d.projectDraftPatch.projectType || prev.projectType),
            targetPlatform: String(d.projectDraftPatch.targetPlatform || prev.targetPlatform),
            techPreferences: String(d.projectDraftPatch.techPreferences || prev.techPreferences),
            projectDescription: String(d.projectDraftPatch.description || prev.projectDescription),
          }));
        }

        setMessages((prev) => {
          const markedSent =
            appendedUserIndex >= 0
              ? prev.map((m, idx) => (idx === appendedUserIndex ? { ...m, status: "sent" as const } : m))
              : prev;
          return [
            ...markedSent,
            {
              id: d.messageId || undefined,
              role: "assistant",
              text: d.answer,
              intent: d.intent,
              links: d.links,
              sources: Array.isArray(d.sourcesUsed) ? d.sourcesUsed : [],
              suggestedAction: d.suggestedAction,
              createdAt: new Date().toISOString(),
            },
          ];
        });

        if (Array.isArray(d.followUps) && d.followUps.length > 0) {
          setFollowUps(d.followUps);
        }

        if (!open) setHasUnreadHint(true);
        setThinkingState("complete");
        completeTimerRef.current = window.setTimeout(() => setThinkingState("idle"), 800);
      } catch {
        if (processingTimerRef.current) window.clearTimeout(processingTimerRef.current);
        setThinkingState("idle");
        setMessages((prev) => {
          const updated =
            appendedUserIndex >= 0
              ? prev.map((m, idx) => (idx === appendedUserIndex ? { ...m, status: "error" as const } : m))
              : prev;
          return [
            ...updated,
            {
              role: "assistant",
              text: "Network connection was interrupted. Retry below or reach our team at admin@karviontechnologies.in.",
              links: [{ label: "Contact Us", href: "/contact/" }],
              suggestedAction: "offer_human_handoff",
              isError: true,
              retryPrompt: q,
              createdAt: new Date().toISOString(),
            },
          ];
        });
      } finally {
        setLoading(false);
      }
    },
    [loading, cfg.maintenanceMode, cfg.storeConversations, messages, pathname, conversationId, open, attachment]
  );

  const handleNewThread = () => {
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
    setComposerError("");
    setAttachment(null);
    setConfirmingDelete(false);
    setThinkingState("idle");
  };

  const handleDeleteStoredHistory = async () => {
    if (conversationId) {
      await fetch(`/api/ai/chat/?conversationId=${encodeURIComponent(conversationId)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
    handleNewThread();
  };

  const handleFeedback = async (msgId: string, value: 1 | -1) => {
    setMessages((prev) => prev.map((m) => (m.id === msgId ? { ...m, feedback: value } : m)));
    await fetch("/api/ai/feedback/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId: msgId, feedback: value }),
    }).catch(() => {});
  };

  const handleRegenerateLast = () => {
    if (loading) return;
    let lastUserText = "";
    let cutIndex = messages.length;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "user") {
        lastUserText = messages[i].text;
        cutIndex = i;
        break;
      }
    }
    if (!lastUserText) return;
    const trimmedHistory = messages.slice(0, cutIndex);
    setMessages(messages.slice(0, cutIndex + 1));
    void sendQuestion(lastUserText, { skipUserAppend: true, historyOverride: trimmedHistory });
  };

  const handleRetryPrompt = (prompt: string) => {
    if (loading) return;
    // Remove trailing error bubble before retrying
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      return last?.isError ? prev.slice(0, -1) : prev;
    });
    void sendQuestion(prompt, { skipUserAppend: true });
  };

  const handleSelectSuggestion = (item: SuggestionItem) => {
    if (item.action === "project_brief") {
      setDrawerMode("project_brief");
      return;
    }
    if (item.action === "human_support") {
      setDrawerMode("human_handoff");
      return;
    }
    if (item.prompt) {
      void sendQuestion(item.prompt);
    }
  };

  const handleLeadSubmitted = (ref: string, msg: string) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        intent: "project_planning",
        text: `Your submission has been recorded under reference **${ref}**.\n\n${msg}`,
        createdAt: new Date().toISOString(),
        links: [
          { label: "Track Enquiry Status", href: `/track-enquiry/?ref=${encodeURIComponent(ref)}` },
          { label: "Official Website", href: "/" },
        ],
      },
    ]);
  };

  if (!cfg.enabled) return null;

  const isLeft = cfg.launcherPosition === "bottom-left";
  const desktopWidth = Math.max(430, Math.min(520, cfg.windowWidthPx || 450));
  const desktopHeight = Math.max(600, Math.min(720, cfg.windowHeightPx || 640));

  return (
    <>
      <AnimatePresence>
        {!open ? (
          <KarvionAILauncher
            assistantName={cfg.assistantName}
            position={cfg.launcherPosition}
            size={cfg.launcherSize}
            showAvailabilityDot={cfg.showUnreadDot}
            hasUnreadHint={hasUnreadHint}
            deskStatus={deskStatus}
            cookieBannerVisible={cookieBannerVisible}
            maintenanceMode={cfg.maintenanceMode}
            reducedMotion={prefersReduced}
            onOpen={() => setOpenPersisted(true)}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {open ? (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label="Customer Support — Your Digital Support Desk"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={
              expanded
                ? undefined
                : mobileViewportHeight
                  ? { height: `${mobileViewportHeight}px` }
                  : {
                      ["--karvion-ai-w" as string]: `${desktopWidth}px`,
                      ["--karvion-ai-h" as string]: `${desktopHeight}px`,
                    }
            }
            className={`${
              expanded
                ? "fixed inset-0 sm:inset-6 z-[78] sm:rounded-2xl"
                : `fixed inset-0 sm:inset-auto sm:bottom-5 ${
                    isLeft ? "sm:left-5" : "sm:right-5"
                  } z-[76] sm:w-[min(calc(100vw-2.5rem),var(--karvion-ai-w,450px))] sm:h-[min(calc(100dvh-2.5rem),var(--karvion-ai-h,640px))] sm:rounded-2xl`
            } h-[100dvh] flex flex-col bg-[#0d0f14] border-0 sm:border sm:border-white/15 sm:rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden`}
          >
            {/* LAYER 1 — PRODUCT HEADER */}
            <KarvionAIHeader
              thinkingState={thinkingState}
              deskStatus={deskStatus}
              maintenanceMode={cfg.maintenanceMode}
              expanded={expanded}
              hasMessages={messages.length > 0 || drawerMode !== "none"}
              reducedMotion={prefersReduced}
              onToggleExpand={() => setExpanded((v) => !v)}
              onMinimize={() => setOpenPersisted(false)}
              onClose={() => setOpenPersisted(false)}
              onNewConversation={handleNewThread}
              onOpenHumanSupport={() => setDrawerMode("human_handoff")}
              onClearHistory={() => setConfirmingDelete(true)}
            />

            <ConversationControls
              hasMessages={messages.length > 0 || drawerMode !== "none"}
              hasStoredConversation={Boolean(conversationId)}
              storeConversations={cfg.storeConversations}
              retentionDays={cfg.retentionDays}
              confirmingDelete={confirmingDelete}
              onConfirmingDeleteChange={setConfirmingDelete}
              onNewConversation={handleNewThread}
              onDeleteStoredHistory={() => void handleDeleteStoredHistory()}
            />

            {/* LAYER 2 — CONVERSATION EXPERIENCE */}
            <ConversationViewport
              assistantName={cfg.assistantName}
              welcomeSubtitle={
                cfg.maintenanceMode
                  ? cfg.maintenanceMessage
                  : "Ask about our services, security testing, VPS hosting, or connect with our support team for a project quote."
              }
              messages={messages}
              thinkingState={thinkingState}
              loading={loading}
              drawerMode={drawerMode}
              conversationId={conversationId}
              pathname={pathname}
              attachedFileSummary={lastAttachedSummary}
              projectBriefInitialData={projectDraft}
              reducedMotion={prefersReduced}
              onSelectSuggestion={handleSelectSuggestion}
              onNavigate={() => setOpenPersisted(false)}
              onOpenProjectBrief={() => setDrawerMode("project_brief")}
              onOpenHumanSupport={() => setDrawerMode("human_handoff")}
              onCloseDrawer={() => setDrawerMode("none")}
              onFeedback={(msgId, val) => void handleFeedback(msgId, val)}
              onRegenerateLast={handleRegenerateLast}
              onRetryPrompt={handleRetryPrompt}
              onLeadSubmitted={handleLeadSubmitted}
            />

            {messages.length > 0 && !loading && drawerMode === "none" ? (
              <SuggestionPanel
                messages={messages}
                backendFollowUps={followUps}
                pathname={pathname}
                onSelectSuggestion={handleSelectSuggestion}
              />
            ) : null}

            {/* Quick Mode Bar */}
            <div className="px-4 py-2 bg-[#12141a] border-t border-white/10 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDrawerMode(drawerMode === "project_brief" ? "none" : "project_brief")
                  }
                  className={`px-3 py-1 rounded-lg text-[11.5px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    drawerMode === "project_brief"
                      ? "bg-white border-white text-black"
                      : "bg-white/[0.04] border-white/10 hover:border-white/25 text-neutral-200 hover:text-white"
                  }`}
                >
                  Project Brief
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDrawerMode(drawerMode === "human_handoff" ? "none" : "human_handoff")
                  }
                  className={`px-3 py-1 rounded-lg text-[11.5px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                    drawerMode === "human_handoff"
                      ? "bg-white border-white text-black"
                      : "bg-white/[0.04] border-white/10 hover:border-white/25 text-neutral-200 hover:text-white"
                  }`}
                >
                  Talk to a Human
                </button>
              </div>
              <span className="text-[11px] text-neutral-500 whitespace-nowrap">
                Digital Support Desk
              </span>
            </div>

            {/* LAYER 3 — COMMAND COMPOSER */}
            <CommandComposer
              value={input}
              loading={loading}
              disabled={cfg.maintenanceMode}
              errorMessage={composerError}
              attachment={attachment}
              inputRef={composerRef}
              onChange={setInput}
              onAttachmentChange={setAttachment}
              onSubmit={(val) => void sendQuestion(val)}
            />
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
