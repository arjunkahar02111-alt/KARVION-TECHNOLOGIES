"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Headphones, X } from "lucide-react";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import type { SupportDeskStatus } from "@/components/karvion-ai/supportStatus";

interface KarvionAILauncherProps {
  assistantName: string;
  position: "bottom-right" | "bottom-left";
  size: "compact" | "standard" | "large";
  showAvailabilityDot: boolean;
  hasUnreadHint: boolean;
  showIntroBanner: boolean;
  deskStatus: SupportDeskStatus;
  cookieBannerVisible: boolean;
  maintenanceMode: boolean;
  reducedMotion: boolean;
  onDismissIntro: () => void;
  onOpen: () => void;
}

export function KarvionAILauncher({
  assistantName,
  position,
  size,
  showAvailabilityDot,
  hasUnreadHint,
  showIntroBanner,
  deskStatus,
  cookieBannerVisible,
  maintenanceMode,
  reducedMotion,
  onDismissIntro,
  onOpen,
}: KarvionAILauncherProps) {
  const [hovered, setHovered] = useState(false);

  const isLeft = position === "bottom-left";
  const bottomClass = cookieBannerVisible
    ? "bottom-[calc(env(safe-area-inset-bottom)+7.25rem)] sm:bottom-5"
    : "bottom-[max(1rem,calc(env(safe-area-inset-bottom)+1rem))] sm:bottom-5";

  const paddingClass =
    size === "compact"
      ? "p-2 sm:pl-2 sm:pr-3.5 sm:py-1.5"
      : size === "large"
        ? "p-2.5 sm:pl-2.5 sm:pr-4.5 sm:py-2"
        : "p-2 sm:pl-2 sm:pr-4 sm:py-2";

  return (
    <div className={`fixed ${bottomClass} ${isLeft ? "left-4" : "right-4"} z-40 flex flex-col ${isLeft ? "items-start" : "items-end"} gap-2`}>
      {/* Non-intrusive one-time intro greeting */}
      <AnimatePresence>
        {showIntroBanner && !hovered ? (
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="hidden sm:flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-[#12141a]/95 border border-white/15 shadow-xl text-xs text-neutral-200 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={onOpen}
              className="text-left hover:text-white cursor-pointer font-medium"
            >
              Need engineering assistance?
            </button>
            <button
              type="button"
              onClick={onDismissIntro}
              aria-label="Dismiss support prompt"
              className="p-0.5 rounded text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {hovered ? (
        <div
          role="tooltip"
          className={`hidden sm:block absolute bottom-full mb-2.5 ${
            isLeft ? "left-0" : "right-0"
          } px-3 py-1.5 rounded-lg bg-[#14161c] border border-white/15 text-[11.5px] font-medium text-neutral-200 whitespace-nowrap shadow-xl pointer-events-none`}
        >
          Need engineering assistance?
        </div>
      ) : null}

      <motion.button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
        whileHover={reducedMotion ? undefined : { y: -2 }}
        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        aria-label={`Open KARVION AI CONCIERGE (${assistantName})`}
        className={`group relative inline-flex items-center gap-2.5 rounded-full bg-[#12141a]/95 border ${
          hovered ? "border-[#89AACC]/60" : "border-white/15"
        } ${paddingClass} text-left text-white shadow-[0_14px_34px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl cursor-pointer transition-colors min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]`}
      >
        <span className="relative inline-flex items-center justify-center">
          <KarvionBrandEmblem
            size={size === "compact" ? 28 : size === "large" ? 34 : 30}
            state={hasUnreadHint ? "processing" : "idle"}
            active={hovered || hasUnreadHint}
            reducedMotion={reducedMotion}
          />
          {showAvailabilityDot ? (
            <span
              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#12141a] ${
                hasUnreadHint ? "bg-[#89AACC]" : deskStatus.dotClass
              }`}
            />
          ) : null}
        </span>

        <span className="hidden sm:flex items-center gap-2">
          <span className="text-[13px] font-medium tracking-tight text-white">
            {maintenanceMode ? "Support (Maintenance)" : "AI Concierge"}
          </span>
          <Headphones className="w-3.5 h-3.5 text-[#89AACC] opacity-85 group-hover:opacity-100 transition-opacity" />
        </span>
      </motion.button>
    </div>
  );
}
