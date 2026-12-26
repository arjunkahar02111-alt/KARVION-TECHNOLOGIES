"use client";

import React, { useMemo } from "react";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Compass,
  Headphones,
  HelpCircle,
  Layers,
  Wrench,
} from "lucide-react";
import { motion } from "framer-motion";
import type { ChatMessage } from "@/components/karvion-ai/types";

export interface SuggestionItem {
  category: string;
  label: string;
  prompt?: string;
  action?: "project_brief" | "human_support";
  icon?: "general" | "services" | "project" | "support" | "pricing" | "contact";
}

interface WelcomeExperienceProps {
  assistantName: string;
  welcomeSubtitle: string;
  reducedMotion: boolean;
  onSelectSuggestion: (item: SuggestionItem) => void;
}

const WELCOME_ACTIONS: SuggestionItem[] = [
  {
    category: "General",
    label: "General Enquiry",
    prompt: "What is KARVION TECHNOLOGIES, where are you based, and how do you work with clients?",
    icon: "general",
  },
  {
    category: "Capabilities",
    label: "Services & Solutions",
    prompt: "What engineering and technology services does KARVION TECHNOLOGIES provide?",
    icon: "services",
  },
  {
    category: "Scope",
    label: "Project Discussion",
    action: "project_brief",
    icon: "project",
  },
  {
    category: "Support",
    label: "Technical Support",
    prompt: "How do I get technical support, report an issue, or request Linux VPS and server maintenance?",
    icon: "support",
  },
  {
    category: "Engagement",
    label: "Pricing & Consultation",
    prompt: "How does Karvion structure pricing, fixed milestones, and technical consultations?",
    icon: "pricing",
  },
  {
    category: "Human Desk",
    label: "Contact Our Team",
    action: "human_support",
    icon: "contact",
  },
];

const INITIAL_PROMPTS: SuggestionItem[] = [
  {
    category: "Security",
    label: "How does written-authorization penetration testing work?",
    prompt: "Does Karvion provide authorized penetration testing?",
    icon: "services",
  },
  {
    category: "Software & APIs",
    label: "How do you architect SaaS platforms and REST APIs?",
    prompt: "How does Karvion build custom SaaS platforms and APIs?",
    icon: "project",
  },
];

function renderIcon(kind?: SuggestionItem["icon"]) {
  const cls = "w-4 h-4 text-[#89AACC] shrink-0";
  switch (kind) {
    case "general":
      return <HelpCircle className={cls} />;
    case "services":
      return <Layers className={cls} />;
    case "project":
      return <Briefcase className={cls} />;
    case "support":
      return <Wrench className={cls} />;
    case "pricing":
      return <Calculator className={cls} />;
    case "contact":
      return <Headphones className={cls} />;
    default:
      return <Compass className={cls} />;
  }
}

export function WelcomeExperience({
  welcomeSubtitle,
  reducedMotion,
  onSelectSuggestion,
}: WelcomeExperienceProps) {
  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC]">
          Your Digital Support Desk
        </div>
        <h3 className="text-[16.5px] leading-snug font-semibold tracking-tight text-white">
          Hello! Welcome. How can we make things easier for you today?
        </h3>
        <p className="text-[12.5px] leading-relaxed text-neutral-300">{welcomeSubtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {WELCOME_ACTIONS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelectSuggestion(item)}
            className="group text-left p-3 rounded-xl bg-[#14171f] border border-white/10 hover:border-[#89AACC]/60 hover:bg-[#191d27] transition-colors cursor-pointer min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              {renderIcon(item.icon)}
              <ArrowRight className="w-3 h-3 text-neutral-500 group-hover:text-[#89AACC] group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
            <div className="text-[12.5px] font-medium text-white leading-snug">{item.label}</div>
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="text-[11.5px] font-medium text-neutral-400 px-0.5">
          Common questions
        </div>
        <div className="space-y-1.5">
          {INITIAL_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className="group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.025] border border-white/10 hover:border-[#89AACC]/55 hover:bg-white/[0.05] text-left transition-colors cursor-pointer min-h-[42px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
            >
              <span className="text-[12px] text-neutral-200 group-hover:text-white leading-snug">
                {item.label}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#89AACC] shrink-0" />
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
        category: "Security",
        label: "Authorization & RoE requirements",
        prompt: "What is required for written authorization and Rules of Engagement?",
      });
      add({
        category: "Scope",
        label: "Discuss a security assessment",
        action: "project_brief",
      });
    } else if (/software|saas|api|rag|ai|vps|cloud|bot/.test(lastText)) {
      add({
        category: "Delivery",
        label: "Pricing & milestones",
        prompt: "How does Karvion structure pricing, fixed milestones, and technical consultations?",
      });
      add({
        category: "Brief",
        label: "Start project discussion",
        action: "project_brief",
      });
    }

    for (const f of backendFollowUps) {
      if (items.length >= 3) break;
      const low = f.toLowerCase();
      if (low.includes("project brief")) {
        add({ category: "Brief", label: f, action: "project_brief" });
      } else if (low.includes("human")) {
        add({ category: "Contact", label: f, action: "human_support" });
      } else {
        add({ category: "Related", label: f, prompt: f });
      }
    }

    if (items.length < 2) {
      add({
        category: "Contact",
        label: "Talk to a Human",
        action: "human_support",
      });
    }

    return items.slice(0, 3);
  }, [askedTexts, backendFollowUps, lastAssistant, pathname]);

  if (suggestions.length === 0) return null;

  return (
    <div className="px-3.5 py-2 bg-[#12141a] border-t border-white/10 flex items-center gap-2 overflow-x-auto">
      {suggestions.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelectSuggestion(item)}
          className="group shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#89AACC]/60 hover:bg-white/[0.07] text-left transition-colors cursor-pointer"
        >
          <span className="text-[11.5px] font-medium text-neutral-200 group-hover:text-white whitespace-nowrap">
            {item.label}
          </span>
          <ArrowRight className="w-3 h-3 text-neutral-500 group-hover:text-[#89AACC]" />
        </button>
      ))}
    </div>
  );
}
