"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div
      className="min-h-[80vh] bg-[#06080d] text-white flex items-center justify-center px-6 pt-24 pb-16"
      style={{
        backgroundImage:
          "radial-gradient(50% 42% at 50% 25%, rgba(56,189,248,0.08) 0%, rgba(6,8,13,0) 70%), linear-gradient(to right, rgba(125,211,252,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.025) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 36px 36px, 36px 36px",
      }}
    >
      <div className="relative rounded-3xl p-8 sm:p-10 bg-[#090e18]/92 backdrop-blur-2xl border border-sky-300/[0.16] shadow-[0_32px_90px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)] max-w-md text-center space-y-4 overflow-hidden">
        <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <h1 className="font-tech text-2xl font-bold tracking-tight text-white">Temporary Service Error</h1>
        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          An unexpected error occurred while rendering this view. Please try again or contact admin@karviontechnologies.in.
        </p>
        <div className="flex justify-center gap-3 pt-1">
          <button type="button" onClick={reset} className="interactive-press px-5 py-2.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs cursor-pointer shadow-[0_6px_22px_rgba(56,189,248,0.28)]">
            Retry
          </button>
          <Link href="/" className="interactive-press px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-xs text-white transition-colors">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
