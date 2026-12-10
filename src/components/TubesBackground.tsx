"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type * as THREE from "three";

export interface TubesBackgroundProps {
  children?: React.ReactNode;
  className?: string;
  enableClickInteraction?: boolean;
  initialTubeColors?: [string, string, string];
  initialLightColors?: [string, string, string, string];
  onPaletteChange?: (colors: string[]) => void;
}

const DEFAULT_TUBE_COLORS: [string, string, string] = ["#89aacc", "#a855f7", "#34d399"];
const DEFAULT_LIGHT_COLORS: [string, string, string, string] = ["#60aed5", "#f967fb", "#53bc28", "#6958d5"];

const CURATED_NEON_SETS: Array<{ tubes: [string, string, string]; lights: [string, string, string, string] }> = [
  { tubes: ["#f967fb", "#53bc28", "#6958d5"], lights: ["#83f36e", "#fe8a2e", "#ff008a", "#60aed5"] },
  { tubes: ["#89aacc", "#38bdf8", "#34d399"], lights: ["#89aacc", "#22d3ee", "#10b981", "#818cf8"] },
  { tubes: ["#a855f7", "#ec4899", "#38bdf8"], lights: ["#c084fc", "#f472b6", "#38bdf8", "#818cf8"] },
  { tubes: ["#fbbf24", "#f97316", "#ec4899"], lights: ["#fde047", "#fb923c", "#f43f5e", "#89aacc"] },
];

function randomHexColor(): string {
  const palette = ["#89aacc", "#38bdf8", "#34d399", "#a855f7", "#f967fb", "#ec4899", "#6958d5", "#fbbf24", "#60aed5", "#53bc28"];
  if (Math.random() < 0.65) {
    return palette[Math.floor(Math.random() * palette.length)];
  }
  return "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
}

function cn(...inputs: Array<string | undefined | null | false>) {
  return inputs.filter(Boolean).join(" ");
}

interface TubeRig {
  points: THREE.Vector3[];
  velocities: THREE.Vector3[];
  coreMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshBasicMaterial;
  coreMesh: THREE.Mesh;
  glowMesh: THREE.Mesh;
  targetColor: THREE.Color;
  offsetRadius: number;
  phaseOffset: number;
  trailLag: number;
}

/**
 * Interactive 3D WebGL neon spline tubes cursor background built natively with Three.js.
 * Zero external CDN dependencies, full CSP compliance, clean GPU resource disposal,
 * and automatic `prefers-reduced-motion` support.
 */
