"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

/**
 * 144px Rotating Circular Scroll Indicator.
 * Uses SVG <textPath> with Space Mono 9px bold uppercase text spinning 360deg linearly over 12s,
 * framing a static centered Lucide ArrowDown icon.
 */
export function RotatingScrollIndicator({
  targetId = "services-list",
  label = "SCROLL DOWN • SCROLL DOWN • SCROLL DOWN • SCROLL DOWN • ",
}: {
  targetId?: string;
  label?: string;
}) {
  const handleScroll = () => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.85, behavior: "smooth" });
    }
  };

  return (
    <button
      type="button"
      onClick={handleScroll}
      aria-label="Scroll down to services"
      className="relative w-36 h-36 inline-flex items-center justify-center rounded-full cursor-pointer group focus-visible:outline-2 focus-visible:outline-black"
    >
      <svg
        viewBox="0 0 144 144"
        width="144"
        height="144"
        className="w-36 h-36 animate-spin-12s pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <path
            id="karvionScrollCirclePath"
            d="M 72, 72 m -52, 0 a 52,52 0 1,1 104,0 a 52,52 0 1,1 -104,0"
          />
        </defs>
        <text
          fill="#000000"
          className="font-mono-tech font-bold uppercase"
          style={{ fontSize: "9px", letterSpacing: "0.08em" }}
        >
          <textPath href="#karvionScrollCirclePath" startOffset="0%" textLength="316">
            {label}
          </textPath>
        </text>
      </svg>

      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="w-11 h-11 rounded-full bg-[#000000] text-[#FF4D00] flex items-center justify-center border-2 border-[#000000] transition-transform duration-200 group-hover:scale-110">
          <ArrowDown className="w-5 h-5" />
        </span>
      </span>
    </button>
  );
}

/**
 * Brutalist Service Card.
 * Full-width top-bordered row: [Index Orange Mono] [Title Archivo Black 7vw + Pill Tags] [Arrow Orange].
 * Hover: subtle white/5 background shift, title translates +16px (translate-x-4), arrow reveals at 45deg.
 */
export function BrutalistServiceCard({
  index,
  title,
  summary,
  tags,
  href,
}: {
  index: string;
  title: string;
  summary: string;
  tags: string[];
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group w-full border-t border-white/20 px-6 md:px-12 py-8 md:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-white/[0.05] transition-colors duration-200"
    >
      <div className="flex items-start md:items-center gap-6 md:gap-10 min-w-0">
        <span className="font-mono-tech text-sm md:text-base font-bold text-[#FF4D00] shrink-0 pt-2 md:pt-0">
          /{index}
        </span>

        <div className="space-y-3 min-w-0">
          <h3 className="font-brutal text-[8vw] sm:text-[7vw] text-[#FFFFFF] uppercase leading-[0.88] tracking-[-0.04em] transition-transform duration-200 ease-out group-hover:translate-x-4 break-words">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-white/75 max-w-2xl font-normal">
            {summary}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {tags.slice(0, 5).map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full border border-white/25 text-[11px] font-mono-tech uppercase text-white/90 group-hover:border-[#FF4D00] group-hover:text-[#FF4D00] transition-colors duration-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="shrink-0 flex items-center justify-end">
        <span
          aria-hidden="true"
          className="inline-flex items-center justify-center text-[#FF4D00] opacity-0 group-hover:opacity-100 transform transition-all duration-200 ease-out group-hover:rotate-45 group-hover:scale-110"
        >
          <ArrowUpRight className="w-10 h-10 md:w-14 md:h-14" strokeWidth={2.25} />
        </span>
      </div>
    </Link>
  );
}
