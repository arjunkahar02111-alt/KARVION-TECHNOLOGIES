"use client";

import React, { useEffect, useRef } from "react";

/**
 * Dual-layer optical cursor studio light (ambient wide glow + crisp focused spotlight).
 * Automatically sleeps when converged (0% idle CPU) and disables on touch/reduced-motion.
 */
export function CursorAura() {
  const wideRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let raf = 0;
    let tx = -500;
    let ty = -500;
    let wx = -500;
    let wy = -500;
    let sx = -500;
    let sy = -500;

    const tick = () => {
      raf = 0;
      const wdx = tx - wx;
      const wdy = ty - wy;
      const sdx = tx - sx;
      const sdy = ty - sy;
      wx += wdx * 0.11;
      wy += wdy * 0.11;
      sx += sdx * 0.28;
      sy += sdy * 0.28;
      if (wideRef.current) {
        wideRef.current.style.transform = `translate3d(${(wx - 240).toFixed(1)}px, ${(wy - 240).toFixed(1)}px, 0)`;
      }
      if (spotRef.current) {
        spotRef.current.style.transform = `translate3d(${(sx - 110).toFixed(1)}px, ${(sy - 110).toFixed(1)}px, 0)`;
      }
      if (
        Math.abs(wdx) > 0.35 ||
        Math.abs(wdy) > 0.35 ||
        Math.abs(sdx) > 0.35 ||
        Math.abs(sdy) > 0.35
      ) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (wx < -400) {
        wx = tx;
        wy = ty;
        sx = tx;
        sy = ty;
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
    <>
      <div
        ref={wideRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[480px] h-[480px] rounded-full pointer-events-none z-[4] hidden lg:block opacity-30 blur-[100px]"
        style={{
          transform: "translate3d(-500px, -500px, 0)",
          background:
            "radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(59,130,246,0.09) 42%, transparent 72%)",
        }}
      />
      <div
        ref={spotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-[220px] h-[220px] rounded-full pointer-events-none z-[5] hidden lg:block opacity-35 blur-[42px]"
        style={{
          transform: "translate3d(-500px, -500px, 0)",
          background:
            "radial-gradient(circle, rgba(224,242,254,0.2) 0%, rgba(125,211,252,0.08) 45%, transparent 72%)",
        }}
      />
    </>
  );
}
