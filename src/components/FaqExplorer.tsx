"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search, X } from "lucide-react";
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
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="relative w-full max-w-2xl">
          <Search className="w-4 h-4 text-sky-300 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            aria-label="Search frequently asked questions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAQs, APIs, security, quotes..."
            className="input-surface w-full rounded-full pl-11 pr-10 py-3 text-base sm:text-sm"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear FAQ search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
          {categories.map((c) => {
            const active = cat === c;
            return (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCat(c)}
                className={`relative isolate px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors ${
                  active
                    ? "text-slate-950 font-semibold"
                    : "liquid-glass text-slate-300 hover:text-white border border-white/10"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="faqCategoryPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white z-0"
                  />
                ) : null}
                <span className="relative z-10">{c}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 text-center text-xs sm:text-sm text-slate-300">
            No matching questions found. Please contact us at{" "}
            <a href="mailto:admin@karviontechnologies.in" className="text-sky-300 hover:underline font-mono-tech">
              admin@karviontechnologies.in
            </a>
            .
          </div>
        ) : (
          filtered.map((f) => {
            const isOpen = openId === f.id;
            return (
              <div
                key={f.id}
                id={f.id}
                className={`liquid-glass rounded-2xl border overflow-hidden transition-colors ${
                  isOpen ? "border-sky-400/35" : "border-white/10 hover:border-white/20"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : f.id)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer hover:bg-white/[0.02] transition-colors"
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 space-y-1">
                    <span className="text-[10px] font-mono-tech uppercase tracking-[0.12em] text-[#89AACC] block">
                      {f.category}
                    </span>
                    <span className="sr-only"> — </span>
                    <span className="text-sm sm:text-base font-medium text-white leading-snug block">
                      {f.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-sky-300" : "text-slate-400"
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5 pt-3 text-xs sm:text-sm text-slate-300 font-light leading-relaxed border-t border-white/[0.07]">
                        {f.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
