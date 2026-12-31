"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";

export const MOTION_EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const MOTION_SPRING_SNAPPY = { type: "spring" as const, stiffness: 420, damping: 30, mass: 0.8 };

/**
 * Vertical text clip slide-down animation letter by letter.
 * Preserves identical SSR + client DOM structure so hydration never mismatches (#418 safe),
 * exposes exact plain text via `sr-only`, animates GPU `transform`/`opacity`, and honors `prefers-reduced-motion`.
 */
export function SplitTextSlideDown({
  text,
  className = "",
  letterClassName = "",
  delay = 0,
  stagger = 0.02,
  duration = 0.34,
  trigger = "mount",
}: {
  text: string;
  className?: string;
  letterClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  trigger?: "mount" | "inView";
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const prefersReduced = useReducedMotion();
  const shouldReduce = mounted && Boolean(prefersReduced);
  const containerRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.05 });
  const shouldAnimate = trigger === "mount" ? true : inView;

  if (!mounted || shouldReduce || trigger === "mount") {
    return (
      <span
        ref={containerRef}
        className={`inline-flex flex-wrap items-baseline ${className}`}
      >
        <span className={letterClassName}>{text}</span>
      </span>
    );
  }

  const words = text.split(" ");

  return (
    <span ref={containerRef} className={`inline-flex flex-wrap items-baseline ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex flex-wrap items-baseline">
        {words.map((word, wIdx) => {
          const transition = shouldReduce
            ? { duration: 0, delay: 0 }
            : {
                duration,
                delay: delay + wIdx * Math.max(stagger * 2.5, 0.045),
                ease: MOTION_EASE_OUT,
              };
          return (
            <React.Fragment key={`${word}-${wIdx}`}>
              <span className="inline-block overflow-hidden align-bottom py-[0.08em] -my-[0.08em]">
                <motion.span
                  initial={shouldReduce ? false : { y: "-75%", opacity: 0 }}
                  animate={
                    shouldReduce || shouldAnimate
                      ? { y: "0%", opacity: 1 }
                      : { y: "-75%", opacity: 0 }
                  }
                  transition={transition}
                  className={`inline-block will-change-transform ${letterClassName}`}
                >
                  {word}
                </motion.span>
              </span>
              {wIdx < words.length - 1 ? <span className="inline-block w-[0.28em]" /> : null}
            </React.Fragment>
          );
        })}
      </span>
    </span>
  );
}

/**
 * GPU-composited scroll-into-view reveal (uses opacity & translateY only).
 * Timing stays within 280–420ms with ease-out entrance.
 */
export function MotionReveal({
  children,
  className = "",
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.38, delay, ease: MOTION_EASE_OUT }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered reveal container & child item for card grids and checklists.
 */
export function StaggerGrid({
  children,
  className = "",
  stagger = 0.055,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.34, ease: MOTION_EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered numeric count-up for verified organizational metrics.
 * Renders the final value immediately in SSR and honors `prefers-reduced-motion`.
 */
export function CountUpMetric({
  value,
  suffix = "",
  durationMs = 700,
}: {
  value: number;
  suffix?: string;
  durationMs?: number;
}) {
  const [display, setDisplay] = useState(value);
  const spanRef = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = spanRef.current;
    if (!el || animatedRef.current || value <= 0) return;

    const reduce =
      prefersReduced ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduce) {
      setDisplay(value);
      animatedRef.current = true;
      return;
    }

    let rafId = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        io.disconnect();

        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / durationMs);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(eased * value));
          if (t < 1) rafId = requestAnimationFrame(step);
          else setDisplay(value);
        };
        setDisplay(0);
        rafId = requestAnimationFrame(step);
      },
      { threshold: 0.3 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, durationMs, prefersReduced]);

  return (
    <span ref={spanRef}>
      {display}
      {suffix}
    </span>
  );
}

/**
 * Subtle scroll-linked GPU parallax wrapper for atmospheric depth without layout shift.
 */
export function ScrollDepthParallax({
  children,
  offset = 24,
  className = "",
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const shouldReduce = mounted && Boolean(prefersReduced);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={shouldReduce ? undefined : { y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Apple-keynote style scroll-linked reveal for flagship showcase panels.
 * Smoothly glides scale (0.97 -> 1), opacity (0.78 -> 1), and Y (22px -> 0) on GPU
 * while keeping SSR and client DOM trees identical for zero hydration warnings.
 */
export function ScrollScaleReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const shouldReduce = mounted && Boolean(prefersReduced);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.62"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.972, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.76, 1]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        style={shouldReduce ? undefined : { scale, y, opacity }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-driven 3D perspective pitch-in showcase (smoothly tilts from 8deg -> 0deg,
 * scales 0.955 -> 1, and rises 26px -> 0 on GPU across phone, tablet, and desktop).
 * Hydration-safe via mounted guard and honors `prefers-reduced-motion`.
 */
export function ScrollTiltShowcase({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const shouldReduce = mounted && Boolean(prefersReduced);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.56"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [8, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.955, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0.74, 1]);

  return (
    <div ref={ref} style={{ perspective: "1200px" }} className={`relative ${className}`}>
      <motion.div
        style={shouldReduce ? undefined : { rotateX, scale, y, opacity, transformOrigin: "50% 100%" }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
