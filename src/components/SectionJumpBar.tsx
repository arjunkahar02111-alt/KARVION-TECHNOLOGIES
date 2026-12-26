"use client";

import React, { useEffect, useState } from "react";

export interface JumpSectionItem {
  id: string;
  label: string;
}

/**
 * Sticky pill navigator that tracks the currently visible section on long technical pages.
 */
export function SectionJumpBar({ sections }: { sections: JumpSectionItem[] }) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || "");

  useEffect(() => {
    if (sections.length === 0) return;

    const elements = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sections]);

  const jumpTo = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <nav
      aria-label="Page section navigation"
      className="sticky top-[74px] z-30 liquid-glass-strong rounded-full px-2.5 py-1.5 border border-white/15 flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full"
    >
      <span className="hidden sm:inline-block text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400 px-2.5 shrink-0">
        On This Page
      </span>
      {sections.map((sec) => {
        const active = sec.id === activeId;
        return (
          <button
            key={sec.id}
            type="button"
            onClick={() => jumpTo(sec.id)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              active
                ? "bg-white text-black font-semibold"
                : "text-neutral-300 hover:text-white hover:bg-white/[0.06]"
            }`}
          >
            {sec.label}
          </button>
        );
      })}
    </nav>
  );
}
