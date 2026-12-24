"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Mesh, Renderer } from "ogl";

export type RaysOrigin =
  | "top-center"
  | "top-left"
  | "top-right"
  | "bottom-center"
  | "left"
  | "right";

export interface LightRaysProps {
  raysOrigin?: RaysOrigin;
  raysColor?: string;
  raysSpeed?: number;
  lightSpread?: number;
  rayLength?: number;
  pulsating?: boolean;
  fadeDistance?: number;
  saturation?: number;
  followMouse?: boolean;
  mouseInfluence?: number;
  noiseAmount?: number;
  distortion?: number;
  className?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return [0.54, 0.67, 0.8];
  return [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255];
}

function getAnchorAndDir(
  origin: RaysOrigin,
  w: number,
  h: number
): { anchor: [number, number]; dir: [number, number] } {
  const outside = 0.2;
  switch (origin) {
    case "top-left":
      return { anchor: [0, -outside * h], dir: [0, 1] };
    case "top-right":
      return { anchor: [w, -outside * h], dir: [0, 1] };
    case "left":
      return { anchor: [-outside * w, 0.5 * h], dir: [1, 0] };
    case "right":
      return { anchor: [(1 + outside) * w, 0.5 * h], dir: [-1, 0] };
    case "bottom-center":
      return { anchor: [0.5 * w, (1 + outside) * h], dir: [0, -1] };
    case "top-center":
    default:
      return { anchor: [0.5 * w, -outside * h], dir: [0, 1] };
  }
}

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform float iTime;
uniform vec2  iResolution;
uniform vec2  rayPos;
uniform vec2  rayDir;
uniform vec3  raysColor;
uniform float raysSpeed;
uniform float lightSpread;
uniform float rayLength;
uniform float pulsating;
uniform float fadeDistance;
uniform float saturation;
uniform vec2  mousePos;
uniform float mouseInfluence;
uniform float noiseAmount;
uniform float distortion;

varying vec2 vUv;

