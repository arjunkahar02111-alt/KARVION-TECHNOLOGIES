"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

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
  stagger = 0.024,
  duration = 0.4,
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

  if (!mounted || shouldReduce) {
    return (
      <span ref={containerRef} className={`inline-flex flex-wrap items-baseline ${className}`}>
        <span className={letterClassName}>{text}</span>
      </span>
    );
  }

  const words = text.split(" ");
  let runningIndex = 0;

  return (
    <span ref={containerRef} className={`inline-flex flex-wrap items-baseline ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex flex-wrap items-baseline">
        {words.map((word, wIdx) => {
          const wordStartIdx = runningIndex;
          runningIndex += word.length + 1;
          return (
            <React.Fragment key={`${word}-${wIdx}`}>
              <span className="inline-flex whitespace-nowrap">
                {Array.from(word).map((char, cIdx) => {
                  const globalIdx = wordStartIdx + cIdx;
                  const transition = shouldReduce
                    ? { duration: 0, delay: 0 }
                    : {
                        duration,
                        delay: delay + globalIdx * stagger,
                        ease: MOTION_EASE_OUT,
                      };
                  return (
                    <span
                      key={`${char}-${cIdx}`}
                      className="inline-block overflow-hidden align-bottom px-[0.04em] -mx-[0.04em] py-[0.08em] -my-[0.08em]"
                    >
                      <motion.span
                        initial={shouldReduce ? false : { y: "-112%", opacity: 0 }}
                        animate={
                          shouldReduce || shouldAnimate
                            ? { y: "0%", opacity: 1 }
                            : { y: "-112%", opacity: 0 }
                        }
                        transition={transition}
                        className={`inline-block will-change-transform ${letterClassName}`}
                      >
                        {char}
                      </motion.span>
                    </span>
                  );
                })}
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
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.36, delay, ease: MOTION_EASE_OUT }}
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
      viewport={{ once: true, amount: 0.1 }}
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
 * Character-by-character typing headline animation (50ms per character).
 * Uses an invisible sizing layer to prevent layout shift across responsive breakpoints,
 * hydrates cleanly without SSR mismatch, runs only once on initial mount, and honors
 * `prefers-reduced-motion`.
 */
export function TypingHeadline({
  prefix,
  accent,
  charDelayMs = 50,
  className = "",
  accentClassName = "",
}: {
  prefix: string;
  accent?: string;
  charDelayMs?: number;
  className?: string;
  accentClassName?: string;
}) {
  const fullText = accent ? `${prefix} ${accent}` : prefix;
  const totalLen = fullText.length;

  const [mounted, setMounted] = useState(false);
  const [visibleCount, setVisibleCount] = useState(totalLen);
  const [cursorDone, setCursorDone] = useState(true);
  const [lockedHeight, setLockedHeight] = useState<number | null>(null);
  const containerRef = useRef<HTMLSpanElement>(null);
  const hasPlayedRef = useRef(false);

  const prefersReduced = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    if (hasPlayedRef.current) return;
    hasPlayedRef.current = true;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || prefersReduced) {
      setVisibleCount(totalLen);
      setCursorDone(true);
      setLockedHeight(null);
      return;
    }

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.height > 0) setLockedHeight(Math.ceil(rect.height));
    }

    setVisibleCount(0);
    setCursorDone(false);

    let count = 0;
    let doneTimer: ReturnType<typeof setTimeout> | undefined;
    const intervalId = setInterval(() => {
      count += 1;
      setVisibleCount(count);
      if (count >= totalLen) {
        clearInterval(intervalId);
        doneTimer = setTimeout(() => {
          setCursorDone(true);
          setLockedHeight(null);
        }, 1200);
      }
    }, charDelayMs);

    return () => {
      clearInterval(intervalId);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [totalLen, charDelayMs, prefersReduced]);

  if (!mounted || prefersReduced || cursorDone) {
    return (
      <span ref={containerRef} className={`relative inline-block ${className}`}>
        <span>{prefix}</span>
        {accent ? (
          <>
            {" "}
            <span className={`block sm:inline ${accentClassName}`}>{accent}</span>
          </>
        ) : null}
      </span>
    );
  }

  const showCount = visibleCount;
  const prefixCut = Math.min(showCount, prefix.length);
  const hasSpace = showCount > prefix.length;
  const accentCut = accent
    ? Math.max(0, Math.min(accent.length, showCount - prefix.length - 1))
    : 0;
  const typedPrefix = prefix.slice(0, prefixCut);
  const typedAccent = accent ? accent.slice(0, accentCut) : "";
  const showCursor = !cursorDone;

  return (
    <span
      ref={containerRef}
      style={lockedHeight ? { minHeight: `${lockedHeight}px` } : undefined}
      className={`relative inline-block w-full ${className}`}
    >
      <span className="sr-only">{fullText}</span>

      {/* Live character-by-character revealed layer while typing */}
      <span aria-hidden="true" className="block">
        <span>{typedPrefix}</span>
        {!hasSpace && showCursor ? (
          <span className="typing-caret ml-[0.04em]" aria-hidden="true" />
        ) : null}
        {accent && hasSpace ? (
          <>
            {" "}
            <span className={`block sm:inline ${accentClassName}`}>
              <span>{typedAccent}</span>
              {showCursor ? (
                <span className="typing-caret ml-[0.04em]" aria-hidden="true" />
              ) : null}
            </span>
          </>
        ) : null}
      </span>
    </span>
  );
}
