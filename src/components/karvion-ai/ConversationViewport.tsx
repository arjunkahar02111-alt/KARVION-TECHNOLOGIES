"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence } from "framer-motion";
import { ConversationMessage } from "@/components/karvion-ai/ConversationMessage";
import { GuidedFlowCard } from "@/components/karvion-ai/GuidedFlowCard";
import type { GuidedFlowState } from "@/components/karvion-ai/guidedFlows";
import { HumanSupportPanel } from "@/components/karvion-ai/HumanSupportPanel";
import { ProjectBrief, type ProjectBriefFormData } from "@/components/karvion-ai/ProjectBrief";
import { WelcomeExperience, type SuggestionItem } from "@/components/karvion-ai/SuggestionPanel";
import { ThinkingIndicator } from "@/components/karvion-ai/ThinkingIndicator";
import type { AiThinkingState, ChatMessage } from "@/components/karvion-ai/types";

interface ConversationViewportProps {
  assistantName: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  messages: ChatMessage[];
  thinkingState: AiThinkingState;
  loading: boolean;
  drawerMode: "none" | "project_brief" | "human_handoff";
  guidedFlow: GuidedFlowState | null;
  conversationId: string;
  pathname: string;
  attachedFileSummary?: string;
  projectBriefInitialData: ProjectBriefFormData;
  reducedMotion: boolean;
  onSelectSuggestion: (item: SuggestionItem) => void;
  onGuidedAnswer: (value: string) => void;
  onGuidedSkip: () => void;
  onGuidedCancel: () => void;
  onNavigate: () => void;
  onOpenProjectBrief: () => void;
  onOpenHumanSupport: () => void;
  onCloseDrawer: () => void;
  onFeedback: (msgId: string, value: 1 | -1) => void;
  onRegenerateLast: () => void;
  onRetryPrompt: (prompt: string) => void;
  onLeadSubmitted: (ref: string, msg: string) => void;
}

export function ConversationViewport({
  assistantName,
  maintenanceMode,
  maintenanceMessage,
  messages,
  thinkingState,
  loading,
  drawerMode,
  guidedFlow,
  conversationId,
  pathname,
  attachedFileSummary,
  projectBriefInitialData,
  reducedMotion,
  onSelectSuggestion,
  onGuidedAnswer,
  onGuidedSkip,
  onGuidedCancel,
  onNavigate,
  onOpenProjectBrief,
  onOpenHumanSupport,
  onCloseDrawer,
  onFeedback,
  onRegenerateLast,
  onRetryPrompt,
  onLeadSubmitted,
}: ConversationViewportProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);
  const shouldAutoScrollRef = useRef(true);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    shouldAutoScrollRef.current = distanceFromBottom < 96;
  };

  useEffect(() => {
    if (messages.length === 0 && !loading && drawerMode === "none" && !guidedFlow) {
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
      shouldAutoScrollRef.current = true;
      return;
    }
    if (!shouldAutoScrollRef.current) return;
    bottomAnchorRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages.length, loading, drawerMode, guidedFlow, reducedMotion]);

  const latestAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return i;
    }
    return -1;
  })();

  const conversationSummary = messages
    .slice(-6)
    .map((m) => `${m.role === "user" ? "Visitor" : "AI"}: ${m.text.slice(0, 220)}`)
    .join("\n");

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-3.5 sm:px-4 py-4 space-y-5 bg-[#06080d]"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(125,211,252,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.025) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
    >
      {messages.length === 0 ? (
        <WelcomeExperience
          pathname={pathname}
          maintenanceMode={maintenanceMode}
          maintenanceMessage={maintenanceMessage}
          reducedMotion={reducedMotion}
          onSelectSuggestion={onSelectSuggestion}
        />
      ) : null}

      {messages.map((msg, idx) => (
        <ConversationMessage
          key={msg.id || `${msg.role}-${idx}`}
          message={msg}
          assistantName={assistantName}
          isLatestAssistant={idx === latestAssistantIndex}
          grouped={msg.role === "user" && messages[idx + 1]?.role === "user"}
          loading={loading}
          reducedMotion={reducedMotion}
          onNavigate={onNavigate}
          onOpenProjectBrief={onOpenProjectBrief}
          onOpenHumanSupport={onOpenHumanSupport}
          onFeedback={onFeedback}
          onRegenerate={idx === latestAssistantIndex ? onRegenerateLast : undefined}
          onRetry={onRetryPrompt}
        />
      ))}

      <AnimatePresence>
        {loading ? <ThinkingIndicator state={thinkingState} reducedMotion={reducedMotion} /> : null}
      </AnimatePresence>

      {guidedFlow && drawerMode === "none" && !loading ? (
        <GuidedFlowCard
          flow={guidedFlow}
          conversationId={conversationId}
          conversationSummary={conversationSummary}
          pathname={pathname}
          attachedFileSummary={attachedFileSummary}
          onSelectAnswer={onGuidedAnswer}
          onSkip={onGuidedSkip}
          onCancel={onGuidedCancel}
          onSubmitted={onLeadSubmitted}
          onNavigate={onNavigate}
        />
      ) : null}

      {drawerMode === "project_brief" ? (
        <ProjectBrief
          initialData={projectBriefInitialData}
          conversationId={conversationId}
          conversationSummary={conversationSummary}
          pathname={pathname}
          onSubmitted={onLeadSubmitted}
          onClose={onCloseDrawer}
          onNavigate={onNavigate}
        />
      ) : null}

      {drawerMode === "human_handoff" ? (
        <HumanSupportPanel
          conversationId={conversationId}
          conversationSummary={conversationSummary}
          pathname={pathname}
          attachedFileSummary={attachedFileSummary}
          onSubmitted={onLeadSubmitted}
          onClose={onCloseDrawer}
          onNavigate={onNavigate}
        />
      ) : null}

      <div ref={bottomAnchorRef} className="h-1" />
    </div>
  );
}
