"use client";

import React from "react";
import type { AiThinkingState } from "@/components/karvion-ai/types";

interface KarvionBrandEmblemProps {
  size?: number;
  state?: AiThinkingState;
  active?: boolean;
  reducedMotion?: boolean;
}

export function KarvionBrandEmblem({
  size = 32,
  state = "idle",
  active = false,
  reducedMotion = false,
}: KarvionBrandEmblemProps) {
  const isBusy =
    !reducedMotion &&
    active &&
    (state === "thinking" || state === "processing" || state === "responding");

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 select-none rounded-full border border-white/15 bg-[#12141a] overflow-hidden shadow-sm ${
        isBusy ? "ring-2 ring-[#89AACC]/45 transition-shadow" : ""
      }`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <img
        src="/images/karvion-logo-xs.webp"
        alt="KARVION TECHNOLOGIES emblem"
        width={size}
        height={size}
        className="w-full h-full object-cover"
      />
    </span>
  );
}
