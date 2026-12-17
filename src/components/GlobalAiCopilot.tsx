"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Bot, Loader2, Send, Sparkles, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  links?: Array<{ label: string; href: string }>;
}

function getContextualPrompts(pathname: string): string[] {
  if (pathname.includes("/vps") || pathname.includes("/cloud")) {
    return [
      "What comes included with Karvion Ubuntu VPS management?",
      "How do you handle automated backups and firewall hardening?",
      "How do I request a custom NVMe VPS cluster quote?",
    ];
  }
  if (pathname.includes("/penetration-testing") || pathname.includes("/cybersecurity") || pathname.includes("/security")) {
    return [
      "How does Karvion scope an authorized penetration test?",
      "What OWASP vulnerabilities do you verify manually?",
      "How do I submit written authorization for a security audit?",
    ];
  }
  if (pathname.includes("/blog")) {
    return [
      "Summarize Karvion's latest AI & security engineering guides.",
      "How can Karvion build a production LLM gateway for us?",
      "How do email blog alerts work if I subscribe?",
    ];
  }
  return [
    "What software, AI, and API services does Karvion deliver?",
    "How do I get an indicative estimate or custom project quote?",
    "Can Karvion build custom Telegram/Discord bots & payment APIs?",
  ];
}

export function GlobalAiCopilot() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! I'm Karvion AI Concierge. Ask any question about our software, AI agents, REST APIs, cybersecurity audits, or managed VPS infrastructure.",
    },
  ]);
  const [followUps, setFollowUps] = useState<string[]>(() => getContextualPrompts("/"));
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const starters = useMemo(() => getContextualPrompts(pathname), [pathname]);

  useEffect(() => {
    setFollowUps(starters);
  }, [starters]);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const ask = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || loading) return;
    const nextHistory = [...messages, { role: "user" as const, text: q }];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          pagePath: pathname,
          history: messages.slice(-4).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: json?.error?.message || "Unable to reach the AI assistant right now. Explore our full hub or contact us directly.",
            links: [
              { label: "Open Full Assistant", href: "/assistant/" },
              { label: "Contact Team", href: "/contact/" },
            ],
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            text: json.data.answer,
            links: json.data.links,
          },
        ]);
        if (Array.isArray(json.data.followUps) && json.data.followUps.length > 0) {
          setFollowUps(json.data.followUps);
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Network connection interrupted. Please retry or visit /contact/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Launcher (positioned cleanly at bottom-left on mobile / bottom-right above Scroll-to-Top) */}
      <AnimatePresence>
        {!open ? (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.92 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpen(true)}
            aria-label="Open Karvion AI Concierge"
            className="fixed bottom-16 right-4 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] font-semibold text-xs shadow-[0_12px_34px_rgba(8,124,255,0.45)] hover:scale-[1.03] active:scale-[0.97] transition-transform cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ask Karvion AI</span>
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Slide-Up Glassmorphic Copilot Drawer */}
      <AnimatePresence>
        {open ? (
          <motion.aside
            role="dialog"
            aria-modal="false"
            aria-label="Karvion AI Concierge"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[400px] z-[66] rounded-3xl border border-[#00C8FF]/30 bg-[#080D16]/95 backdrop-blur-xl shadow-[0_24px_80px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[78vh]"
          >
            <div className="px-4 py-3 border-b border-white/10 bg-[#0B1424]/90 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#087CFF]/20 border border-[#00C8FF]/40 flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-[#00C8FF]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Karvion AI Concierge</div>
                  <div className="text-[10px] font-mono-tech text-[#00C8FF]">Grounded Live Knowledge</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Link
                  href="/assistant/"
                  onClick={() => setOpen(false)}
                  className="text-[10px] font-mono-tech text-neutral-400 hover:text-white px-2 py-1 rounded-full bg-white/5"
                >
                  Expand
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Concierge"
                  className="p-1.5 rounded-full bg-white/5 text-neutral-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === "user"
                        ? "bg-white text-[#080D16] font-medium"
                        : "bg-[#0B1424] border border-white/10 text-neutral-200"
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.links && m.links.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 mt-2.5 pt-2 border-t border-white/10">
                        {m.links.map((l) => (
                          <Link
                            key={l.href + l.label}
                            href={l.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#087CFF]/20 border border-[#00C8FF]/35 text-[10px] text-[#00C8FF] hover:text-white"
                          >
                            {l.label} <ArrowRight className="w-2.5 h-2.5" />
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
              {loading ? (
                <div className="flex items-center gap-2 text-[11px] font-mono-tech text-[#00C8FF]">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Thinking with Karvion knowledge...
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            {/* Contextual Follow-up Prompts */}
            <div className="px-3.5 py-2 border-t border-white/10 bg-black/30 flex gap-1.5 overflow-x-auto">
              {followUps.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => void ask(q)}
                  className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 hover:border-[#00C8FF]/50 text-[10px] text-neutral-300 hover:text-white whitespace-nowrap cursor-pointer shrink-0"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void ask(input);
              }}
              className="p-3 border-t border-white/10 bg-[#0B1424]/70 flex items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about services, stack, pricing, security..."
                className="flex-1 bg-white/5 border border-white/15 focus:border-[#00C8FF] rounded-full px-3.5 py-2 text-xs text-white placeholder-neutral-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send question"
                className="w-8 h-8 rounded-full bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] flex items-center justify-center cursor-pointer disabled:opacity-45 shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
