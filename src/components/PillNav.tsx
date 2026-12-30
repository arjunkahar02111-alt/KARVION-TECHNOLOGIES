"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import type gsapType from "gsap";

export type PillNavItem = {
  label: string;
  href: string;
  ariaLabel?: string;
};

export interface PillNavProps {
  logo: React.ReactNode | string;
  logoHref?: string;
  logoLabel?: string;
  logoAlt?: string;
  items: PillNavItem[];
  activeHref?: string;
  className?: string;
  ease?: string;
  baseColor?: string;
  pillColor?: string;
  hoverCircleColor?: string;
  hoveredPillTextColor?: string;
  pillTextColor?: string;
  rightSlot?: React.ReactNode;
  initialLoadAnimation?: boolean;
}

/**
 * GSAP-powered floating PillNav tailored to Next.js App Router and Dark Obsidian Liquid-Glass styling.
 * Features a rising hover circle reveal per navigation pill, vertical label swap, and elastic logo spin.
 */
export const PillNav: React.FC<PillNavProps> = ({
  logo,
  logoHref = "/",
  logoLabel = "KARVION",
  logoAlt = "Karvion Technologies Logo",
  items,
  activeHref = "/",
  className = "",
  ease = "power3.out",
  baseColor = "#000000",
  pillColor = "#000000",
  hoverCircleColor = "#FFFFFF",
  hoveredPillTextColor = "#000000",
  pillTextColor = "#FFFFFF",
  rightSlot,
  initialLoadAnimation = true,
}) => {
  const circleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const gsapRef = useRef<typeof gsapType | null>(null);
  const tlRefs = useRef<Array<ReturnType<typeof gsapType.timeline> | null>>([]);
  const activeTweenRefs = useRef<Array<ReturnType<typeof gsapType.to> | null>>([]);
  const logoSpinRef = useRef<HTMLDivElement | null>(null);
  const logoTweenRef = useRef<ReturnType<typeof gsapType.to> | null>(null);
  const navItemsRef = useRef<HTMLDivElement | null>(null);
  const logoContainerRef = useRef<HTMLAnchorElement | null>(null);
  const initializedRef = useRef(false);

  const setupGsapHover = useCallback(async () => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const mod = await import("gsap");
    const gsapLib = mod.default;
    gsapRef.current = gsapLib;

    // Batch all DOM geometry reads BEFORE any style writes to avoid forced reflows.
    const measurements = circleRefs.current.map((circle, index) => {
      if (!circle?.parentElement) return null;
      const pill = circle.parentElement as HTMLElement;
      const rect = pill.getBoundingClientRect();
      return {
        index,
        circle,
        w: rect.width,
        h: rect.height,
        label: pill.querySelector<HTMLElement>(".pill-label"),
        hoverLabel: pill.querySelector<HTMLElement>(".pill-label-hover"),
      };
    });

    measurements.forEach((m) => {
      if (!m || m.w <= 0 || m.h <= 0) return;
      const { index, circle, w, h, label, hoverLabel } = m;
      const R = ((w * w) / 4 + h * h) / (2 * h);
      const D = Math.ceil(2 * R) + 4;
      const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
      const originY = D - delta;

      circle.style.width = `${D}px`;
      circle.style.height = `${D}px`;
      circle.style.bottom = `-${delta}px`;

      gsapLib.set(circle, {
        xPercent: -50,
        scale: 0,
        transformOrigin: `50% ${originY}px`,
      });

      if (label) gsapLib.set(label, { y: 0 });
      if (hoverLabel) gsapLib.set(hoverLabel, { y: Math.ceil(h + 14), opacity: 0 });

      tlRefs.current[index]?.kill();
      const tl = gsapLib.timeline({ paused: true });
      tl.to(circle, { scale: 1.25, xPercent: -50, duration: 0.45, ease, overwrite: "auto" }, 0);
      if (label) {
        tl.to(label, { y: -(h + 8), duration: 0.38, ease, overwrite: "auto" }, 0);
      }
      if (hoverLabel) {
        tl.to(hoverLabel, { y: 0, opacity: 1, duration: 0.38, ease, overwrite: "auto" }, 0);
      }
      tlRefs.current[index] = tl;
    });
  }, [ease]);

  useEffect(() => {
    const onResize = () => {
      if (!initializedRef.current) return;
      initializedRef.current = false;
      void setupGsapHover();
    };
    window.addEventListener("resize", onResize, { passive: true });
    const idleTimer = window.setTimeout(() => {
      void setupGsapHover();
    }, 3200);

    const tls = tlRefs.current;
    const tweens = activeTweenRefs.current;
    const logoTw = logoTweenRef.current;

    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener("resize", onResize);
      tls.forEach((tl) => tl?.kill());
      tweens.forEach((tw) => tw?.kill());
      logoTw?.kill();
    };
  }, [items, initialLoadAnimation, setupGsapHover]);

  const handleEnter = (i: number) => {
    void setupGsapHover();
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(tl.duration(), {
      duration: 0.32,
      ease,
      overwrite: "auto",
    });
  };

  const handleLeave = (i: number) => {
    const tl = tlRefs.current[i];
    if (!tl) return;
    activeTweenRefs.current[i]?.kill();
    activeTweenRefs.current[i] = tl.tweenTo(0, {
      duration: 0.24,
      ease,
      overwrite: "auto",
    });
  };

  const handleLogoEnter = () => {
    void setupGsapHover();
    const el = logoSpinRef.current;
    const gsapLib = gsapRef.current;
    if (!el || !gsapLib) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    logoTweenRef.current?.kill();
    logoTweenRef.current = gsapLib.to(el, {
      rotate: 360,
      duration: 0.7,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
      onComplete: () => {
        gsapLib.set(el, { rotate: 0 });
      },
    });
  };

  const cssVars = {
    "--base": baseColor,
    "--pill-bg": pillColor,
    "--hover-circle": hoverCircleColor,
    "--hover-text": hoveredPillTextColor,
    "--pill-text": pillTextColor,
  } as React.CSSProperties;

  return (
    <div className={`relative z-10 w-full max-w-[1320px] mx-auto ${className}`} style={cssVars}>
      <nav aria-label="Main navigation" className="w-full flex items-center justify-between gap-3">
        {/* Left Logo with GSAP Elastic Spin */}
        <Link
          ref={logoContainerRef}
          href={logoHref}
          onMouseEnter={handleLogoEnter}
          aria-label="Karvion Technologies Home"
          className="pointer-events-auto inline-flex items-center gap-2.5 bg-[#141414]/90 backdrop-blur-xl text-white pl-2 pr-3.5 py-1.5 rounded-full border border-white/15 shadow-xl hover:border-[#89AACC]/60 transition-colors duration-150 shrink-0"
        >
          <div ref={logoSpinRef} className="flex items-center justify-center">
            {typeof logo === "string" ? (
              <img src={logo} alt={logoAlt} className="w-7 h-7 object-contain pointer-events-none" />
            ) : (
              logo
            )}
          </div>
          {logoLabel ? (
            <span className="font-tech text-xs font-bold tracking-[0.14em] uppercase text-white hidden sm:inline">
              {logoLabel}
            </span>
          ) : null}
        </Link>

        {/* Center Floating Obsidian Glass Pill Container */}
        <div
          ref={navItemsRef}
          className="pointer-events-auto hidden lg:inline-flex items-center rounded-full px-1.5 py-1.5 border border-white/15 backdrop-blur-xl shadow-2xl"
          style={{ background: "var(--base)" }}
        >
          <ul role="menubar" className="list-none flex items-center gap-0.5 m-0 p-0">
            {items.map((item, i) => {
              const normActive = activeHref && activeHref !== "/" ? activeHref.replace(/\/+$/, "") : activeHref;
              const normItem = item.href !== "/" ? item.href.replace(/\/+$/, "") : item.href;
              const isActive =
                normActive === normItem || (normItem !== "/" && Boolean(normActive?.startsWith(`${normItem}/`)));

              return (
                <li key={item.href} role="none" className="flex items-center">
                  <Link
                    role="menuitem"
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    aria-label={item.ariaLabel || item.label}
                    onMouseEnter={() => {
                      if (!isActive) handleEnter(i);
                    }}
                    onMouseLeave={() => {
                      if (!isActive) handleLeave(i);
                    }}
                    className="relative overflow-hidden inline-flex items-center justify-center rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors duration-150"
                    style={
                      isActive
                        ? {
                            background: "linear-gradient(180deg, rgba(125,211,252,0.18) 0%, rgba(255,255,255,0.1) 100%)",
                            boxShadow: "inset 0 0 0 1px rgba(125,211,252,0.34), 0 0 18px rgba(56,189,248,0.14)",
                            color: "#FFFFFF",
                            fontWeight: 600,
                          }
                        : { background: "var(--pill-bg)", color: "var(--pill-text)" }
                    }
                  >
                    {!isActive && (
                      <span
                        ref={(el) => {
                          circleRefs.current[i] = el;
                        }}
                        aria-hidden="true"
                        className="absolute left-1/2 bottom-0 rounded-full z-[1] block pointer-events-none will-change-transform"
                        style={{ background: "var(--hover-circle)" }}
                      />
                    )}
                    <span className="relative inline-block leading-none z-[2] overflow-hidden py-0.5">
                      <span className="pill-label relative z-[2] inline-block will-change-transform">
                        {item.label}
                      </span>
                      {!isActive && (
                        <span
                          aria-hidden="true"
                          className="pill-label-hover absolute left-0 top-0.5 z-[3] inline-block w-full text-center font-medium will-change-transform"
                          style={{ color: "var(--hover-text)", opacity: 0 }}
                        >
                          {item.label}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Controls Slot */}
        {rightSlot ? <div className="pointer-events-auto flex items-center gap-2 shrink-0">{rightSlot}</div> : null}
      </nav>
    </div>
  );
};

export default PillNav;
