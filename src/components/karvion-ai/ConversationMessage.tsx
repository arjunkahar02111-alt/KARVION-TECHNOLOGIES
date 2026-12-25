"use client";

import React from "react";
import { AIResponse } from "@/components/karvion-ai/AIResponse";
import { UserMessage } from "@/components/karvion-ai/UserMessage";
import type { ChatMessage } from "@/components/karvion-ai/types";

interface ConversationMessageProps {
  message: ChatMessage;
  assistantName: string;
  isLatestAssistant: boolean;
  loading: boolean;
  reducedMotion: boolean;
  onNavigate: () => void;
  onOpenProjectBrief: () => void;
  onOpenHumanSupport: () => void;
  onFeedback: (msgId: string, value: 1 | -1) => void;
  onRegenerate?: () => void;
  onRetry?: (prompt: string) => void;
}

export function ConversationMessage({
  message,
  assistantName,
  isLatestAssistant,
  loading,
  reducedMotion,
  onNavigate,
  onOpenProjectBrief,
  onOpenHumanSupport,
  onFeedback,
  onRegenerate,
  onRetry,
}: ConversationMessageProps) {
  if (message.role === "user") {
    return <UserMessage text={message.text} reducedMotion={reducedMotion} />;
  }

  return (
    <AIResponse
      message={message}
      assistantName={assistantName}
      isLatest={isLatestAssistant}
      loading={loading}
      reducedMotion={reducedMotion}
      onNavigate={onNavigate}
      onOpenProjectBrief={onOpenProjectBrief}
      onOpenHumanSupport={onOpenHumanSupport}
      onFeedback={onFeedback}
      onRegenerate={onRegenerate}
      onRetry={onRetry}
    />
  );
}
