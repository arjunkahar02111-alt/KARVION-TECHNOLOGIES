"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { contactHref } from "@/lib/links";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Columns3,
  FileText,
  Search,
  X,
} from "lucide-react";
import {
  DIVISION_CATEGORIES,
  DivisionCategoryId,
  filterDivisions,
} from "@/data/divisionFilters";
import type { ServiceDivision, ServiceItem } from "@/lib/types";

export function ServicesDirectoryClient({
  divisions,
  services,
}: {
  divisions: ServiceDivision[];
  services: ServiceItem[];
}) {
  const [category, setCategory] = useState<DivisionCategoryId>("all");
  const [query, setQuery] = useState("");
  const [compareSlugs, setCompareSlugs] = useState<string[]>(() =>
    services.slice(0, 3).map((s) => s.slug)
  );
  const [showCompare, setShowCompare] = useState(false);

  const visibleDivisions = useMemo(
    () => filterDivisions(divisions, category, query),
    [divisions, category, query]
  );

  const comparedServices = useMemo(
    () =>
      compareSlugs
        .map((slug) => services.find((s) => s.slug === slug))
        .filter((s): s is ServiceItem => Boolean(s)),
    [compareSlugs, services]
  );

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  }

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
      {/* Filter Bar, Search & Actions */}
      <div className="liquid-glass rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3.5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-nowrap overflow-x-auto pb-1 pr-6 sm:pr-0 sm:pb-0 sm:flex-wrap sm:overflow-visible items-center gap-1.5 min-w-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,black_88%,transparent)] sm:[mask-image:none]">
            {DIVISION_CATEGORIES.map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`relative isolate px-3 py-1.5 rounded-full text-[11.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? "text-slate-950 font-semibold"
                      : "bg-white/5 border border-white/10 text-neutral-300 hover:text-white hover:border-[#89AACC]/50"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="servicesDirCatPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white z-0"
                    />
                  )}
                  <span className="relative z-10">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowCompare((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap cursor-pointer transition-colors ${
                showCompare
                  ? "accent-gradient text-black font-semibold border-transparent"
                  : "bg-white/5 border-white/15 text-[#89AACC] hover:text-white"
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              {showCompare ? "Hide Comparison" : `Compare Services (${comparedServices.length})`}
            </button>
            <Link
              href="/company-profile/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-200 hover:text-white hover:border-[#89AACC]/50 whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5 text-[#89AACC]" /> Company Profile Brief
            </Link>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Filter service divisions"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search divisions or tech..."
            className="input-surface w-full rounded-full pl-11 pr-10 py-2.5 text-base sm:text-xs"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear service search"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Interactive Side-by-Side Service Comparison */}
      <AnimatePresence>
        {showCompare && (
          <motion.section
            id="compare"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="liquid-glass-strong rounded-2xl p-6 sm:p-8 border border-[#89AACC]/35 space-y-6"
          >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#89AACC]">
                Service Comparison Matrix
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mt-1">
                Compare Engineering Capabilities Side-by-Side
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Select up to 3 dedicated services below to compare deliverables, stack, and scope controls.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCompare(false)}
              className="self-start px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>

          {/* Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {services.map((svc) => {
              const selected = compareSlugs.includes(svc.slug);
              return (
                <button
                  key={svc.slug}
                  type="button"
                  onClick={() => toggleCompare(svc.slug)}
                  className={`px-3 py-1.5 rounded-full text-[11px] border transition-colors cursor-pointer ${
                    selected
                      ? "bg-[#89AACC]/25 border-[#89AACC] text-white font-medium"
                      : "bg-white/[0.03] border-white/10 text-neutral-400 hover:text-white"
                  }`}
                >
                  {selected ? "✓ " : "+ "}
                  {svc.title}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparedServices.map((svc) => (
              <div
                key={svc.slug}
                className="rounded-xl bg-black/55 border border-white/10 p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#89AACC]">
                      {svc.divisionTitle}
                    </div>
                    <h3 className="text-base font-semibold tracking-tight text-white mt-0.5">{svc.title}</h3>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{svc.tagline}</p>
                  </div>

                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 mb-1.5">
                      Key Deliverables
                    </div>
                    <ul className="space-y-1">
                      {svc.deliverables.slice(0, 4).map((d) => (
                        <li key={d} className="text-[11px] text-neutral-200 flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-[#89AACC] shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-400 mb-1.5">
                      Core Technologies
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {svc.technologies.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="text-[11px] pt-1">
                    <span className="text-neutral-400">Authorization Scope: </span>
                    <span className={svc.requiresAuthorizationNotice ? "text-amber-300" : "text-emerald-300"}>
                      {svc.requiresAuthorizationNotice ? "Signed Scope Mandatory" : "Standard NDA / SOW"}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <Link
                    href={`/services/${svc.slug}/`}
                    className="text-xs font-medium text-[#89AACC] hover:text-white inline-flex items-center gap-1"
                  >
                    Full Specs <ArrowRight className="w-3 h-3" />
                  </Link>
                  <Link
                    href={contactHref({ service: svc.title })}
                    className="px-3.5 py-1.5 rounded-full accent-gradient text-black font-semibold text-[11px]"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            ))}
          </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Filtered Division Cards */}
      {visibleDivisions.length === 0 ? (
        <div className="liquid-glass rounded-2xl p-10 border border-white/10 text-center space-y-3">
          <p className="text-sm text-neutral-300">No service divisions matched &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setQuery("");
            }}
            className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {visibleDivisions.map((div, index) => {
            const matchingPages = services.filter((s) => s.divisionSlug === div.slug);
            return (
              <section
                key={div.slug}
                id={div.slug}
                className="liquid-glass card-elevate rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-white/10 pb-6">
                  <div>
                    <span className="text-[11px] font-medium text-[#89AACC] uppercase tracking-[0.16em]">
                      Division {String(index + 1).padStart(2, "0")} · {div.subServices.length} Capabilities
                    </span>
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mt-1">{div.title}</h2>
                    <p className="text-[13px] sm:text-sm text-neutral-300 font-light mt-2 max-w-3xl leading-relaxed">
                      {div.summary}
                    </p>
                  </div>
                  <Link
                    href={contactHref({ service: div.title })}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs shrink-0 self-start"
                  >
                    Enquire About {div.shortTitle} <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {div.requiresAuthorizationNotice && div.authorizationSummary ? (
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                    <span>{div.authorizationSummary}</span>
                  </div>
                ) : null}

                <div>
                  <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-400 mb-3">
                    Included Service Capabilities
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {div.subServices.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.025] border border-white/10 text-xs text-neutral-200 before:content-[''] before:w-1.5 before:h-1.5 before:rounded-full before:bg-[#89AACC] before:shrink-0"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {matchingPages.length > 0 ? (
                  <div className="pt-2">
                    <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-400 mb-3">
                      Dedicated Service Pages
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {matchingPages.map((p) => (
                        <Link
                          key={p.slug}
                          href={`/services/${p.slug}/`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0d1320] border border-white/15 hover:border-sky-400/60 text-xs text-white transition-colors"
                        >
                          {p.title} <span aria-hidden="true" className="text-[#89AACC]">→</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
