"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Loader2, Shield } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import { EditorialMarkdown, SourceCard } from "@/components/karvion-ai/ResponseCards";
import { ThinkingIndicator } from "@/components/karvion-ai/ThinkingIndicator";
import type { AiSourceItem } from "@/components/karvion-ai/types";
import type { FaqItem } from "@/lib/types";

interface Msg {
  role: "assistant" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
  sources?: AiSourceItem[];
  providerUsed?: string;
}

export function CompanyAssistantClient({ faqs }: { faqs: FaqItem[] }) {
  const prefersReduced = Boolean(useReducedMotion());
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Explore our 14 service divisions, AI & RAG architectures, authorized penetration testing, REST APIs, or managed Linux VPS clusters.",
      links: [
        { label: "Explore 14 Service Divisions", href: "/services/" },
        { label: "Interactive Project Planner", href: "/project-planner/" },
        { label: "Talk to Human Team", href: "/contact/" },
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async (question: string) => {
    const q = question.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          pagePath: "/assistant/",
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = await res.json().catch(() => null);

      if (res.ok && json?.ok && json.data?.answer) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: json.data.answer,
            links: json.data.links,
            sources: Array.isArray(json.data.sourcesUsed) ? json.data.sourcesUsed : [],
            providerUsed: json.data.providerUsed,
          },
        ]);
        return;
      }
    } catch {
      // fall through cleanly to deterministic local FAQ match
    } finally {
      setLoading(false);
    }

    const lower = q.toLowerCase();
    const matchedFaq = faqs.find(
      (f) =>
        f.question.toLowerCase().includes(lower) ||
        lower.split(/\s+/).some((w) => w.length > 3 && f.question.toLowerCase().includes(w))
    );
    setMessages((prev) => [
      ...prev,
      matchedFaq
        ? {
            role: "assistant",
            text: `**${matchedFaq.question}**\n\n${matchedFaq.answer}`,
            links: [
              { label: "View All FAQs", href: "/faq/" },
              { label: "Contact Engineering Team", href: "/contact/" },
            ],
          }
        : {
            role: "assistant",
            text: "For custom requirements, prepare a structured project brief in the Planner or message our engineering team directly.",
            links: [
              { label: "Project Planner", href: "/project-planner/" },
              { label: "Open Contact Form", href: "/contact/" },
            ],
          },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-neutral-300 flex items-center gap-3">
        <Shield className="w-4 h-4 text-[#89AACC] shrink-0" />
        <span>
          <strong className="text-white">KARVION AI · Company Support &amp; Scope:</strong> Answers directly from verified Karvion services, projects, technical guides, and FAQs without inventing quotes or unverified claims.
        </span>
      </div>

      <div className="rounded-2xl bg-[#06080d]/95 backdrop-blur-2xl border border-sky-300/[0.16] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.06)]">
        <div className="relative px-5 py-3.5 bg-[#090e18]/95 border-b border-white/[0.08] flex items-center justify-between">
          <div className="laser-divider absolute bottom-0 inset-x-0 pointer-events-none" aria-hidden="true" />
          <div className="flex items-center gap-3">
            <KarvionBrandEmblem size={32} state={loading ? "processing" : "idle"} active={loading} reducedMotion={prefersReduced} />
            <div>
              <div className="flex items-center gap-2">
                <div className="font-tech text-[13px] font-bold tracking-[0.04em] text-white">KARVION CONCIERGE</div>
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" aria-hidden="true" />
              </div>
              <div className="text-[11px] text-slate-400">
                Services, documentation &amp; scoping
              </div>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 font-mono-tech text-[10px] text-emerald-300">
            Online
          </span>
        </div>

        <div
          className="p-5 sm:p-6 space-y-5 h-[420px] overflow-y-auto overflow-x-hidden bg-[#06080d]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(125,211,252,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.025) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        >
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "user" ? (
                <div className="max-w-xl px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#e0f2fe] via-[#bae6fd] to-[#7cc4fa] text-slate-950 text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(56,189,248,0.22),inset_0_1px_0_rgba(255,255,255,0.75)]">
                  <p className="whitespace-pre-line">{m.text}</p>
                </div>
              ) : (
                <div className="max-w-2xl w-full pl-3.5 py-2.5 pr-3 rounded-r-xl border-l-2 border-sky-400/45 bg-[#0b101b]/55 space-y-3">
                  <div className="flex items-center gap-2">
                    <KarvionBrandEmblem size={20} state="complete" reducedMotion={prefersReduced} />
                    <span className="font-tech text-[11.5px] font-bold tracking-[0.04em] text-white">
                      KARVION CONCIERGE
                    </span>
                  </div>
                  <EditorialMarkdown text={m.text} />
                  {m.sources && m.sources.length > 0 ? (
                    <div className="space-y-1.5">
                      {m.sources.slice(0, 2).map((src) => (
                        <SourceCard key={src.id} source={src} />
                      ))}
                    </div>
                  ) : m.links && m.links.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {m.links.map((l) => (
                        <Link
                          key={l.href + l.label}
                          href={l.href}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-sky-400/50 text-[11.5px] text-slate-200 hover:text-white transition-colors"
                        >
                          {l.label} <ArrowRight className="w-3 h-3 text-sky-300" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          ))}
          {loading ? <ThinkingIndicator state="processing" reducedMotion={prefersReduced} /> : null}
        </div>

        <div className="p-4 border-t border-white/[0.08] bg-[#080c14]/98 space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              "Does Karvion provide authorized penetration testing?",
              "Can you build a custom Telegram or Discord bot?",
              "Do you offer VPS selling and Linux management?",
              "Can you build a custom AI agent or RAG API?",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void handleAsk(prompt)}
                className="interactive-press px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-sky-400/50 hover:bg-sky-400/[0.07] text-[11px] text-slate-200 hover:text-white cursor-pointer transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleAsk(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              aria-label="Ask Karvion Concierge"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, security audits, or VPS hosting..."
              className="input-surface flex-1 min-h-[44px] rounded-xl px-4 py-2.5 text-base sm:text-sm focus:outline-none focus:border-sky-400/60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="interactive-press min-h-[44px] px-5 py-2.5 rounded-xl accent-gradient hover:opacity-95 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 transition-all shadow-[0_6px_22px_rgba(56,189,248,0.28)]"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
