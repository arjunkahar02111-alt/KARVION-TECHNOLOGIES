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

export function LightBeamButton({
  children,
  href,
  onClick,
  type = "button",
  className = "",
  innerClassName = "bg-white text-black hover:bg-neutral-200 px-6 py-3 text-xs sm:text-sm font-semibold min-h-[44px]",
  ariaLabel,
}: LinkLightBeamProps | ButtonLightBeamProps) {
  const inner = (
    <span
      className={`lightbeam-inner inline-flex items-center justify-center gap-2 transition-colors duration-150 ${innerClassName}`}
    >
      <span className="inline-flex items-center gap-2">{children}</span>
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={ariaLabel}
        className={`lightbeam-btn focus-visible:outline-2 focus-visible:outline-[#60a5fa] focus-visible:outline-offset-2 ${className}`}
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
      className={`lightbeam-btn cursor-pointer focus-visible:outline-2 focus-visible:outline-[#60a5fa] focus-visible:outline-offset-2 ${className}`}
    >
      {inner}
    </button>
  );
}
