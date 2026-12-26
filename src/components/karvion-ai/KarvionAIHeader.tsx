"use client";

import React from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import type { AiThinkingState } from "@/components/karvion-ai/types";

interface KarvionAIHeaderProps {
  assistantName: string;
  thinkingState: AiThinkingState;
  maintenanceMode: boolean;
  expanded: boolean;
  reducedMotion: boolean;
  onToggleExpand: () => void;
  onClose: () => void;
}

export function KarvionAIHeader({
  assistantName,
  thinkingState,
  maintenanceMode,
  expanded,
  reducedMotion,
  onToggleExpand,
  onClose,
}: KarvionAIHeaderProps) {
  const isBusy = thinkingState === "thinking" || thinkingState === "processing" || thinkingState === "responding";
  const statusLabel = maintenanceMode ? "Maintenance" : isBusy ? "Processing" : "Ready";
  const statusColor = maintenanceMode
    ? "bg-amber-400"
    : isBusy
      ? "bg-[#00C8FF]"
      : "bg-[#16865B]";

  return (
    <header className="relative px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 bg-[#080D16] border-b border-[#202B3B] shrink-0">
      {/* Subtle 2px top technical accent bar */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#087CFF] via-[#00C8FF] to-[#087CFF]/40"
      />

      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <KarvionBrandEmblem
            size={38}
            state={thinkingState}
            active={isBusy}
            reducedMotion={reducedMotion}
          />

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[14px] font-semibold tracking-tight text-white leading-none truncate">
                {assistantName}
              </h2>
              <span className="px-1.5 py-0.5 rounded bg-[#151D2B] border border-[#202B3B] font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[#C8D1DC]">
                AI Assistant
              </span>
            </div>

            <div className="mt-1.5 flex items-center gap-2 min-w-0">
              <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#00C8FF] truncate">
                INTELLIGENT CORPORATE CONCIERGE
              </span>
              <span className="text-[#202B3B]" aria-hidden="true">
                |
              </span>
              <span className="inline-flex items-center gap-1.5 shrink-0 font-mono-tech text-[10px] text-[#94A3B8]">
                <span className={`w-1.5 h-1.5 rounded-full ${statusColor}`} aria-hidden="true" />
                <span>{statusLabel}</span>
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? "Restore compact window" : "Expand conversation window"}
            title={expanded ? "Restore compact window" : "Expand window"}
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] text-[#C8D1DC] hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087CFF]"
          >
            {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close KARVION AI"
            title="Close (Esc)"
            className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] sm:w-9 sm:h-9 sm:min-w-0 sm:min-h-0 rounded-lg bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] text-[#C8D1DC] hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087CFF]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
