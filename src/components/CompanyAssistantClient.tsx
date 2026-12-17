"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Loader2, Send, Shield, Sparkles } from "lucide-react";
import type { FaqItem } from "@/lib/types";

interface Msg {
  role: "assistant" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
  providerUsed?: string;
}

export function CompanyAssistantClient({ faqs }: { faqs: FaqItem[] }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Welcome to the Karvion Technologies AI Assistant. Ask anything about our 14 service divisions, AI & LLM architectures, authorized penetration testing, REST APIs, or managed Linux VPS clusters.",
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
            text: `${matchedFaq.question}\n\n${matchedFaq.answer}`,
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
      <div className="p-4 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/25 text-xs text-neutral-200 flex items-center gap-2.5">
        <Shield className="w-4 h-4 text-[#00C8FF] shrink-0" />
        <span>
          AI Grounded Concierge: Answers using verified Karvion services, projects, technical guides, and FAQs—never fabricating quotes or unverified claims.
        </span>
      </div>

      <div className="liquid-glass rounded-3xl border border-white/10 overflow-hidden">
        <div className="p-6 space-y-4 h-96 overflow-y-auto bg-black/30">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-3 ${
                  m.role === "user"
                    ? "bg-white text-black font-medium"
                    : "bg-[#141414] border border-white/10 text-neutral-200"
                }`}
              >
                {m.role === "assistant" && (
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech uppercase text-[#89AACC]">
                    <span className="inline-flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5 text-[#00C8FF]" /> Karvion AI Concierge
                    </span>
                    {m.providerUsed === "gemini" ? (
                      <span className="inline-flex items-center gap-1 text-[#00C8FF]">
                        <Sparkles className="w-3 h-3" /> Gemini
                      </span>
                    ) : null}
                  </div>
                )}
                <p className="whitespace-pre-line">{m.text}</p>
                {m.links && m.links.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.links.map((l) => (
                      <Link
                        key={l.href + l.label}
                        href={l.href}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-[11px] text-[#89AACC] hover:text-white"
                      >
                        {l.label} <ArrowRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading ? (
            <div className="flex items-center gap-2 text-xs font-mono-tech text-[#00C8FF]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Analyzing Karvion knowledge base...
            </div>
          ) : null}
        </div>

        <div className="p-4 border-t border-white/10 bg-[#141414] space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              "Do you perform authorized penetration testing?",
              "Can you build a custom Telegram or Discord bot?",
              "Do you offer VPS selling and Linux management?",
              "Can you build a custom AI agent or RAG API?",
              "How much does a SaaS or web app cost?",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void handleAsk(prompt)}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-neutral-300 hover:text-white cursor-pointer"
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
              aria-label="Ask Karvion Assistant"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, security authorization, AI, APIs, or quotes..."
              className="flex-1 bg-white/5 border border-white/15 rounded-full px-4 py-2.5 text-xs text-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Ask
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
