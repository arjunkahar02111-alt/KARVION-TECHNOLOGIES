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
  const statusLabel = maintenanceMode ? "Maintenance" : isBusy ? "Checking..." : "Online";
  const statusColor = maintenanceMode
    ? "bg-amber-400"
    : isBusy
      ? "bg-[#89AACC]"
      : "bg-emerald-500";

  return (
    <header className="relative px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5 bg-[#12141a] border-b border-white/10 shrink-0">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <KarvionBrandEmblem
            size={34}
            state={thinkingState}
            active={isBusy}
            reducedMotion={reducedMotion}
          />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-semibold tracking-tight text-white leading-none truncate">
                {assistantName}
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-400">
                <span className={`w-1.5 h-1.5 rounded-full ${statusColor}`} aria-hidden="true" />
                <span>{statusLabel}</span>
              </span>
            </div>
            <p className="mt-1 text-[11.5px] text-neutral-400 truncate">
              Services, technical specs &amp; project scoping
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? "Restore compact window" : "Expand conversation window"}
            title={expanded ? "Restore compact window" : "Expand window"}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            title="Close (Esc)"
            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] sm:w-8 sm:h-8 sm:min-w-0 sm:min-h-0 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
