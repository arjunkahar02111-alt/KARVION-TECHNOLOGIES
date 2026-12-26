"use client";

import React from "react";

export function SpotlightTiltCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  return <div className={`relative ${className}`}>{children}</div>;
}
