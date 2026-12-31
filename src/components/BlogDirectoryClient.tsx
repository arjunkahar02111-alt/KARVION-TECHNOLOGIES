"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Rss, Search, X } from "lucide-react";
import type { BlogPost } from "@/lib/types";

const CATEGORY_ALIASES: Record<string, string[]> = {
  "ethical hacking": ["cybersecurity"],
  "pentesting": ["cybersecurity"],
  "penetration testing": ["cybersecurity"],
  "network security": ["cybersecurity", "linux administration"],
  "saas engineering": ["software development", "api development"],
  "cloud computing": ["devops", "linux administration"],
};

export function BlogDirectoryClient({
  posts,
  categories,
  initialCategory = "All",
  initialQuery = "",
}: {
  posts: BlogPost[];
  categories: string[];
  initialCategory?: string;
  initialQuery?: string;
}) {
  const [activeCat, setActiveCat] = useState(initialCategory || "All");
  const [query, setQuery] = useState(initialQuery);

  // Show categories that have published posts first, plus allow selecting active filter if passed via URL
  const activeCategories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return categories.filter((c) => (counts.get(c) || 0) > 0 || c.toLowerCase() === activeCat.toLowerCase());
  }, [posts, categories, activeCat]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const catLow = activeCat.trim().toLowerCase();
    const aliasCats = CATEGORY_ALIASES[catLow] || [];
    return posts.filter((p) => {
      if (activeCat !== "All") {
        const postCatLow = p.category.toLowerCase();
        const tagMatch =
          aliasCats.length > 0 &&
          (aliasCats.includes(postCatLow) ||
            p.tags.some((t) => t.toLowerCase().includes(catLow) || catLow.includes(t.toLowerCase())));
        if (postCatLow !== catLow && !tagMatch) return false;
      }
      if (q && !`${p.title} ${p.excerpt} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [posts, activeCat, query]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-nowrap overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap gap-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter articles by category">
            <button
              type="button"
              role="tab"
              aria-selected={activeCat === "All"}
              onClick={() => setActiveCat("All")}
              className={`relative isolate px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeCat === "All"
                  ? "text-slate-950 font-semibold"
                  : "liquid-glass text-neutral-300 hover:text-white border border-white/10"
              }`}
            >
              {activeCat === "All" ? (
                <motion.span
                  layoutId="blogCatPill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white z-0"
                />
              ) : null}
              <span className="relative z-10">{`All Topics (${posts.length})`}</span>
            </button>
            {activeCategories.map((c) => {
              const isSelected = activeCat.toLowerCase() === c.toLowerCase();
              return (
                <button
                  key={c}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCat(c)}
                  className={`relative isolate px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? "text-slate-950 font-semibold"
                      : "liquid-glass text-neutral-300 hover:text-white border border-white/10"
                  }`}
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="blogCatPill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-white z-0"
                    />
                  ) : null}
                  <span className="relative z-10">{c}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/guides/"
              className="inline-flex items-center px-3.5 py-1.5 rounded-full liquid-glass text-xs text-neutral-300 hover:text-white"
            >
              Guides
            </Link>
            <Link
              href="/insights/"
              className="inline-flex items-center px-3.5 py-1.5 rounded-full liquid-glass text-xs text-neutral-300 hover:text-white"
            >
              Insights
            </Link>
            <a
              href="/rss.xml"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-sky-300 hover:text-white hover:border-sky-400/45 transition-colors"
            >
              <Rss className="w-3.5 h-3.5" /> RSS Feed
            </a>
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search engineering articles"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter articles by topic, technology, or keyword..."
            className="input-surface w-full rounded-full pl-11 pr-9 py-2.5 text-base sm:text-xs"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear article filter"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="liquid-glass rounded-2xl p-8 text-center text-sm text-neutral-300 space-y-3">
          <p>
            No published articles matched this topic filter yet. Explore all engineering articles or browse our{" "}
            <Link href="/services/cybersecurity/" className="text-[#89AACC] underline">
              Cybersecurity &amp; Authorized Security Services
            </Link>
            .
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCat("All");
              setQuery("");
            }}
            className="px-4 py-2 rounded-full bg-white text-black text-xs font-semibold cursor-pointer"
          >
            Show All Articles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}/`}
              className="liquid-glass rounded-2xl overflow-hidden border border-white/10 hover:border-white/25 transition-all flex flex-col justify-between group"
            >
              <div>
                {post.imageUrl ? (
                  <div className="h-48 sm:h-52 bg-[#0b0d12] overflow-hidden border-b border-white/10 relative">
                    <img
                      src={post.imageUrl.startsWith("/images/projects/") ? `${post.imageUrl}?v=2` : post.imageUrl}
                      alt={post.imageAlt || `${post.title} visual`}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] font-mono-tech uppercase text-[#89AACC]">
                      {post.category}
                    </span>
                  </div>
                ) : null}
                <div className="p-6 sm:p-7 pb-4">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech uppercase text-neutral-400 mb-3">
                    <span className="text-[#89AACC]">
                      {post.category} · {post.contentType}
                    </span>
                    <span className="sr-only"> — </span>
                    <span>{post.readingTime}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white group-hover:text-sky-300 transition-colors mb-2">
                    {post.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between mx-6 sm:mx-7 py-4 border-t border-white/10 text-xs text-neutral-400">
                <span>{post.publishedAt}</span>
                <span className="sr-only"> — </span>
                <span className="inline-flex items-center gap-1 text-white whitespace-nowrap">
                  Read Article <ArrowUpRight className="w-3.5 h-3.5 text-[#89AACC]" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
