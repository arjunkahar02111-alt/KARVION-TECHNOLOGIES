"use client";

import React, { useEffect, useRef } from "react";

export type CanvasThemeId = "cyber-mesh" | "quantum-matrix" | "cobalt-wave" | "solar-obsidian";

const THEME_PALETTES: Record<
  CanvasThemeId,
  { node: string; line: string; packet: string; cursor: string }
> = {
  "cyber-mesh": {
    node: "rgba(137, 170, 204, 0.78)",
    line: "rgba(137, 170, 204, 0.20)",
    packet: "#a8d8ff",
    cursor: "rgba(137, 170, 204, 0.42)",
  },
  "quantum-matrix": {
    node: "rgba(52, 211, 153, 0.78)",
    line: "rgba(52, 211, 153, 0.18)",
    packet: "#6ee7b7",
    cursor: "rgba(52, 211, 153, 0.40)",
  },
  "cobalt-wave": {
    node: "rgba(129, 140, 248, 0.80)",
    line: "rgba(96, 165, 250, 0.22)",
    packet: "#93c5fd",
    cursor: "rgba(129, 140, 248, 0.44)",
  },
  "solar-obsidian": {
    node: "rgba(251, 191, 36, 0.75)",
    line: "rgba(137, 170, 204, 0.22)",
    packet: "#fde68a",
    cursor: "rgba(251, 191, 36, 0.36)",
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
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", onResize);

    const nodeCount = Math.min(54, Math.max(26, Math.floor((width * height) / 24000)));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: Math.random() * 1.6 + 1.2,
    }));

    const packets: Array<{ a: number; b: number; t: number; speed: number }> = [];
    const mouse = { x: -9999, y: -9999 };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    let raf = 0;

    const drawFrame = () => {
      const pal = THEME_PALETTES[themeRef.current] || THEME_PALETTES["cyber-mesh"];
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!reduceMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          const dxm = mouse.x - n.x;
          const dym = mouse.y - n.y;
          const dm = Math.hypot(dxm, dym);
          if (dm < 170 && dm > 1) {
            n.x += (dxm / dm) * 0.32;
            n.y += (dym / dm) * 0.32;
          }
        }

        // Draw cursor link
        const cm = Math.hypot(mouse.x - n.x, mouse.y - n.y);
        if (cm < 185) {
          ctx.beginPath();
          ctx.strokeStyle = pal.cursor;
          ctx.lineWidth = (1 - cm / 185) * 1.4;
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        // Connect neighboring nodes
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < 145) {
            ctx.beginPath();
            ctx.strokeStyle = pal.line;
            ctx.globalAlpha = 1 - dist / 145;
            ctx.lineWidth = 1;
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
            ctx.globalAlpha = 1;

            if (!reduceMotion && packets.length < 10 && Math.random() < 0.0025) {
              packets.push({ a: i, b: j, t: 0, speed: 0.015 + Math.random() * 0.02 });
            }
          }
        }

        // Draw node
        ctx.beginPath();
        ctx.fillStyle = pal.node;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw animated data packets traveling across edges
      for (let pIdx = packets.length - 1; pIdx >= 0; pIdx--) {
        const pk = packets[pIdx];
        const a = nodes[pk.a];
        const b = nodes[pk.b];
        pk.t += pk.speed;
        if (pk.t >= 1 || Math.hypot(a.x - b.x, a.y - b.y) > 170) {
          packets.splice(pIdx, 1);
          continue;
        }
        const px = a.x + (b.x - a.x) * pk.t;
        const py = a.y + (b.y - a.y) * pk.t;
        ctx.beginPath();
        ctx.fillStyle = pal.packet;
        ctx.shadowColor = pal.packet;
        ctx.shadowBlur = 10;
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      if (!reduceMotion) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-[1] opacity-85"
    />
  );
}
