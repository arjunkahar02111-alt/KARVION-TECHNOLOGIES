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
      <div className="p-4 rounded-xl bg-[#0B1424] border border-[#202B3B] text-xs text-[#C8D1DC] flex items-center gap-3">
        <Shield className="w-4 h-4 text-[#00C8FF] shrink-0" />
        <span>
          <strong className="text-white">KARVION AI · Verified Knowledge Engine:</strong> Answers strictly from verified Karvion services, projects, technical guides, and FAQs without inventing quotes or unverified claims.
        </span>
      </div>

      <div className="rounded-2xl bg-[#080D16] border border-[#202B3B] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
        <div className="px-5 py-3.5 bg-[#0B1424] border-b border-[#202B3B] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <KarvionBrandEmblem size={32} state={loading ? "processing" : "idle"} active={loading} reducedMotion={prefersReduced} />
            <div>
              <div className="text-xs font-semibold text-white">KARVION AI</div>
              <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#00C8FF]">
                INTELLIGENT CORPORATE CONCIERGE
              </div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#151D2B] border border-[#202B3B] font-mono-tech text-[10px] text-[#C8D1DC]">
            AI ASSISTANT
          </span>
        </div>

        <div className="p-5 sm:p-6 space-y-5 h-[420px] overflow-y-auto bg-[#080D16]">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role === "user" ? (
                <div className="max-w-xl px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#087CFF] to-[#0663D1] text-white text-xs sm:text-sm font-medium">
                  <p className="whitespace-pre-line">{m.text}</p>
                </div>
              ) : (
                <div className="max-w-2xl w-full pl-3.5 border-l border-[#202B3B] space-y-3">
                  <div className="flex items-center gap-2">
                    <KarvionBrandEmblem size={20} state="complete" reducedMotion={prefersReduced} />
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.12em] text-white font-semibold">
                      KARVION AI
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
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] text-[11px] text-[#C8D1DC] hover:text-white"
                        >
                          {l.label} <ArrowRight className="w-3 h-3 text-[#00C8FF]" />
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

        <div className="p-4 border-t border-[#202B3B] bg-[#0B1424] space-y-3">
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
                className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] text-[11px] text-[#C8D1DC] hover:text-white cursor-pointer transition-colors"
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
              aria-label="Ask KARVION AI"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask KARVION AI anything..."
              className="flex-1 min-h-[44px] bg-[#111827] border border-[#202B3B] focus:border-[#087CFF] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-[#94A3B8] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#087CFF] hover:bg-[#1989FF] text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
