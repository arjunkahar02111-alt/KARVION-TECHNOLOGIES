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
  thinkingState,
  maintenanceMode,
  expanded,
  onToggleExpand,
  onClose,
}: KarvionAIHeaderProps) {
  const isBusy = thinkingState === "thinking" || thinkingState === "processing" || thinkingState === "responding";
  const statusLabel = maintenanceMode ? "Maintenance" : isBusy ? "Checking..." : "Online";
  const statusColor = maintenanceMode
    ? "bg-amber-400"
    : isBusy
      ? "bg-[#60a5fa]"
      : "bg-emerald-400";

  return (
    <header className="relative px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 bg-[#111318] border-b border-white/10 shrink-0">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <KarvionBrandEmblem size={34} />

          <div className="min-w-0">
            <h2 className="text-sm font-semibold tracking-tight text-white leading-none truncate">
              Karvion Help &amp; Scope
            </h2>

            <div className="mt-1.5 flex items-center gap-2 min-w-0">
              <span className="text-[11px] text-neutral-400 truncate">
                Services, documentation &amp; project brief
              </span>
              <span className="text-neutral-700" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 shrink-0 text-[11px] text-neutral-300">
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
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#09090b] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close help window"
            title="Close (Esc)"
            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] sm:w-8 sm:h-8 sm:min-w-0 sm:min-h-0 rounded-lg bg-[#09090b] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
