"use client";

import React from "react";
import Link from "next/link";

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

export const PillNav: React.FC<PillNavProps> = ({
  logo,
  logoHref = "/",
  logoLabel = "KARVION",
  logoAlt = "Karvion Technologies Logo",
  items,
  activeHref = "/",
  className = "",
  rightSlot,
}) => {
  return (
    <div className={`w-full max-w-[1280px] mx-auto ${className}`}>
      <nav aria-label="Main navigation" className="w-full flex items-center justify-between gap-4">
        <Link
          href={logoHref}
          aria-label="Karvion Technologies Home"
          className="pointer-events-auto inline-flex items-center gap-2.5 text-white py-1 rounded-lg hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="flex items-center justify-center">
            {typeof logo === "string" ? (
              <img src={logo} alt={logoAlt} className="w-7 h-7 object-contain pointer-events-none" />
            ) : (
              logo
            )}
          </span>
          {logoLabel ? (
            <span className="text-sm font-semibold tracking-tight text-white">
              {logoLabel}
            </span>
          ) : null}
        </Link>

        <div className="pointer-events-auto hidden lg:flex items-center">
          <ul role="menubar" className="list-none flex items-center gap-1 m-0 p-0">
            {items.map((item) => {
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
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-white/10 text-white"
                        : "text-neutral-300 hover:text-white hover:bg-white/[0.05]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {rightSlot ? <div className="pointer-events-auto flex items-center gap-2.5 shrink-0">{rightSlot}</div> : null}
      </nav>
    </div>
  );
};

export default PillNav;
