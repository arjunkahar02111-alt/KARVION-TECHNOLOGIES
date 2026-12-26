"use client";

import React from "react";
import { motion } from "framer-motion";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import type { AiThinkingState } from "@/components/karvion-ai/types";

interface ThinkingIndicatorProps {
  state: AiThinkingState;
  reducedMotion: boolean;
}

const STATE_COPY: Record<AiThinkingState, { label: string; sub: string }> = {
  idle: { label: "KARVION", sub: "Ready" },
  thinking: { label: "Reviewing request", sub: "Understanding your question..." },
  processing: { label: "Checking documentation", sub: "Looking up services, architecture & policies..." },
  responding: { label: "Preparing reply", sub: "Organizing relevant details..." },
  complete: { label: "Done", sub: "Ready" },
};

export function ThinkingIndicator({ state, reducedMotion }: ThinkingIndicatorProps) {
  const copy = STATE_COPY[state] || STATE_COPY.thinking;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={reducedMotion ? undefined : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-3 py-2"
    >
      <div className="relative flex items-center justify-center shrink-0">
        <KarvionBrandEmblem size={30} state={state} active reducedMotion={reducedMotion} />
      </div>

      <div className="flex-1 min-w-0 pt-0.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#89AACC]">
            {copy.label}
          </span>
        </div>
        <p className="text-xs text-neutral-400">{copy.sub}</p>

        {/* Restrained progressive bar */}
        <div className="h-[2px] w-40 max-w-full bg-white/10 overflow-hidden rounded-full">
          {reducedMotion ? (
            <div className="h-full w-2/3 bg-[#89AACC]" />
          ) : (
            <motion.div
              className="h-full w-1/2 bg-gradient-to-r from-[#4E85BF] via-[#89AACC] to-[#4E85BF]"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
