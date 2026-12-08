"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { gsap } from "gsap";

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
 * GSAP-powered floating PillNav tailored to Next.js App Router and Kinetic Orange Brutalist styling.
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
  const tlRefs = useRef<Array<gsap.core.Timeline | null>>([]);
  const activeTweenRefs = useRef<Array<gsap.core.Tween | null>>([]);
  const logoSpinRef = useRef<HTMLDivElement | null>(null);
  const logoTweenRef = useRef<gsap.core.Tween | null>(null);
  const navItemsRef = useRef<HTMLDivElement | null>(null);
  const logoContainerRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const layout = () => {
      circleRefs.current.forEach((circle, index) => {
        if (!circle?.parentElement) return;
        const pill = circle.parentElement as HTMLElement;
        const rect = pill.getBoundingClientRect();
        const { width: w, height: h } = rect;
        if (w <= 0 || h <= 0) return;

        const R = ((w * w) / 4 + h * h) / (2 * h);
        const D = Math.ceil(2 * R) + 4;
        const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
        const originY = D - delta;

        circle.style.width = `${D}px`;
        circle.style.height = `${D}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, {
          xPercent: -50,
          scale: 0,
          transformOrigin: `50% ${originY}px`,
        });

        const label = pill.querySelector<HTMLElement>(".pill-label");
        const hoverLabel = pill.querySelector<HTMLElement>(".pill-label-hover");

        if (label) gsap.set(label, { y: 0 });
        if (hoverLabel) gsap.set(hoverLabel, { y: Math.ceil(h + 14), opacity: 0 });

        tlRefs.current[index]?.kill();
        if (reduceMotion) return;

        const tl = gsap.timeline({ paused: true });
        tl.to(
          circle,
          {
            scale: 1.25,
            xPercent: -50,
            duration: 0.45,
            ease,
            overwrite: "auto",
          },
          0
        );

        if (label) {
          tl.to(
            label,
            {
              y: -(h + 8),
              duration: 0.38,
              ease,
              overwrite: "auto",
            },
            0
          );
        }

        if (hoverLabel) {
          tl.to(
            hoverLabel,
            {
              y: 0,
              opacity: 1,
              duration: 0.38,
              ease,
              overwrite: "auto",
            },
            0
          );
        }

        tlRefs.current[index] = tl;
      });
    };

    layout();
    window.addEventListener("resize", layout);
    if (document.fonts) {
      document.fonts.ready.then(layout).catch(() => {});
    }

    if (initialLoadAnimation && !reduceMotion) {
      if (logoContainerRef.current) {
        gsap.fromTo(
          logoContainerRef.current,
          { scale: 0.88, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.7)" }
        );
      }
      if (navItemsRef.current) {
        const listItems = navItemsRef.current.querySelectorAll("li");
        gsap.fromTo(
          listItems,
          { opacity: 0, y: -8 },
          { opacity: 1, y: 0, duration: 0.36, stagger: 0.04, ease: "power2.out", delay: 0.08 }
        );
      }
    }

    return () => {
      window.removeEventListener("resize", layout);
      tlRefs.current.forEach((tl) => tl?.kill());
      activeTweenRefs.current.forEach((tw) => tw?.kill());
      logoTweenRef.current?.kill();
    };
  }, [items, ease, initialLoadAnimation]);

  const handleEnter = (i: number) => {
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
    const el = logoSpinRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    logoTweenRef.current?.kill();
    logoTweenRef.current = gsap.to(el, {
      rotate: 360,
      duration: 0.7,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
      onComplete: () => {
        gsap.set(el, { rotate: 0 });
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
    <div className={`w-full max-w-[1320px] mx-auto ${className}`} style={cssVars}>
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
            <span className="text-xs font-semibold tracking-wider uppercase text-white hidden sm:inline">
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
              const isActive =
                activeHref === item.href || (item.href !== "/" && activeHref?.startsWith(item.href));

              return (
                <li key={item.href} role="none" className="flex items-center">
                  <Link
                    role="menuitem"
                    href={item.href}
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
                        ? { background: "rgba(255, 255, 255, 0.16)", color: "#FFFFFF", fontWeight: 600 }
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
