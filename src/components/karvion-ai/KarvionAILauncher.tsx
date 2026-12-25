"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";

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
  reducedMotion,
  onOpen,
}: KarvionAILauncherProps) {
  const [hovered, setHovered] = useState(false);

  const isLeft = position === "bottom-left";
  const bottomClass = cookieBannerVisible
    ? "bottom-[calc(env(safe-area-inset-bottom)+11rem)] sm:bottom-16"
    : "bottom-[max(4rem,calc(env(safe-area-inset-bottom)+3.75rem))] sm:bottom-6";

  const paddingClass =
    size === "compact"
      ? "pl-2 pr-3.5 py-2"
      : size === "large"
        ? "pl-2.5 pr-4 py-2.5"
        : "pl-2 pr-4 py-2";

  return (
    <div className={`fixed ${bottomClass} ${isLeft ? "left-4" : "right-4"} z-40`}>
      {/* Restrained Tooltip on hover/focus */}
      {hovered ? (
        <div
          role="tooltip"
          className={`hidden sm:block absolute bottom-full mb-2.5 ${
            isLeft ? "left-0" : "right-0"
          } px-3 py-1.5 rounded-lg bg-[#0B1424] border border-[#202B3B] text-[11px] font-medium text-white whitespace-nowrap shadow-[0_12px_32px_rgba(0,0,0,0.6)] pointer-events-none`}
        >
          Meet <span className="text-[#00C8FF] font-semibold">{assistantName}</span>
        </div>
      ) : null}

      <motion.button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.94 }}
        whileHover={reducedMotion ? undefined : { y: -2 }}
        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        aria-label={`Open ${assistantName} Intelligent Corporate Concierge`}
        className={`group relative inline-flex items-center gap-2.5 rounded-full bg-[#080D16]/95 border ${
          hovered ? "border-[#087CFF]" : "border-[#202B3B]"
        } ${paddingClass} text-left text-white shadow-[0_18px_42px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl cursor-pointer transition-colors min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087CFF]`}
      >
        <span className="relative inline-flex items-center justify-center">
          <KarvionBrandEmblem
            size={size === "compact" ? 30 : size === "large" ? 36 : 32}
            state={hasUnreadHint ? "processing" : "idle"}
            active={hovered || hasUnreadHint}
            reducedMotion={reducedMotion}
          />
          {showAvailabilityDot ? (
            <span
              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#080D16] ${
                maintenanceMode ? "bg-amber-400" : hasUnreadHint ? "bg-[#00C8FF]" : "bg-[#16865B]"
              }`}
            />
          ) : null}
        </span>

        <span className="flex flex-col leading-tight">
          <span className="text-[12.5px] font-semibold tracking-tight text-white">
            {assistantName}
          </span>
          <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.12em] text-[#C8D1DC]">
            {maintenanceMode ? "Maintenance" : "Concierge"}
          </span>
        </span>
      </motion.button>
    </div>
  );
}
