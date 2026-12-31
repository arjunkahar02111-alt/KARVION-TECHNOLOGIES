"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";

/**
 * Slim top-of-viewport reading progress bar for long-form blog articles.
 */
export function BlogReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = document.documentElement;
      const maxScroll = Math.max(1, el.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setPct(Math.round(ratio * 100));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent"
    >
      <div
        className="h-full accent-gradient transition-[width] duration-100 ease-out"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/**
 * Styled code snippet container with a one-click copy action.
 */
export function BlogCodeBlock({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#07090d]">
      <div className="px-4 py-2 border-b border-white/10 bg-white/[0.03] flex items-center justify-between gap-2">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy ${label} code snippet`}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-mono-tech text-neutral-300 hover:text-white cursor-pointer transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-[#89AACC]" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs font-mono-tech text-emerald-200/95 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * One-click copy link control in article metadata bar.
 */
export function BlogCopyPermalinkButton() {
  const [copied, setCopied] = useState(false);

  const copyUrl = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (!url) return;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copyUrl}
      className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono-tech text-[#89AACC] hover:text-white cursor-pointer transition-colors"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-emerald-400" />
          <span className="text-emerald-300">Link Copied</span>
        </>
      ) : (
        <>
          <Link2 className="w-3 h-3" />
          <span>Copy Link</span>
        </>
      )}
    </button>
  );
}

/**
 * Sticky sidebar Table of Contents that tracks the visible section heading.
 */
export function BlogStickyToc({ headings }: { headings: string[] }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (headings.length === 0) return;
    const targets = headings
      .map((_, i) => document.getElementById(`sec-${i}`))
      .filter((el): el is HTMLElement => Boolean(el));
    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.id.replace("sec-", ""));
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [headings]);

  return (
    <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-3">
      <div className="text-xs font-mono-tech uppercase text-[#89AACC]">Table of Contents</div>
      <ul className="space-y-2 text-xs">
        {headings.map((heading, idx) => {
          const active = idx === activeIdx;
          return (
            <li key={heading}>
              <a
                href={`#sec-${idx}`}
                className={`block pl-2.5 border-l-2 transition-colors ${
                  active
                    ? "border-[#89AACC] text-white font-medium"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                {idx + 1}. {heading.replace(/^\d+\.\s*/, "")}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
