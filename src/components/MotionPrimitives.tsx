"use client";

import React from "react";

export const MOTION_EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const MOTION_SPRING_SNAPPY = { type: "spring" as const, stiffness: 420, damping: 30, mass: 0.8 };

export function SplitTextSlideDown({
  text,
  className = "",
  letterClassName = "",
}: {
  text: string;
  className?: string;
  letterClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  trigger?: "mount" | "inView";
}) {
  return (
    <span className={className}>
      <span className={letterClassName}>{text}</span>
    </span>
  );
}

export function MotionReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

export function CountUpMetric({
  value,
  suffix = "",
}: {
  value: number;
  suffix?: string;
  durationMs?: number;
}) {
  return (
    <span>
      {value}
      {suffix}
    </span>
  );
}
