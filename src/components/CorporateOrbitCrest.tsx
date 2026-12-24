"use client";

import React from "react";

/**
 * Minimalist enterprise architectural crest featuring the official Karvion emblem
 * inside dual subtle telemetry orbital rings. Pure CSS + img, zero WebGL overhead,
 * and automatic `prefers-reduced-motion` support.
 */
export function CorporateOrbitCrest({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dimensions =
    size === "sm"
      ? "w-20 h-20 sm:w-24 sm:h-24"
      : size === "lg"
        ? "w-32 h-32 sm:w-40 sm:h-40"
        : "w-24 h-24 sm:w-32 sm:h-32";

  const emblemDimensions =
    size === "sm" ? "w-12 h-12" : size === "lg" ? "w-20 h-20" : "w-16 h-16";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative flex items-center justify-center ${dimensions} ${className}`}
    >
      <div
        className="absolute inset-0 rounded-full opacity-55 blur-xl"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(137, 170, 204, 0.28), rgba(78, 133, 191, 0.14) 55%, transparent 78%)",
        }}
      />

      <svg
        viewBox="0 0 160 160"
        className="absolute inset-0 w-full h-full animate-orbit-slow"
        fill="none"
      >
        <circle
          cx="80"
          cy="80"
          r="74"
          stroke="rgba(137, 170, 204, 0.25)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <circle cx="80" cy="6" r="2.5" fill="#89AACC" />
      </svg>

      <svg
        viewBox="0 0 160 160"
        className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] animate-orbit-reverse"
        fill="none"
      >
        <circle
          cx="80"
          cy="80"
          r="68"
          stroke="rgba(78, 133, 191, 0.22)"
          strokeWidth="1"
          strokeDasharray="16 12"
        />
      </svg>

      <div
        className={`relative z-10 ${emblemDimensions} rounded-full border border-white/15 bg-[#0a0a0a] shadow-[0_0_24px_rgba(78,133,191,0.28)] overflow-hidden flex items-center justify-center`}
      >
        <img
          src="/images/karvion-logo-sm.webp"
          alt="KARVION TECHNOLOGIES emblem"
          width={80}
          height={80}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
