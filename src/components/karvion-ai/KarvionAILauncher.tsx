"use client";

import React from "react";
import { MessageSquare } from "lucide-react";

interface KarvionAILauncherProps {
  assistantName: string;
  position: "bottom-right" | "bottom-left";
  size: "compact" | "standard" | "large";
  showAvailabilityDot: boolean;
  hasUnreadHint: boolean;
  cookieBannerVisible: boolean;
  maintenanceMode: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
}

export function KarvionAILauncher({
  assistantName,
  position,
  size,
  showAvailabilityDot,
  hasUnreadHint,
  cookieBannerVisible,
  maintenanceMode,
  onOpen,
}: KarvionAILauncherProps) {
  const isLeft = position === "bottom-left";
  const bottomClass = cookieBannerVisible
    ? "bottom-[calc(env(safe-area-inset-bottom)+11rem)] sm:bottom-16"
    : "bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:bottom-6";

  const paddingClass =
    size === "compact"
      ? "px-3.5 py-2"
      : size === "large"
        ? "px-4.5 py-2.5"
        : "px-4 py-2.5";

  return (
    <div className={`fixed ${bottomClass} ${isLeft ? "left-4" : "right-4"} z-40`}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open ${assistantName} help and project scope desk`}
        className={`inline-flex items-center gap-2.5 rounded-full bg-[#151821] border border-white/15 hover:border-white/30 hover:bg-[#1a1e29] ${paddingClass} text-left text-white shadow-xl cursor-pointer transition-colors min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa]`}
      >
        <span className="relative inline-flex items-center justify-center">
          <MessageSquare className="w-4 h-4 text-[#93c5fd]" />
          {showAvailabilityDot ? (
            <span
              className={`absolute -top-1 -right-1 w-2 h-2 rounded-full border border-[#151821] ${
                maintenanceMode ? "bg-amber-400" : hasUnreadHint ? "bg-[#60a5fa]" : "bg-emerald-400"
              }`}
            />
          ) : null}
        </span>

        <span className="text-xs font-semibold tracking-tight text-white">
          {maintenanceMode ? "Help (Maintenance)" : "Ask Karvion"}
        </span>
      </button>
    </div>
  );
}
