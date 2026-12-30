"use client";

import React, { useRef } from "react";

/**
 * Subtle magnetic cursor attraction wrapper for desktop pointers.
 * Mutates DOM transform directly inside rAF for silky 120fps physics with zero React re-renders.
 * Respects `prefers-reduced-motion` and coarse touch pointers gracefully.
 */
export function MagneticWrap({
  children,
  strength = 0.22,
  maxOffset = 6,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  maxOffset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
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
      const dx = (clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (clientY - (rect.top + rect.height / 2)) * strength;
      const cx = Math.max(-maxOffset, Math.min(maxOffset, dx));
      const cy = Math.max(-maxOffset, Math.min(maxOffset, dy));
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
    });
  };

  const onLeave = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (ref.current) {
      ref.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        transform: "translate3d(0px, 0px, 0)",
        transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={`inline-flex will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
