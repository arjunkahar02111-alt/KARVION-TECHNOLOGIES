"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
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
  deskStatus,
  cookieBannerVisible,
  maintenanceMode,
  reducedMotion,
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
    <div
      className={`fixed ${bottomClass} ${
        isLeft ? "left-4" : "right-4"
      } z-40 flex flex-col ${isLeft ? "items-start" : "items-end"} gap-2`}
    >
      <AnimatePresence>
        {hovered ? (
          <motion.div
            role="tooltip"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`hidden sm:block absolute bottom-full mb-2.5 ${
              isLeft ? "left-0" : "right-0"
            } px-3 py-1.5 rounded-lg bg-[#090e18]/95 border border-sky-400/30 text-[11.5px] font-medium text-slate-100 whitespace-nowrap shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-xl pointer-events-none`}
          >
            Ask Karvion Engineering
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={onOpen}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.95 }}
        whileHover={reducedMotion ? undefined : { y: -3, scale: 1.02 }}
        whileTap={reducedMotion ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        aria-label={`Open KARVION CONCIERGE (${assistantName})`}
        className={`group relative overflow-hidden inline-flex items-center gap-2.5 rounded-full bg-[#080c14]/92 border ${
          hovered ? "border-sky-300/60" : "border-white/[0.16]"
        } ${paddingClass} text-left text-white shadow-[0_18px_44px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl cursor-pointer transition-colors min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-sky-500/[0.06] via-transparent to-white/[0.07] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        />

        <span className="relative inline-flex items-center justify-center z-10">
          <KarvionBrandEmblem
            size={size === "compact" ? 28 : size === "large" ? 34 : 30}
            state={hasUnreadHint ? "processing" : "idle"}
            active={hovered || hasUnreadHint}
            reducedMotion={reducedMotion}
          />
          {showAvailabilityDot ? (
            <span
              className={`absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#080c14] ${
                hasUnreadHint ? "bg-sky-300" : deskStatus.dotClass
              }`}
            />
          ) : null}
        </span>

        <span className="relative z-10 hidden sm:flex items-center gap-1.5">
          <span className="font-tech text-[13px] font-semibold tracking-tight text-white">
            {maintenanceMode ? "Support" : "Concierge"}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 text-sky-300 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </motion.button>
    </div>
  );
}
