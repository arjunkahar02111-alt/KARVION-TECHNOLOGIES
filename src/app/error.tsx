"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[80vh] bg-[#0a0a0a] text-white flex items-center justify-center px-6 pt-24">
      <div className="liquid-glass rounded-3xl p-8 border border-white/10 max-w-md text-center space-y-4">
        <h1 className="text-2xl font-display italic">Temporary Service Error</h1>
        <p className="text-xs text-neutral-400">
          An unexpected error occurred while rendering this view. Please try again or contact admin@karviontechnologies.in.
        </p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={reset} className="px-5 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
            Retry
          </button>
          <Link href="/" className="px-5 py-2 rounded-full liquid-glass text-xs text-white">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
