"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import type { FaqItem } from "@/lib/types";

export function FaqExplorer({ faqs, initialQuery = "" }: { faqs: FaqItem[]; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [cat, setCat] = useState("All");
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(faqs.map((f) => f.category)))],
    [faqs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((f) => {
      if (cat !== "All" && f.category !== cat) return false;
      if (!q) return true;
      return `${f.question} ${f.answer} ${f.category}`.toLowerCase().includes(q);
    });
  }, [faqs, cat, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#89AACC] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search frequently asked questions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions (e.g. penetration testing, API, mobile, quotes)..."
            className="w-full bg-[#141414] border border-white/15 rounded-full pl-11 pr-4 py-2.5 text-base sm:text-xs text-white placeholder-neutral-400 focus:border-[#89AACC]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors ${
                cat === c
                  ? "bg-white text-black font-semibold"
                  : "liquid-glass text-neutral-300 hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="liquid-glass rounded-2xl p-8 text-center text-xs text-neutral-400">
            No matching questions found. Please contact us at admin@karviontechnologies.in.
          </div>
        ) : (
          filtered.map((f) => {
            const isOpen = openId === f.id;
            return (
              <div key={f.id} id={f.id} className="liquid-glass rounded-2xl border border-white/10 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : f.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer hover:bg-white/[0.02]"
                  aria-expanded={isOpen}
                >
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase text-[#89AACC] block mb-1">
                      {f.category}
                    </span>
                    <span className="text-sm sm:text-base font-medium text-white">{f.question}</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-neutral-300 font-light leading-relaxed border-t border-white/5">
                    {f.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
