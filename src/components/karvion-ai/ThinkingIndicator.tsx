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
  idle: { label: "KARVION AI", sub: "Ready" },
  thinking: { label: "ANALYZING REQUEST", sub: "Interpreting technical context..." },
  processing: { label: "QUERYING KNOWLEDGE BASE", sub: "Verifying services, architecture & policies..." },
  responding: { label: "COMPOSING RESPONSE", sub: "Structuring verified guidance..." },
  complete: { label: "COMPLETE", sub: "Response verified" },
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
        {!reducedMotion ? (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border border-[#00C8FF]/30 animate-ping [animation-duration:2.2s]"
          />
        ) : null}
        <KarvionBrandEmblem size={32} state={state} active reducedMotion={reducedMotion} />
      </div>

      <div className="flex-1 min-w-0 pt-0.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono-tech text-[10px] font-semibold tracking-[0.14em] uppercase text-[#00C8FF]">
            {copy.label}
          </span>
        </div>
        <p className="text-xs text-[#94A3B8]">{copy.sub}</p>

        {/* Restrained progressive signal bar */}
        <div className="h-[2px] w-44 max-w-full bg-[#151D2B] overflow-hidden rounded-full">
          {reducedMotion ? (
            <div className="h-full w-2/3 bg-[#087CFF]" />
          ) : (
            <motion.div
              className="h-full w-1/2 bg-gradient-to-r from-[#087CFF] via-[#00C8FF] to-[#087CFF]"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </div>
      </div>
    </motion.div>
  );
}
