"use client";

import React from "react";
import Link from "next/link";

interface BaseProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  ariaLabel?: string;
}

type LinkLightBeamProps = BaseProps & {
  href: string;
  onClick?: undefined;
  type?: undefined;
};

type ButtonLightBeamProps = BaseProps & {
  href?: undefined;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "submit" | "reset";
};

/**
 * Selective animated conic-gradient LightBeam CTA button wrapper.
 * Supports Next.js Link or native button while preserving existing labels,
 * dimensions, keyboard accessibility, and reduced-motion fallbacks.
 */
export function LightBeamButton({
  children,
  href,
  onClick,
  type = "button",
  className = "",
  innerClassName = "bg-white text-slate-950 hover:bg-[#0d1320] hover:text-white px-7 py-3.5 text-xs sm:text-sm font-semibold min-h-[44px]",
  ariaLabel,
}: LinkLightBeamProps | ButtonLightBeamProps) {
  const inner = (
    <span
      className={`lightbeam-inner inline-flex items-center justify-center gap-2 transition-colors duration-200 ${innerClassName}`}
    >
      <span className="lightbeam-shine" aria-hidden="true" />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        className={`lightbeam-btn inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[#89aacc] focus-visible:outline-offset-2 ${className}`}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`lightbeam-btn inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#89aacc] focus-visible:outline-offset-2 ${className}`}
    >
      {inner}
    </button>
  );
}
