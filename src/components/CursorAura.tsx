"use client";

import React, { useEffect, useRef } from "react";

/**
 * Ambient pointer-following light aura that automatically sleeps when converged (0% idle CPU).
 */
export function CursorAura() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let raf = 0;
    let tx = -500;
    let ty = -500;
    let cx = -500;
    let cy = -500;

    const tick = () => {
      raf = 0;
      const dx = tx - cx;
      const dy = ty - cy;
      cx += dx * 0.16;
      cy += dy * 0.16;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${(cx - 210).toFixed(1)}px, ${(cy - 210).toFixed(1)}px, 0)`;
      }
      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (cx < -400) {
        cx = tx;
        cy = ty;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed top-0 left-0 w-[420px] h-[420px] rounded-full pointer-events-none z-[5] hidden lg:block opacity-28 blur-[95px]"
      style={{
        transform: "translate3d(-500px, -500px, 0)",
        background:
          "radial-gradient(circle, rgba(96,165,250,0.24) 0%, rgba(56,189,248,0.09) 45%, transparent 72%)",
      }}
    />
  );
}
