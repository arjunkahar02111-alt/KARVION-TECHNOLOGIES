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
  thinking: { label: "Analyzing request", sub: "Understanding scope & intent" },
  processing: { label: "Searching documentation", sub: "Services, architecture & policies" },
  responding: { label: "Drafting response", sub: "Preparing verified details" },
  complete: { label: "Done", sub: "Ready" },
};

export function ThinkingIndicator({ state, reducedMotion }: ThinkingIndicatorProps) {
  const copy = STATE_COPY[state] || STATE_COPY.thinking;

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#0b101b]/85 border border-sky-400/20"
    >
      <div className="relative flex items-center justify-center shrink-0">
        <KarvionBrandEmblem size={30} state={state} active reducedMotion={reducedMotion} />
      </div>

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-tech text-xs font-semibold tracking-wide text-sky-300">
            {copy.label}
          </span>
          {/* Minimalist wave equalizer dots */}
          <span className="inline-flex items-center gap-1 h-4" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="w-1 rounded-full bg-sky-300"
                animate={
                  reducedMotion
                    ? { height: 8, opacity: 0.7 }
                    : {
                        height: [4, 13, 4],
                        opacity: [0.4, 1, 0.4],
                      }
                }
                transition={{
                  duration: 0.9,
                  repeat: Infinity,
                  delay: i * 0.16,
                  ease: "easeInOut",
                }}
              />
            ))}
          </span>
        </div>
        <p className="text-[11.5px] text-slate-400">{copy.sub}</p>
      </div>
    </motion.div>
  );
}
