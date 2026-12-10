"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Send, Shield } from "lucide-react";
import type { FaqItem } from "@/lib/types";

interface Msg {
  role: "assistant" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
}

const RULES: Array<{ keywords: string[]; reply: string; links: Array<{ label: string; href: string }> }> = [
  {
    keywords: ["pentest", "penetration", "hack", "security", "audit", "owasp", "vulnerability"],
    reply:
      "Karvion Technologies provides authorized cybersecurity testing—including web app security, API security, penetration testing, vulnerability audits, and Linux server hardening. Written authorization and scope definition are mandatory before any active testing.",
    links: [
      { label: "Cybersecurity Division", href: "/services/cybersecurity/" },
      { label: "Security Knowledge Centre", href: "/security-center/" },
      { label: "Request Security Assessment", href: "/contact/?kind=Security%20Assessment" },
    ],
  },
  {
    keywords: ["ai", "chatbot", "agent", "llm", "rag", "openai", "gemini", "claude", "ml"],
    reply:
      "Our AI Engineering team builds document-grounded RAG assistants, tool-calling AI agents, and OpenAI/Gemini/Claude integrations with strict schema validation and human handoff fallbacks.",
    links: [
      { label: "AI Development Services", href: "/services/ai-development/" },
      { label: "AI Chatbots", href: "/services/ai-chatbot-development/" },
    ],
  },
  {
    keywords: ["api", "gateway", "webhook", "rest", "integration"],
    reply:
      "API Engineering is one of our core specialties: custom REST/JSON APIs, webhook pipelines, rate limiting, API key management, and developer portals.",
    links: [
      { label: "API Development", href: "/services/api-development/" },
      { label: "API Security", href: "/services/api-security/" },
    ],
  },
  {
    keywords: ["price", "cost", "quote", "budget", "how much"],
    reply:
      "Because requirements vary, we issue tailored quotes after reviewing scope (Fixed-Price, Hourly, Dedicated, or Monthly Retainer). Try our indicative Cost Estimator or submit your brief for a formal quotation.",
    links: [
      { label: "Project Cost Estimator", href: "/project-estimator/" },
      { label: "Request a Quote", href: "/contact/?kind=Quote" },
    ],
  },
  {
    keywords: ["android", "ios", "mobile", "flutter", "react native", "app"],
    reply:
      "We build Android (Kotlin/Java/Flutter), iOS, and cross-platform mobile apps connected to hardened backend APIs, including Play Store / App Store publishing assistance.",
    links: [{ label: "Mobile App Development", href: "/services/mobile-app-development/" }],
  },
  {
    keywords: ["process", "work", "steps", "how long", "timeline"],
    reply:
      "Our 7-step lifecycle covers Initial Discussion, Requirement Analysis, Proposal & Planning, Execution, QA Testing, Deployment, and Ongoing Support.",
    links: [{ label: "How We Work", href: "/how-we-work/" }],
  },
  {
    keywords: ["telegram", "discord", "bot", "bots", "slash", "webhook bot"],
    reply:
      "We engineer custom Telegram bots (automated storefronts, payment webhooks, AI assistants, channel/group workflows) and Discord bots (slash commands, role/subscription gating, ticketing, and reseller integration).",
    links: [
      { label: "Telegram Bot Development", href: "/services/telegram-bot-development/" },
      { label: "Discord Bot Development", href: "/services/discord-bot-development/" },
      { label: "Request Bot Quote", href: "/contact/?kind=Quote" },
    ],
  },
  {
    keywords: ["vps", "server", "hosting", "ubuntu", "debian", "cloud", "ssh", "fail2ban"],
    reply:
      "We provide custom-sized NVMe Linux VPS selling & provisioning alongside full lifecycle VPS management—automated security updates, SSH/UFW/Fail2ban hardening, Docker isolation, Nginx TLS, and encrypted off-site backups.",
    links: [
      { label: "VPS & Cloud Hub", href: "/vps-cloud/" },
      { label: "VPS Selling & Hosting", href: "/services/vps-selling-hosting/" },
      { label: "VPS Management & Security", href: "/services/vps-management/" },
    ],
  },
  {
    keywords: ["resell", "reseller", "third-party", "third party", "storefront", "fulfillment"],
    reply:
      "We build authorized third-party selling platforms, B2B reseller portals, supplier API aggregators, and automated Web/Telegram/Discord digital storefronts with key/license delivery and wallet billing.",
    links: [
      { label: "Third-Party Reselling & Storefronts", href: "/services/digital-commerce-reselling/" },
      { label: "Custom API Development", href: "/services/api-development/" },
    ],
  },
];

export function CompanyAssistantClient({ faqs }: { faqs: FaqItem[] }) {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Welcome to the Karvion Technologies Assistant. This zero-cost assistant matches your question against our verified service catalog and approved FAQs—never fabricating prices or claims. How can we help today?",
      links: [
        { label: "Explore 14 Service Divisions", href: "/services/" },
        { label: "Interactive Project Planner", href: "/project-planner/" },
        { label: "Talk to Human Team", href: "/contact/" },
      ],
    },
  ]);
  const [input, setInput] = useState("");

  const handleAsk = (question: string) => {
    const q = question.trim();
    if (!q) return;
    const lower = q.toLowerCase();

    const matchedRule = RULES.find((r) => r.keywords.some((kw) => lower.includes(kw)));
    const matchedFaq = faqs.find(
      (f) =>
        f.question.toLowerCase().includes(lower) ||
        lower.split(/\s+/).some((w) => w.length > 3 && f.question.toLowerCase().includes(w))
    );

    let replyMsg: Msg;
    if (matchedRule) {
      replyMsg = { role: "assistant", text: matchedRule.reply, links: matchedRule.links };
    } else if (matchedFaq) {
      replyMsg = {
        role: "assistant",
        text: `${matchedFaq.question}\n\n${matchedFaq.answer}`,
        links: [
          { label: "View All FAQs", href: "/faq/" },
          { label: "Contact Engineering Team", href: "/contact/" },
        ],
      };
    } else {
      replyMsg = {
        role: "assistant",
        text: "I could not find an exact match in our approved FAQ catalog. You can prepare a structured project brief or message our team directly at admin@karviontechnologies.in.",
        links: [
          { label: "Project Planner", href: "/project-planner/" },
          { label: "Open Contact Form", href: "/contact/" },
        ],
      };
    }

    setMessages((prev) => [...prev, { role: "user", text: q }, replyMsg]);
    setInput("");
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/25 text-xs text-neutral-200 flex items-center gap-2.5">
        <Shield className="w-4 h-4 text-[#89AACC] shrink-0" />
        <span>
          Zero-Cost Verified Mode: Runs purely on approved Karvion FAQ &amp; routing rules (no paid external LLM API charges) with instant human escalation.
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
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase text-[#89AACC]">
                    <Bot className="w-3.5 h-3.5" /> Karvion Assistant
                  </div>
                )}
                <p className="whitespace-pre-line">{m.text}</p>
                {m.links && m.links.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.links.map((l) => (
                      <Link
                        key={l.href}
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
        </div>

        <div className="p-4 border-t border-white/10 bg-[#141414] space-y-3">
          <div className="flex flex-wrap gap-2">
            {[
              "Do you perform authorized penetration testing?",
              "Can you build a custom Telegram or Discord bot?",
              "Do you offer VPS selling and Linux management?",
              "Can you build a custom AI chatbot?",
              "How much does a SaaS or web app cost?",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleAsk(prompt)}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-neutral-300 hover:text-white cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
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
            <button type="submit" className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer">
              Ask <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
