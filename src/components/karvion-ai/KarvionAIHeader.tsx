"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Briefcase,
  Check,
  Copy,
  Headphones,
  Maximize2,
  Minimize2,
  Minus,
  MoreHorizontal,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import type { SupportDeskStatus } from "@/components/karvion-ai/supportStatus";
import type { AiThinkingState } from "@/components/karvion-ai/types";

interface KarvionAIHeaderProps {
  thinkingState: AiThinkingState;
  deskStatus: SupportDeskStatus;
  maintenanceMode: boolean;
  expanded: boolean;
  hasMessages: boolean;
  reducedMotion: boolean;
  onToggleExpand: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onNewConversation: () => void;
  onStartProjectDiscovery: () => void;
  onOpenHumanSupport: () => void;
  onClearHistory: () => void;
}

export function KarvionAIHeader({
  thinkingState,
  deskStatus,
  maintenanceMode,
  expanded,
  hasMessages,
  reducedMotion,
  onToggleExpand,
  onMinimize,
  onClose,
  onNewConversation,
  onStartProjectDiscovery,
  onOpenHumanSupport,
  onClearHistory,
}: KarvionAIHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isBusy = thinkingState === "thinking" || thinkingState === "processing" || thinkingState === "responding";
  const statusLabel = maintenanceMode ? "Maintenance" : isBusy ? "Checking..." : deskStatus.shortLabel;
  const statusColor = maintenanceMode
    ? "bg-amber-400"
    : isBusy
      ? "bg-[#89AACC]"
      : deskStatus.dotClass;

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen]);

  return (
    <header className="relative px-3.5 sm:px-4 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3 sm:pb-3.5 bg-[#090e18]/95 backdrop-blur-xl border-b border-white/[0.08] shrink-0">
      <div className="laser-divider absolute bottom-0 inset-x-0 pointer-events-none" aria-hidden="true" />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <KarvionBrandEmblem
            size={34}
            state={thinkingState}
            active={isBusy}
            reducedMotion={reducedMotion}
          />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <h2 className="font-tech text-[12.5px] sm:text-[13.5px] font-bold tracking-[0.03em] sm:tracking-[0.04em] text-white leading-none truncate">
                KARVION CONCIERGE
              </h2>
              <span
                className="inline-flex items-center justify-center gap-1.5 text-[10px] sm:text-[10.5px] font-medium text-slate-300 shrink-0 px-1.5 sm:px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.08]"
                title={statusLabel}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusColor}`} aria-hidden="true" />
                <span className="hidden sm:inline">{statusLabel}</span>
                <span className="sr-only sm:hidden">{statusLabel}</span>
              </span>
            </div>
            <p className="mt-1 text-[10.5px] sm:text-[11px] text-slate-400 truncate">
              {deskStatus.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0" ref={menuRef}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Concierge menu actions"
              aria-expanded={menuOpen}
              title="More options"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-56 rounded-xl bg-[#0b101b]/98 backdrop-blur-2xl border border-sky-400/20 shadow-[0_20px_50px_rgba(0,0,0,0.75)] p-1.5 z-50 text-xs text-slate-200"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onStartProjectDiscovery();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.06] text-left cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5 text-[#89AACC]" />
                  <span>Discuss a Project</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenHumanSupport();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.06] text-left cursor-pointer"
                >
                  <Headphones className="w-3.5 h-3.5 text-[#89AACC]" />
                  <span>Talk to Our Engineering Team</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onNewConversation();
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.06] text-left cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#89AACC]" />
                  <span>New conversation</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    navigator.clipboard?.writeText("admin@karviontechnologies.in").catch(() => {});
                    setCopiedEmail(true);
                    setTimeout(() => {
                      setCopiedEmail(false);
                      setMenuOpen(false);
                    }, 900);
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.06] text-left cursor-pointer"
                >
                  {copiedEmail ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#89AACC]" />
                  )}
                  <span>{copiedEmail ? "Email copied" : "Copy support email"}</span>
                </button>
                {hasMessages ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onClearHistory();
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[#C83B45]/15 text-red-300 text-left cursor-pointer border-t border-white/10 mt-1 pt-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear conversation</span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize concierge"
            title="Minimize"
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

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
            aria-label="Close concierge"
            title="Close (Esc)"
            className="inline-flex items-center justify-center min-w-[34px] min-h-[34px] sm:w-8 sm:h-8 sm:min-w-0 sm:min-h-0 rounded-lg bg-white/[0.04] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
