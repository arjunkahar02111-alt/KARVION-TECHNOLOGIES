"use client";

import React, { useEffect, useState } from "react";
import { MotionValue, motion, useReducedMotion, useSpring, useTransform } from "framer-motion";

export type PlaceValue = number | ".";

interface NumberProps {
  mv: MotionValue<number>;
  number: number;
  height: number;
}

function RollingDigitNumber({ mv, number, height }: NumberProps) {
  const y = useTransform(mv, (latest) => {
    const placeValue = latest % 10;
    const offset = (10 + number - placeValue) % 10;
    let memo = offset * height;
    if (offset > 5) {
      memo -= 10 * height;
    }
    return memo;
  });

  return (
    <motion.span
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        y,
      }}
    >
      {number}
    </motion.span>
  );
}

interface DigitProps {
  place: PlaceValue;
  value: number;
  height: number;
  digitStyle?: React.CSSProperties;
}

function Digit({ place, value, height, digitStyle }: DigitProps) {
  const prefersReduced = useReducedMotion();
  const isDot = place === ".";
  const valueRoundedToPlace = isDot ? 0 : Math.floor(value / place);
  const animatedValue = useSpring(valueRoundedToPlace, {
    damping: prefersReduced ? 100 : 22,
    stiffness: prefersReduced ? 1000 : 180,
    mass: 0.7,
  });

  useEffect(() => {
    if (!isDot) animatedValue.set(valueRoundedToPlace);
  }, [animatedValue, isDot, valueRoundedToPlace]);

  if (isDot) {
    return (
      <span
        className="relative inline-flex items-center justify-center"
        style={{ height, width: "fit-content", ...digitStyle }}
      >
        .
      </span>
    );
  }

  return (
    <span
      className="relative inline-flex overflow-hidden"
      style={{
        height,
        position: "relative",
        width: "1ch",
        fontVariantNumeric: "tabular-nums",
        ...digitStyle,
      }}
    >
      {Array.from({ length: 10 }, (_, i) => (
        <RollingDigitNumber key={i} mv={animatedValue} number={i} height={height} />
      ))}
    </span>
  );
}

export interface RollingCounterProps {
  value: number;
  fontSize?: number;
  padding?: number;
  places?: PlaceValue[];
  gap?: number;
  borderRadius?: number;
  horizontalPadding?: number;
  textColor?: string;
  fontWeight?: React.CSSProperties["fontWeight"];
  containerStyle?: React.CSSProperties;
  counterStyle?: React.CSSProperties;
  digitStyle?: React.CSSProperties;
  gradientHeight?: number;
  gradientFrom?: string;
  gradientTo?: string;
  topGradientStyle?: React.CSSProperties;
  bottomGradientStyle?: React.CSSProperties;
}

export function RollingCounter({
  value,
  fontSize = 100,
  padding = 0,
  places,
  gap = 8,
  borderRadius = 0,
  horizontalPadding = 8,
  textColor = "inherit",
  fontWeight = "inherit",
  containerStyle,
  counterStyle,
  digitStyle,
  gradientHeight = 0,
  gradientFrom = "transparent",
  gradientTo = "transparent",
  topGradientStyle,
  bottomGradientStyle,
}: RollingCounterProps) {
  const height = fontSize + padding;

  const derivedPlaces: PlaceValue[] =
    places ||
    [...value.toString()].map((ch, i, a) => {
      if (ch === ".") return ".";
      const dotIndex = a.indexOf(".");
      const isInteger = dotIndex === -1;
      const exponent = isInteger ? a.length - i - 1 : i < dotIndex ? dotIndex - i - 1 : -(i - dotIndex);
      return 10 ** exponent;
    });

  return (
    <span style={{ position: "relative", display: "inline-block", ...containerStyle }}>
      <span
        style={{
          fontSize,
          display: "flex",
          gap,
          overflow: "hidden",
          borderRadius,
          paddingLeft: horizontalPadding,
          paddingRight: horizontalPadding,
          lineHeight: 1,
          color: textColor,
          fontWeight,
          ...counterStyle,
        }}
      >
        {derivedPlaces.map((place, idx) => (
          <Digit
            key={`${place}-${idx}`}
            place={place}
            value={value}
            height={height}
            digitStyle={digitStyle}
          />
        ))}
      </span>

      {gradientHeight > 0 ? (
        <span
          aria-hidden="true"
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <span
            style={
              topGradientStyle ?? {
                height: gradientHeight,
                background: `linear-gradient(to bottom, ${gradientFrom}, ${gradientTo})`,
                zIndex: 10,
              }
            }
          />
          <span
            style={
              bottomGradientStyle ?? {
                height: gradientHeight,
                background: `linear-gradient(to top, ${gradientFrom}, ${gradientTo})`,
                zIndex: 10,
              }
            }
          />
        </span>
      ) : null}
    </span>
  );
}

/**
 * Compact live mechanical timer widget pinned at the bottom in Space Mono + RollingCounter.
 * Clicking switches between live wall-clock time (HH:MM:SS) and active session timer (MM:SS).
 */
export function LiveBottomTimer() {
  const [now, setNow] = useState<{ h: number; m: number; s: number } | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [mode, setMode] = useState<"clock" | "session">("clock");

  useEffect(() => {
    const sync = () => {
      const d = new Date();
      setNow({ h: d.getHours(), m: d.getMinutes(), s: d.getSeconds() });
    };
    sync();
    const id = window.setInterval(() => {
      sync();
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!now) return null;

  const sessionMins = Math.floor(elapsedSec / 60);
  const sessionSecs = elapsedSec % 60;

  return (
    <button
      type="button"
      onClick={() => setMode((m) => (m === "clock" ? "session" : "clock"))}
      title="Click to switch between Live Time and Session Timer"
      aria-label="Live Timer"
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 px-3 py-1.5 rounded-full liquid-glass-strong border border-white/15 font-mono-tech text-[11px] uppercase cursor-pointer hover:border-[#89AACC]/60 transition-colors duration-150 shadow-xl"
    >
      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
      <span className="text-[#89AACC] font-semibold">{mode === "clock" ? "LIVE" : "SESS"}</span>

      <span className="inline-flex items-center text-white font-semibold">
        {mode === "clock" ? (
          <>
            <RollingCounter value={now.h} places={[10, 1]} fontSize={11} padding={4} gap={1} horizontalPadding={2} />
            <span className="text-[#89AACC] px-0.5">:</span>
            <RollingCounter value={now.m} places={[10, 1]} fontSize={11} padding={4} gap={1} horizontalPadding={2} />
            <span className="text-[#89AACC] px-0.5">:</span>
            <RollingCounter value={now.s} places={[10, 1]} fontSize={11} padding={4} gap={1} horizontalPadding={2} />
          </>
        ) : (
          <>
            <RollingCounter value={sessionMins} places={[10, 1]} fontSize={11} padding={4} gap={1} horizontalPadding={2} />
            <span className="text-[#89AACC] px-0.5">:</span>
            <RollingCounter value={sessionSecs} places={[10, 1]} fontSize={11} padding={4} gap={1} horizontalPadding={2} />
          </>
        )}
      </span>
    </button>
  );
}

export default RollingCounter;