export function TubesBackground({
  children,
  className,
  enableClickInteraction = true,
  initialTubeColors = DEFAULT_TUBE_COLORS,
  initialLightColors = DEFAULT_LIGHT_COLORS,
  onPaletteChange,
}: TubesBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const engineRef = useRef<{
    setColors: (tubeCols: string[], lightCols: string[]) => void;
    pointer: THREE.Vector2;
    clickPulse: number;
  } | null>(null);

  const cycleIdxRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let isCancelled = false;
    let cleanupFn: (() => void) | undefined;
    let idleTimer: number | undefined;

    const startThree = async () => {
      if (isCancelled) return;
      const THREE = await import("three");
      if (isCancelled) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: false,
          alpha: true,
          powerPreference: "high-performance",
        });
      } catch {
        if (!isCancelled) setWebglUnavailable(true);
        return;
      }

      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      const isCompact = width < 768 || (navigator.hardwareConcurrency || 8) <= 4;
      const maxDpr = isCompact ? 1.0 : 1.5;

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
      camera.position.set(0, 0, 11.5);

      const ambientLight = new THREE.AmbientLight("#1e293b", 1.2);
      scene.add(ambientLight);

      const lightPositions: [number, number, number][] = [
        [-5, 3.5, 4],
        [5, 3, 4],
        [-3, -3.5, 5],
        [4, -3, 4.5],
      ];
      const pointLights: THREE.PointLight[] = [];
      const targetLightColors: THREE.Color[] = [];

      for (let i = 0; i < 4; i++) {
        const col = new THREE.Color(initialLightColors[i % initialLightColors.length]);
        const light = new THREE.PointLight(col, 42, 22, 1.4);
        light.position.set(...lightPositions[i]);
        scene.add(light);
        pointLights.push(light);
        targetLightColors.push(col.clone());
      }

      const SEGMENTS = isCompact ? 18 : 22;
      const radialSegments = isCompact ? 6 : 7;
      const tubularSegments = isCompact ? 22 : 30;
      const rigs: TubeRig[] = [];

      const tubeConfigs = [
        { radius: 0.105, glowRadius: 0.25, offsetRadius: 0.42, phaseOffset: 0, trailLag: 0.22 },
        { radius: 0.088, glowRadius: 0.22, offsetRadius: 0.56, phaseOffset: 2.1, trailLag: 0.165 },
        { radius: 0.078, glowRadius: 0.2, offsetRadius: 0.48, phaseOffset: 4.2, trailLag: 0.125 },
      ];

      for (let idx = 0; idx < tubeConfigs.length; idx++) {
        const cfg = tubeConfigs[idx];
        const baseColor = new THREE.Color(initialTubeColors[idx % initialTubeColors.length]);

        const points: THREE.Vector3[] = [];
        const velocities: THREE.Vector3[] = [];
        for (let i = 0; i < SEGMENTS; i++) {
          const t = i / (SEGMENTS - 1);
          points.push(
            new THREE.Vector3(
              (t - 0.5) * 6 + Math.sin(t * Math.PI * 2 + cfg.phaseOffset) * 1.1,
              Math.cos(t * Math.PI * 2 + cfg.phaseOffset) * 0.9,
              Math.sin(t * Math.PI + cfg.phaseOffset) * 0.8
            )
          );
          velocities.push(new THREE.Vector3());
        }

        const curve = new THREE.CatmullRomCurve3(points);
        const coreGeo = new THREE.TubeGeometry(curve, tubularSegments, cfg.radius, radialSegments, false);
        const glowGeo = new THREE.TubeGeometry(curve, tubularSegments, cfg.glowRadius, radialSegments, false);

        const coreMat = new THREE.MeshStandardMaterial({
          color: baseColor,
          emissive: baseColor,
          emissiveIntensity: 1.65,
          roughness: 0.18,
          metalness: 0.35,
        });

        const glowMat = new THREE.MeshBasicMaterial({
          color: baseColor,
          transparent: true,
          opacity: 0.19,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        const glowMesh = new THREE.Mesh(glowGeo, glowMat);
        scene.add(coreMesh);
        scene.add(glowMesh);

        rigs.push({
          points,
          velocities,
          coreMat,
          glowMat,
          coreMesh,
          glowMesh,
          targetColor: baseColor.clone(),
          offsetRadius: cfg.offsetRadius,
          phaseOffset: cfg.phaseOffset,
          trailLag: cfg.trailLag,
        });
      }

      const pointer = new THREE.Vector2(0.18, 0.08);
      const smoothPointer = new THREE.Vector2(0.18, 0.08);
      let pointerActive = false;
      let clickPulse = 0;

      engineRef.current = {
        pointer,
        clickPulse,
        setColors: (tubeCols: string[], lightCols: string[]) => {
          rigs.forEach((rig, i) => {
            rig.targetColor.set(tubeCols[i % tubeCols.length]);
          });
          targetLightColors.forEach((c, i) => {
            c.set(lightCols[i % lightCols.length]);
          });
          if (engineRef.current) engineRef.current.clickPulse = 1;
          clickPulse = 1;
        },
      };

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointer.set(nx, ny);
        pointerActive = true;
      };

      const onPointerLeave = () => {
        pointerActive = false;
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });
      container.addEventListener("pointerleave", onPointerLeave);

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = Math.max(entry.contentRect.width, 1);
          const h = Math.max(entry.contentRect.height, 1);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        }
      });
      resizeObserver.observe(container);

      let rafId = 0;
      let isVisible = true;
      let isTabVisible = typeof document !== "undefined" ? !document.hidden : true;
      const startMs = performance.now();
      let lastFrameMs = 0;
      const minFrameMs = isCompact ? 45 : 33;
      const targetWorld = new THREE.Vector3();
      const lightTarget = new THREE.Vector3();

      const renderFrame = (nowMs = performance.now()) => {
        rafId = 0;
        if (isCancelled) return;
        if (lastFrameMs !== 0 && nowMs - lastFrameMs < minFrameMs) {
          if (!reduceMotion && isVisible && isTabVisible) {
            rafId = requestAnimationFrame(renderFrame);
          }
          return;
        }
        lastFrameMs = nowMs;
        const elapsed = (nowMs - startMs) * 0.001;

        if (!reduceMotion && !pointerActive) {
          pointer.x = Math.sin(elapsed * 0.55) * 0.52 + Math.cos(elapsed * 0.31) * 0.18;
          pointer.y = Math.cos(elapsed * 0.48) * 0.36;
        }

        smoothPointer.lerp(pointer, reduceMotion ? 0.04 : 0.11);
        clickPulse = Math.max(0, clickPulse - 0.025);

        const fovRad = THREE.MathUtils.degToRad(camera.fov);
        const halfH = Math.tan(fovRad / 2) * camera.position.z;
        const halfW = halfH * camera.aspect;

        const worldX = smoothPointer.x * halfW * 0.85;
        const worldY = smoothPointer.y * halfH * 0.82;

        pointLights.forEach((light, i) => {
          light.color.lerp(targetLightColors[i], 0.08);
          if (i === 0) {
            lightTarget.set(worldX, worldY, 4.2);
            light.position.lerp(lightTarget, 0.12);
            light.intensity = 44 + clickPulse * 35;
          }
        });

        rigs.forEach((rig, rigIdx) => {
          rig.coreMat.color.lerp(rig.targetColor, 0.075);
          rig.coreMat.emissive.lerp(rig.targetColor, 0.075);
          rig.coreMat.emissiveIntensity = 1.6 + clickPulse * 0.9;
          rig.glowMat.color.lerp(rig.targetColor, 0.075);
          rig.glowMat.opacity = 0.17 + clickPulse * 0.12;

          if (!reduceMotion) {
            const orbitSpeed = elapsed * 1.9 + rig.phaseOffset;
            const burst = 1 + clickPulse * 0.65;
            targetWorld.set(
              worldX + Math.cos(orbitSpeed) * rig.offsetRadius * burst,
              worldY + Math.sin(orbitSpeed * 1.15) * rig.offsetRadius * burst,
              Math.sin(elapsed * 1.4 + rig.phaseOffset) * 1.1
            );

            rig.points[0].lerp(targetWorld, rig.trailLag);

            for (let i = 1; i < rig.points.length; i++) {
              const prev = rig.points[i - 1];
              const curr = rig.points[i];
              const followRate = 0.28 - i * 0.004;
              curr.x += (prev.x - curr.x) * followRate;
              curr.y += (prev.y - curr.y) * followRate;
              curr.z += (prev.z - 0.05 - curr.z) * followRate;
            }

            const curve = new THREE.CatmullRomCurve3(rig.points);
            const cfg = tubeConfigs[rigIdx];
            const nextCore = new THREE.TubeGeometry(curve, tubularSegments, cfg.radius, radialSegments, false);
            const nextGlow = new THREE.TubeGeometry(curve, tubularSegments, cfg.glowRadius, radialSegments, false);

            rig.coreMesh.geometry.dispose();
            rig.glowMesh.geometry.dispose();
            rig.coreMesh.geometry = nextCore;
            rig.glowMesh.geometry = nextGlow;
          }
        });

        renderer.render(scene, camera);

        if (!reduceMotion && isVisible && isTabVisible) {
          rafId = requestAnimationFrame(renderFrame);
        }
      };

      const startLoopIfActive = () => {
        if (!reduceMotion && isVisible && isTabVisible && rafId === 0) {
          rafId = requestAnimationFrame(renderFrame);
        }
      };

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startLoopIfActive();
          } else if (rafId !== 0) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(container);

      const onVisibilityChange = () => {
        isTabVisible = !document.hidden;
        if (isTabVisible) startLoopIfActive();
        else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      renderFrame();
      setIsLoaded(true);

      cleanupFn = () => {
        cancelAnimationFrame(rafId);
        intersectionObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibilityChange);
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerleave", onPointerLeave);
        rigs.forEach((rig) => {
          rig.coreMesh.geometry.dispose();
          rig.glowMesh.geometry.dispose();
          rig.coreMat.dispose();
          rig.glowMat.dispose();
        });
        renderer.dispose();
        engineRef.current = null;
      };
    };

    let triggered = false;
    const triggerStart = () => {
      if (triggered || isCancelled) return;
      triggered = true;
      window.removeEventListener("pointermove", triggerStart);
      window.removeEventListener("scroll", triggerStart);
      window.removeEventListener("touchstart", triggerStart);
      window.removeEventListener("keydown", triggerStart);
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
        idleTimer = undefined;
      }
      void startThree();
    };

    window.addEventListener("pointermove", triggerStart, { passive: true, once: true });
    window.addEventListener("scroll", triggerStart, { passive: true, once: true });
    window.addEventListener("touchstart", triggerStart, { passive: true, once: true });
    window.addEventListener("keydown", triggerStart, { passive: true, once: true });

    idleTimer = window.setTimeout(triggerStart, 3500);

    return () => {
      isCancelled = true;
      window.removeEventListener("pointermove", triggerStart);
      window.removeEventListener("scroll", triggerStart);
      window.removeEventListener("touchstart", triggerStart);
      window.removeEventListener("keydown", triggerStart);
      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
      }
      cleanupFn?.();
    };
  }, [initialTubeColors, initialLightColors]);

  const handleBackgroundClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enableClickInteraction || !engineRef.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, textarea, select, [role='button']")) {
        return;
      }
      cycleIdxRef.current += 1;
      const useCurated = cycleIdxRef.current % 3 !== 0;
      const preset = CURATED_NEON_SETS[cycleIdxRef.current % CURATED_NEON_SETS.length];
      const nextTubes = useCurated ? [...preset.tubes] : [randomHexColor(), randomHexColor(), randomHexColor()];
      const nextLights = useCurated
        ? [...preset.lights]
        : [randomHexColor(), randomHexColor(), randomHexColor(), randomHexColor()];

      engineRef.current.setColors(nextTubes, nextLights);
      onPaletteChange?.(nextTubes);
    },
    [enableClickInteraction, onPaletteChange]
  );

  return (
    <div
      ref={containerRef}
      onClick={handleBackgroundClick}
      className={cn("relative w-full h-full overflow-hidden", className)}
    >
      {!webglUnavailable ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={cn(
            "absolute inset-0 w-full h-full block transition-opacity duration-500",
            isLoaded ? "opacity-100" : "opacity-0"
          )}
          style={{ touchAction: "pan-y" }}
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(137,170,204,0.22),transparent_70%)]"
        />
      )}

      <div className="relative z-10 w-full h-full pointer-events-none">{children}</div>
    </div>
  );
}

export default TubesBackground;
