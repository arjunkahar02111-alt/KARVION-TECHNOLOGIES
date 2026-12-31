"use client";

import React, { useRef } from "react";

/**
 * Zero-re-render GPU 3D tilt card with dual-layer pointer-tracked specular glare
 * and a razor-thin masked border rim highlight (VisionOS / Linear Pro style).
 * Mutates DOM transforms & styles inside rAF for silky 120fps motion.
 */
export function SpotlightTiltCard({
  children,
  className = "",
  maxTilt = 4.5,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));
      const rx = (0.5 - py) * maxTilt * 2;
      const ry = (px - 0.5) * maxTilt * 2;
      el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.016,1.016,1.016)`;
      const gx = (px * 100).toFixed(1);
      const gy = (py * 100).toFixed(1);
      if (glareRef.current) {
        glareRef.current.style.opacity = "1";
        glareRef.current.style.background = `radial-gradient(300px circle at ${gx}% ${gy}%, rgba(186,230,253,0.13), rgba(56,189,248,0.03) 42%, transparent 68%)`;
      }
      if (rimRef.current) {
        rimRef.current.style.opacity = "1";
        rimRef.current.style.background = `radial-gradient(240px circle at ${gx}% ${gy}%, rgba(186,230,253,0.72), rgba(56,189,248,0.22) 38%, transparent 72%)`;
      }
    });
  };

  const onLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (ref.current) {
      ref.current.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)";
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = "0";
    }
    if (rimRef.current) {
      rimRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        transform: "perspective(1100px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)",
        transformStyle: "preserve-3d",
        transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`relative rounded-2xl will-change-transform active:scale-[0.992] ${className}`}
    >
      {/* Inner surface specular sheen */}
      <div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-20 transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {/* Razor-thin masked specular border rim */}
      <div
        ref={rimRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-20 p-px transition-opacity duration-300"
        style={{
          opacity: 0,
          WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      {children}
    </div>
  );
}
