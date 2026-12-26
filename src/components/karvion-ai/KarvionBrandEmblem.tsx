"use client";

import React from "react";
import type { AiThinkingState } from "@/components/karvion-ai/types";

interface KarvionBrandEmblemProps {
  size?: number;
  state?: AiThinkingState;
  active?: boolean;
  reducedMotion?: boolean;
}

/**
 * Proprietary KARVION AI emblem featuring the geometric K core with restrained concentric signal rings.
 * Animations remain subtle and pause completely when inactive or when reduced-motion is preferred.
 */
export function KarvionBrandEmblem({
  size = 36,
  state = "idle",
  active = false,
  reducedMotion = false,
}: KarvionBrandEmblemProps) {
  const isAnimating = !reducedMotion && active && (state === "thinking" || state === "processing" || state === "responding");
  const ringOpacity = state === "idle" ? 0.35 : state === "complete" ? 0.55 : 0.9;

  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 select-none"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block"
      >
        <defs>
          <linearGradient id="karvionEmblemRing" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#087CFF" />
            <stop offset="100%" stopColor="#00C8FF" />
          </linearGradient>
        </defs>

        {/* Outer technical orbital track */}
        <circle
          cx="20"
          cy="20"
          r="18"
          stroke="#202B3B"
          strokeWidth="1.25"
        />

        {/* Animated concentric signal arc (restrained rotation only while active) */}
        <circle
          cx="20"
          cy="20"
          r="18"
          stroke="url(#karvionEmblemRing)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={state === "processing" ? "28 85" : "18 95"}
          opacity={ringOpacity}
          className={isAnimating ? "origin-center animate-[spin_2.8s_linear_infinite]" : ""}
        />

        {/* Inner core housing */}
        <circle
          cx="20"
          cy="20"
          r="13.5"
          fill="#0B1424"
          stroke="#202B3B"
          strokeWidth="1"
        />

        {/* Official geometric KARVION monogram */}
        <path
          d="M15.2 13.5V26.5M15.2 20L22.8 13.5M18.4 17.5L24.2 26.5"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Cyan telemetry node */}
        <circle
          cx="25.2"
          cy="13.8"
          r="1.7"
          fill={state === "processing" || state === "thinking" ? "#00C8FF" : "#087CFF"}
        />
      </svg>
    </span>
  );
}
