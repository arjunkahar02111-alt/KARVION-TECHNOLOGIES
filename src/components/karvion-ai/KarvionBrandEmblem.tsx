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
}: KarvionBrandEmblemProps) {
  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 select-none rounded-lg border border-white/15 bg-[#111318] overflow-hidden"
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
