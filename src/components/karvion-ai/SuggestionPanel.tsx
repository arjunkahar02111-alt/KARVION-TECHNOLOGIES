"use client";

import React, { useMemo } from "react";
import { ArrowRight, Briefcase, Compass, Cpu, Headphones, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import type { ChatMessage } from "@/components/karvion-ai/types";

export interface SuggestionItem {
  category: string;
  label: string;
  prompt?: string;
  action?: "project_brief" | "human_support";
  icon?: "services" | "security" | "software" | "ai" | "team";
}

interface WelcomeExperienceProps {
  assistantName: string;
  welcomeSubtitle: string;
  reducedMotion: boolean;
  onSelectSuggestion: (item: SuggestionItem) => void;
}

const WELCOME_ACTIONS: SuggestionItem[] = [
  {
    category: "CAPABILITIES",
    label: "EXPLORE SERVICES",
    prompt: "What engineering and technology services does KARVION TECHNOLOGIES provide?",
    icon: "services",
  },
  {
    category: "INTAKE",
    label: "DISCUSS A PROJECT",
    action: "project_brief",
    icon: "software",
  },
  {
    category: "SECURITY",
    label: "CYBERSECURITY",
    prompt: "Does Karvion provide authorized penetration testing?",
    icon: "security",
  },
  {
    category: "DIRECT DESK",
    label: "TALK TO OUR TEAM",
    action: "human_support",
    icon: "team",
  },
];

const INITIAL_PROMPTS: SuggestionItem[] = [
  {
    category: "AI SOLUTIONS",
    label: "RAG pipelines & LLM agents",
    prompt: "What AI development and RAG capabilities does Karvion offer?",
    icon: "ai",
  },
  {
    category: "CUSTOM SOFTWARE",
    label: "SaaS, REST APIs & cloud",
    prompt: "How does Karvion build custom SaaS platforms and APIs?",
    icon: "software",
  },
  {
    category: "INFRASTRUCTURE",
    label: "Managed Linux VPS & hardening",
    prompt: "Do you offer VPS provisioning and Linux server security management?",
    icon: "services",
  },
];

function renderIcon(kind?: SuggestionItem["icon"]) {
  const cls = "w-3.5 h-3.5 text-[#00C8FF] shrink-0";
  switch (kind) {
    case "security":
      return <ShieldCheck className={cls} />;
    case "ai":
      return <Cpu className={cls} />;
    case "software":
      return <Briefcase className={cls} />;
    case "team":
      return <Headphones className={cls} />;
    case "services":
    default:
      return <Compass className={cls} />;
  }
}

export function WelcomeExperience({
  assistantName,
  welcomeSubtitle,
  reducedMotion,
  onSelectSuggestion,
}: WelcomeExperienceProps) {
  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Editorial Product Welcome */}
      <div className="p-4 rounded-xl bg-[#0B1424] border border-[#202B3B] space-y-2.5">
        <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#00C8FF]">
          {assistantName} · VERIFIED KNOWLEDGE ENGINE
        </div>
        <h3 className="text-[19px] leading-[1.28] font-semibold tracking-tight text-white">
          A smarter way to explore technology.
        </h3>
        <p className="text-[13px] leading-[1.6] text-[#C8D1DC]">{welcomeSubtitle}</p>
      </div>

      {/* Primary 2x2 Curated Action Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {WELCOME_ACTIONS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelectSuggestion(item)}
            className="group text-left p-3.5 rounded-xl bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] hover:bg-[#151D2B] transition-colors cursor-pointer min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087CFF]"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#94A3B8]">
                {item.category}
              </span>
              {renderIcon(item.icon)}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12.5px] font-semibold tracking-tight text-white">
                {item.label}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#00C8FF] group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
          </button>
        ))}
      </div>

      {/* Secondary Technical Explorations */}
      <div className="space-y-2">
        <div className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#94A3B8] px-0.5">
          Suggested Starting Topics
        </div>
        <div className="space-y-1.5">
          {INITIAL_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className="group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#0B1424]/70 border border-[#202B3B] hover:border-[#087CFF] hover:bg-[#151D2B] text-left transition-colors cursor-pointer min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#087CFF]"
            >
              <div className="min-w-0">
                <div className="font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[#087CFF]">
                  {item.category}
                </div>
                <div className="text-[12.5px] font-medium text-[#C8D1DC] group-hover:text-white truncate">
                  {item.label}
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] group-hover:text-[#00C8FF] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

interface SuggestionPanelProps {
  messages: ChatMessage[];
  backendFollowUps: string[];
  pathname: string;
  onSelectSuggestion: (item: SuggestionItem) => void;
}

export function SuggestionPanel({
  messages,
  backendFollowUps,
  pathname,
  onSelectSuggestion,
}: SuggestionPanelProps) {
  const askedTexts = useMemo(
    () => new Set(messages.filter((m) => m.role === "user").map((m) => m.text.trim().toLowerCase())),
    [messages]
  );

  const lastAssistant = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === "assistant") return messages[i];
    }
    return null;
  }, [messages]);

  const suggestions = useMemo(() => {
    const items: SuggestionItem[] = [];
    const seen = new Set<string>();
    const add = (item: SuggestionItem) => {
      const key = (item.prompt || item.label).trim().toLowerCase();
      if (askedTexts.has(key) || seen.has(key)) return;
      seen.add(key);
      items.push(item);
    };

    const lastText = `${lastAssistant?.text || ""} ${lastAssistant?.intent || ""} ${pathname}`.toLowerCase();

    if (/penetration|cybersecurity|owasp|security|audit|roe/.test(lastText)) {
      add({
        category: "SECURITY SCOPE",
        label: "What does written authorization & RoE require?",
        prompt: "What is required for written authorization and Rules of Engagement?",
      });
      add({
        category: "NEXT STEP",
        label: "Discuss a security assessment",
        action: "project_brief",
      });
    } else if (/software|saas|api|rag|ai|vps|cloud|bot/.test(lastText)) {
      add({
        category: "ARCHITECTURE",
        label: "How does Karvion structure milestones & delivery?",
        prompt: "How does Karvion structure engineering milestones and delivery?",
      });
      add({
        category: "PROJECT INTAKE",
        label: "Start a guided project brief",
        action: "project_brief",
      });
    }

    for (const f of backendFollowUps) {
      if (items.length >= 3) break;
      const low = f.toLowerCase();
      if (low.includes("project brief")) {
        add({ category: "INTAKE", label: f, action: "project_brief" });
      } else if (low.includes("human")) {
        add({ category: "ESCALATION", label: f, action: "human_support" });
      } else {
        add({ category: "FOLLOW-UP", label: f, prompt: f });
      }
    }

    if (items.length < 2) {
      add({
        category: "CONTACT",
        label: "Connect with our engineering team",
        action: "human_support",
      });
    }

    return items.slice(0, 3);
  }, [askedTexts, backendFollowUps, lastAssistant, pathname]);

  if (suggestions.length === 0) return null;

  return (
    <div className="px-3.5 py-2 bg-[#0B1424]/85 border-t border-[#202B3B] flex items-center gap-2 overflow-x-auto">
      {suggestions.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelectSuggestion(item)}
          className="group shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] hover:bg-[#151D2B] text-left transition-colors cursor-pointer"
        >
          <span className="font-mono-tech text-[9px] uppercase tracking-[0.12em] text-[#00C8FF]">
            {item.category}
          </span>
          <span className="text-[11.5px] font-medium text-[#C8D1DC] group-hover:text-white whitespace-nowrap">
            {item.label}
          </span>
          <ArrowRight className="w-3 h-3 text-[#94A3B8] group-hover:text-[#00C8FF]" />
        </button>
      ))}
    </div>
  );
}
