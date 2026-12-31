"use client";

import React, { useEffect, useRef } from "react";

export type CanvasThemeId = "cyber-mesh" | "quantum-matrix" | "cobalt-wave" | "solar-obsidian";

const THEME_PALETTES: Record<
  CanvasThemeId,
  {
    node: string;
    line: string;
    gridDot: string;
    gridHighlight: string;
    glowA: string;
    glowB: string;
    pulse: string;
  }
> = {
  "cyber-mesh": {
    node: "rgba(168, 198, 229, 0.55)",
    line: "rgba(137, 170, 204, 0.14)",
    gridDot: "rgba(255, 255, 255, 0.055)",
    gridHighlight: "rgba(137, 170, 204, 0.34)",
    glowA: "rgba(137, 170, 204, 0.11)",
    glowB: "rgba(78, 133, 191, 0.08)",
    pulse: "rgba(186, 220, 255, 0.85)",
  },
  "quantum-matrix": {
    node: "rgba(110, 231, 183, 0.52)",
    line: "rgba(52, 211, 153, 0.13)",
    gridDot: "rgba(255, 255, 255, 0.05)",
    gridHighlight: "rgba(52, 211, 153, 0.32)",
    glowA: "rgba(52, 211, 153, 0.10)",
    glowB: "rgba(16, 185, 129, 0.07)",
    pulse: "rgba(167, 243, 208, 0.85)",
  },
  "cobalt-wave": {
    node: "rgba(147, 197, 253, 0.55)",
    line: "rgba(129, 140, 248, 0.14)",
    gridDot: "rgba(255, 255, 255, 0.055)",
    gridHighlight: "rgba(129, 140, 248, 0.34)",
    glowA: "rgba(129, 140, 248, 0.11)",
    glowB: "rgba(59, 130, 246, 0.08)",
    pulse: "rgba(191, 219, 254, 0.85)",
  },
  "solar-obsidian": {
    node: "rgba(253, 230, 138, 0.50)",
    line: "rgba(251, 191, 36, 0.13)",
    gridDot: "rgba(255, 255, 255, 0.05)",
    gridHighlight: "rgba(251, 191, 36, 0.30)",
    glowA: "rgba(251, 191, 36, 0.09)",
    glowB: "rgba(137, 170, 204, 0.07)",
    pulse: "rgba(254, 243, 199, 0.85)",
  },
};

export function CyberMeshCanvas({ theme = "cyber-mesh" }: { theme?: CanvasThemeId }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<CanvasThemeId>(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;
    let isCompact = width < 768;
    let dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2);

    const resizeCanvas = () => {
      if (!canvas) return;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      isCompact = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    const nodeCount = Math.min(34, Math.max(18, Math.floor((width * height) / 42000)));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.1 + 1.1,
    }));

    const pulses: Array<{ a: number; b: number; t: number; speed: number }> = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      mouse.tx = e.clientX - rect.left;
      mouse.ty = e.clientY - rect.top;
      if (mouse.x < -1000) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
    };
    const onLeave = () => {
      mouse.tx = -9999;
      mouse.ty = -9999;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    let raf = 0;
    let tick = 0;
    let lastFrameMs = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;

    const drawFrame = (now = 0) => {
      raf = 0;
      if (!reduceMotion && (!isVisible || !isTabVisible)) return;
      const minFrameMs = isCompact ? 32 : 15;
      if (!reduceMotion && lastFrameMs !== 0 && now - lastFrameMs < minFrameMs) {
        raf = requestAnimationFrame(drawFrame);
        return;
      }
      lastFrameMs = now;
      tick += 0.012;
      const pal = THEME_PALETTES[themeRef.current] || THEME_PALETTES["cyber-mesh"];
      ctx.clearRect(0, 0, width, height);

      if (mouse.tx > -1000) {
        mouse.x += (mouse.tx - mouse.x) * 0.12;
        mouse.y += (mouse.ty - mouse.y) * 0.12;
      } else {
        mouse.x = -9999;
        mouse.y = -9999;
      }

      // 1. Minimalist slow-breathing ambient light fields
      const gx1 = width * (0.28 + Math.sin(tick * 0.7) * 0.06);
      const gy1 = height * (0.34 + Math.cos(tick * 0.5) * 0.06);
      const g1 = ctx.createRadialGradient(gx1, gy1, 0, gx1, gy1, Math.max(width, height) * 0.48);
      g1.addColorStop(0, pal.glowA);
      g1.addColorStop(1, "rgba(10, 10, 10, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const gx2 = width * (0.74 + Math.cos(tick * 0.6) * 0.05);
      const gy2 = height * (0.62 + Math.sin(tick * 0.45) * 0.05);
      const g2 = ctx.createRadialGradient(gx2, gy2, 0, gx2, gy2, Math.max(width, height) * 0.42);
      g2.addColorStop(0, pal.glowB);
      g2.addColorStop(1, "rgba(10, 10, 10, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // 2. Crisp architectural dot matrix with subtle cursor illumination
      const spacing = isCompact ? 56 : 44;
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r++) {
        const y = offsetY + r * spacing;
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * spacing;
          const dm = mouse.x > -1000 ? Math.hypot(mouse.x - x, mouse.y - y) : 9999;
          if (dm < 170) {
            const intensity = 1 - dm / 170;
            ctx.fillStyle = pal.gridHighlight;
            ctx.globalAlpha = 0.25 + intensity * 0.75;
            ctx.fillRect(x - 0.85, y - 0.85, 1.7, 1.7);
            ctx.globalAlpha = 1;
          } else {
            ctx.fillStyle = pal.gridDot;
            ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
          }
        }
      }

      // 3. Calm drifting geometric constellation with hairline links & cursor-reactive node halos
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduceMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 165) {
            ctx.beginPath();
            ctx.strokeStyle = pal.line;
            ctx.globalAlpha = 1 - dist / 165;
            ctx.lineWidth = 0.8;
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
            ctx.globalAlpha = 1;

            if (!reduceMotion && pulses.length < 6 && Math.random() < 0.002) {
              pulses.push({ a: i, b: j, t: 0, speed: 0.011 + Math.random() * 0.012 });
            }
          }
        }

        const cursorDist = mouse.x > -1000 ? Math.hypot(mouse.x - n.x, mouse.y - n.y) : 9999;
        if (cursorDist < 150) {
          const prox = 1 - cursorDist / 150;
          ctx.beginPath();
          ctx.strokeStyle = pal.gridHighlight;
          ctx.globalAlpha = prox * 0.45;
          ctx.lineWidth = 1;
          ctx.arc(n.x, n.y, n.r + 4 + prox * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.fillStyle = pal.node;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Minimal single-point signal pulses with soft arrival halo
      for (let pIdx = pulses.length - 1; pIdx >= 0; pIdx--) {
        const pk = pulses[pIdx];
        const a = nodes[pk.a];
        const b = nodes[pk.b];
        pk.t += pk.speed;
        if (pk.t >= 1 || Math.hypot(a.x - b.x, a.y - b.y) > 180) {
          pulses.splice(pIdx, 1);
          continue;
        }
        const px = a.x + (b.x - a.x) * pk.t;
        const py = a.y + (b.y - a.y) * pk.t;
        ctx.beginPath();
        ctx.fillStyle = pal.glowA;
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = pal.pulse;
        ctx.arc(px, py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const startLoop = () => {
      if (!reduceMotion && isVisible && isTabVisible && raf === 0) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { rootMargin: "100px", threshold: 0.01 }
    );
    observer.observe(canvas);

    if (reduceMotion) {
      drawFrame(0);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[1] opacity-90"
    />
  );
}
