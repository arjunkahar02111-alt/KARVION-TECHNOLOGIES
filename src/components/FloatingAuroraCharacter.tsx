"use client";

import React from "react";

/**
 * Minimalist floating head-only 3D-inspired aurora character.
 * Pure CSS + vector SVG implementation for zero WebGL overhead, soft foggy edges,
 * flowing cyan/violet/soft-blue aurora gradients adapted for dark-obsidian surfaces,
 * and automatic `prefers-reduced-motion` support.
 */
export function FloatingAuroraCharacter({
  className = "",
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const dimensions =
    size === "sm"
      ? "w-24 h-24 sm:w-28 sm:h-28"
      : size === "lg"
        ? "w-36 h-36 sm:w-44 sm:h-44"
        : "w-28 h-28 sm:w-36 sm:h-36";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none relative flex items-center justify-center ${dimensions} ${className}`}
    >
      {/* Diffused outer atmospheric halo */}
      <div
        className="aurora-orb-glow absolute -inset-5 rounded-full blur-2xl opacity-90"
        style={{
          background:
            "radial-gradient(circle at 38% 35%, rgba(6, 182, 212, 0.45), rgba(139, 92, 246, 0.36) 48%, rgba(137, 170, 204, 0.2) 72%, transparent 88%)",
        }}
      />

      {/* Floating spherical head */}
      <div className="aurora-orb-float relative w-full h-full rounded-full flex items-center justify-center">
        {/* Soft translucent aurora sphere */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 30% 26%, rgba(165, 243, 252, 0.62) 0%, rgba(34, 211, 238, 0.46) 28%, rgba(139, 92, 246, 0.42) 58%, rgba(30, 41, 59, 0.65) 86%, transparent 100%)",
            boxShadow:
              "inset 0 0 28px rgba(165, 243, 252, 0.48), inset -10px -12px 28px rgba(139, 92, 246, 0.4), 0 0 42px rgba(6, 182, 212, 0.32)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            maskImage: "radial-gradient(circle, black 64%, rgba(0,0,0,0.5) 84%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(circle, black 64%, rgba(0,0,0,0.5) 84%, transparent 100%)",
          }}
        />

        {/* Rotating inner aurora gradient */}
        <div
          className="aurora-swirl absolute inset-2 rounded-full opacity-85 blur-[3px]"
          style={{
            background:
              "conic-gradient(from 120deg at 50% 45%, rgba(6, 182, 212, 0.55), rgba(139, 92, 246, 0.52), rgba(137, 170, 204, 0.45), rgba(6, 182, 212, 0.55))",
            maskImage: "radial-gradient(circle, black 58%, transparent 94%)",
            WebkitMaskImage: "radial-gradient(circle, black 58%, transparent 94%)",
          }}
        />

        {/* Specular 3D rim highlight */}
        <div
          className="absolute top-[15%] left-[21%] w-[34%] h-[19%] rounded-full blur-[4px] opacity-75 -rotate-12"
          style={{
            background: "radial-gradient(ellipse at center, rgba(255,255,255,0.78), transparent 75%)",
          }}
        />

        {/* Clean geometric white vector facial features */}
        <svg
          viewBox="0 0 120 120"
          className="relative z-10 w-[74%] h-[74%] drop-shadow-[0_0_10px_rgba(255,255,255,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* High, curved Notion-style eyebrows */}
          <path
            d="M31 38.5C35.5 32.5 44 32.5 48.5 38"
            stroke="rgba(255,255,255,0.96)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M71.5 38C76 32.5 84.5 32.5 89 38.5"
            stroke="rgba(255,255,255,0.96)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />

          {/* Simple dot eyes */}
          <circle cx="40" cy="51.5" r="3.2" fill="rgba(255,255,255,0.98)" />
          <circle cx="80" cy="51.5" r="3.2" fill="rgba(255,255,255,0.98)" />

          {/* Distinctive L-shaped geometric nose */}
          <path
            d="M60 46.5V67C60 68.5 61.2 69.5 62.7 69.5H68"
            stroke="rgba(255,255,255,0.96)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Calm, neutral expression */}
          <path
            d="M52 82C56.8 83.8 63.2 83.8 68 82"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