float noise(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

float rayStrength(vec2 raySource, vec2 rayRefDirection, vec2 coord, float seedA, float seedB, float speed) {
  vec2 sourceToCoord = coord - raySource;
  float dist = length(sourceToCoord);
  if (dist < 0.0001) return 0.0;
  vec2 dirNorm = sourceToCoord / dist;
  float cosAngle = dot(dirNorm, rayRefDirection);

  float distortedAngle = cosAngle + distortion * sin(iTime * 2.0 + dist * 0.01) * 0.2;
  float spreadFactor = pow(max(distortedAngle, 0.0), 1.0 / max(lightSpread, 0.001));

  float maxDistance = iResolution.x * rayLength;
  float lengthFalloff = clamp((maxDistance - dist) / max(maxDistance, 1.0), 0.0, 1.0);
  float fadeFalloff = clamp((iResolution.x * fadeDistance - dist) / max(iResolution.x * fadeDistance, 1.0), 0.25, 1.0);
  float pulse = pulsating > 0.5 ? (0.85 + 0.15 * sin(iTime * speed * 2.5)) : 1.0;

  float baseStrength = clamp(
    (0.45 + 0.15 * sin(distortedAngle * seedA + iTime * speed)) +
    (0.30 + 0.20 * cos(-distortedAngle * seedB + iTime * speed)),
    0.0, 1.0
  );

  return baseStrength * lengthFalloff * fadeFalloff * spreadFactor * pulse;
}

void main() {
  vec2 coord = vec2(gl_FragCoord.x, iResolution.y - gl_FragCoord.y);

  vec2 finalRayDir = rayDir;
  if (mouseInfluence > 0.0) {
    vec2 mouseScreenPos = mousePos * iResolution.xy;
    vec2 mouseDirection = normalize(mouseScreenPos - rayPos);
    finalRayDir = normalize(mix(rayDir, mouseDirection, mouseInfluence));
  }

  float r1 = rayStrength(rayPos, finalRayDir, coord, 36.2214, 21.11349, 1.35 * raysSpeed);
  float r2 = rayStrength(rayPos, finalRayDir, coord, 22.3991, 18.0234, 1.05 * raysSpeed);
  float intensity = r1 * 0.52 + r2 * 0.42;

  if (noiseAmount > 0.0) {
    float n = noise(coord * 0.015 + iTime * 0.08);
    intensity *= (1.0 - noiseAmount + noiseAmount * n);
  }

  vec3 col = raysColor * intensity;
  float brightness = 1.0 - (coord.y / max(iResolution.y, 1.0));
  col.x *= 0.35 + brightness * 0.65;
  col.y *= 0.55 + brightness * 0.45;
  col.z *= 0.72 + brightness * 0.28;

  if (saturation != 1.0) {
    float gray = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(gray), col, saturation);
  }

  float alpha = clamp(intensity * 0.95, 0.0, 0.92);
  gl_FragColor = vec4(col * alpha, alpha);
}
`;

/**
 * Cinematic interactive volumetric light rays built with OGL & WebGL.
 * Lazy-initializes on viewport entry, pauses when off-screen or tab-hidden,
 * cleans up WebGL context/listeners cleanly, and falls back gracefully under
 * `prefers-reduced-motion` or unavailable WebGL.
 */
export function LightRays({
  raysOrigin = "top-center",
  raysColor = "#89aacc",
  raysSpeed = 0.85,
  lightSpread = 0.9,
  rayLength = 1.35,
  pulsating = true,
  fadeDistance = 1.0,
  saturation = 1.0,
  followMouse = true,
  mouseInfluence = 0.12,
  noiseAmount = 0.05,
  distortion = 0.04,
  className = "",
}: LightRaysProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  const mouseRef = useRef({ x: 0.5, y: 0.4 });
  const smoothMouseRef = useRef({ x: 0.5, y: 0.4 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
      setFallbackActive(true);
      return;
    }

    let disposed = false;
    let initialized = false;
    let initializing = false;
    let rafId = 0;
    let lastFrameMs = 0;
    let isVisible = false;
    let isTabVisible = !document.hidden;

    let renderer: Renderer | null = null;
    let mesh: Mesh | null = null;
    let uniforms: Record<string, { value: unknown }> | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const updateSize = () => {
      if (!renderer || !uniforms || !container) return;
      const wCss = Math.max(container.clientWidth, 1);
      const hCss = Math.max(container.clientHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, wCss < 768 ? 0.85 : 1.35);
      renderer.dpr = dpr;
      renderer.setSize(wCss, hCss);
      const w = wCss * dpr;
      const h = hCss * dpr;
      uniforms.iResolution.value = [w, h];
      const { anchor, dir } = getAnchorAndDir(raysOrigin, w, h);
      uniforms.rayPos.value = anchor;
      uniforms.rayDir.value = dir;
    };

    const renderLoop = (now: number) => {
      rafId = 0;
      if (disposed || !renderer || !mesh || !uniforms || !isVisible || !isTabVisible) return;
      if (lastFrameMs !== 0 && now - lastFrameMs < 33) {
        rafId = requestAnimationFrame(renderLoop);
        return;
      }
      lastFrameMs = now;

      uniforms.iTime.value = now * 0.001;
      if (followMouse && mouseInfluence > 0) {
        const s = smoothMouseRef.current;
        const m = mouseRef.current;
        s.x += (m.x - s.x) * 0.08;
        s.y += (m.y - s.y) * 0.08;
        uniforms.mousePos.value = [s.x, s.y];
      }

      try {
        renderer.render({ scene: mesh });
      } catch {
        setFallbackActive(true);
        return;
      }

      rafId = requestAnimationFrame(renderLoop);
    };

    const startLoop = () => {
      if (!disposed && initialized && isVisible && isTabVisible && rafId === 0) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const initWebGl = async () => {
      if (initialized || initializing || disposed || !container) return;
      initializing = true;
      try {
        const { Mesh: OglMesh, Program, Renderer: OglRenderer, Triangle } = await import("ogl");
        if (disposed || !container) return;
        renderer = new OglRenderer({
          dpr: Math.min(window.devicePixelRatio || 1, container.clientWidth < 768 ? 0.85 : 1.35),
          alpha: true,
          premultipliedAlpha: true,
        });
        const gl = renderer.gl;
        gl.canvas.style.width = "100%";
        gl.canvas.style.height = "100%";
        gl.canvas.style.display = "block";
        container.innerHTML = "";
        container.appendChild(gl.canvas);

        uniforms = {
          iTime: { value: 0 },
          iResolution: { value: [1, 1] },
          rayPos: { value: [0, 0] },
          rayDir: { value: [0, 1] },
          raysColor: { value: hexToRgb(raysColor) },
          raysSpeed: { value: raysSpeed },
          lightSpread: { value: lightSpread },
          rayLength: { value: rayLength },
          pulsating: { value: pulsating ? 1.0 : 0.0 },
          fadeDistance: { value: fadeDistance },
          saturation: { value: saturation },
          mousePos: { value: [0.5, 0.4] },
          mouseInfluence: { value: followMouse ? mouseInfluence : 0.0 },
          noiseAmount: { value: noiseAmount },
          distortion: { value: distortion },
        };

        const geometry = new Triangle(gl);
        const program = new Program(gl, {
          vertex: VERTEX_SHADER,
          fragment: FRAGMENT_SHADER,
          uniforms,
          transparent: true,
        });
        mesh = new OglMesh(gl, { geometry, program });
        initialized = true;
        updateSize();

        resizeObserver = new ResizeObserver(updateSize);
        resizeObserver.observe(container);
        startLoop();
      } catch {
        setFallbackActive(true);
      } finally {
        initializing = false;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!followMouse || !container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      mouseRef.current = {
        x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      };
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisible = entry.isIntersecting;
        if (isVisible) {
          if (!initialized) void initWebGl();
          else startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: "120px", threshold: 0.01 }
    );
    observer.observe(container);

    if (followMouse) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      observer.disconnect();
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (followMouse) {
        window.removeEventListener("pointermove", onPointerMove);
      }
      if (renderer) {
        try {
          const gl = renderer.gl;
          const loseCtx = gl.getExtension("WEBGL_lose_context");
          loseCtx?.loseContext();
          if (gl.canvas && gl.canvas.parentNode === container) {
            container.removeChild(gl.canvas);
          }
        } catch {
          // ignore cleanup failures
        }
      }
      renderer = null;
      mesh = null;
      uniforms = null;
    };
  }, [
    raysOrigin,
    raysColor,
    raysSpeed,
    lightSpread,
    rayLength,
    pulsating,
    fadeDistance,
    saturation,
    followMouse,
    mouseInfluence,
    noiseAmount,
    distortion,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}
      style={
        fallbackActive
          ? {
              background:
                "radial-gradient(ellipse 75% 65% at 50% 0%, rgba(137, 170, 204, 0.18), rgba(78, 133, 191, 0.08) 45%, transparent 78%)",
            }
          : undefined
      }
    />
  );
}

export default LightRays;
