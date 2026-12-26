"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import type { AiThinkingState } from "@/components/karvion-ai/types";

interface ThinkingIndicatorProps {
  state: AiThinkingState;
  reducedMotion: boolean;
}

const STATE_COPY: Record<AiThinkingState, string> = {
  idle: "Ready",
  thinking: "Checking your question...",
  processing: "Looking up services and documentation...",
  responding: "Preparing reply...",
  complete: "Done",
};

export function ThinkingIndicator({ state }: ThinkingIndicatorProps) {
  const label = STATE_COPY[state] || STATE_COPY.thinking;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2.5 py-2 text-xs text-neutral-400"
    >
      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#93c5fd] shrink-0" />
      <span>{label}</span>
    </div>
  );
}
