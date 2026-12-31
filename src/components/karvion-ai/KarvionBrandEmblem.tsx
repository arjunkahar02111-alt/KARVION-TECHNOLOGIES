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
      className="relative inline-flex items-center justify-center shrink-0 select-none rounded-full"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {isBusy ? (
        <span
          className="pointer-events-none absolute -inset-[2px] rounded-full animate-spin"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(125,211,252,0.92) 95deg, transparent 190deg)",
            WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
            padding: "1.5px",
            animationDuration: "1.6s",
          }}
        />
      ) : null}
      <span
        className={`relative inline-flex items-center justify-center w-full h-full rounded-full border ${
          isBusy ? "border-sky-300/60" : "border-white/20"
        } bg-[#06080d] overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition-colors`}
      >
        <img
          src="/images/karvion-logo-xs.webp"
          alt="KARVION TECHNOLOGIES emblem"
          width={size}
          height={size}
          className="w-full h-full object-cover"
        />
      </span>
    </span>
  );
}
