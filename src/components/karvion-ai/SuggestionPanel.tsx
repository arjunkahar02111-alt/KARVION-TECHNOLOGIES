"use client";

import React, { useMemo } from "react";
import { ArrowRight, Briefcase, Compass, Cpu, Headphones, ShieldCheck } from "lucide-react";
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
    category: "Services",
    label: "Explore services",
    prompt: "What engineering and technology services does KARVION TECHNOLOGIES provide?",
    icon: "services",
  },
  {
    category: "Project",
    label: "Start a project brief",
    action: "project_brief",
    icon: "software",
  },
  {
    category: "Security",
    label: "Security testing",
    prompt: "Does Karvion provide authorized penetration testing?",
    icon: "security",
  },
  {
    category: "Support",
    label: "Talk to our team",
    action: "human_support",
    icon: "team",
  },
];

const INITIAL_PROMPTS: SuggestionItem[] = [
  {
    category: "AI & Automation",
    label: "RAG search pipelines & chatbots",
    prompt: "What AI development and RAG capabilities does Karvion offer?",
    icon: "ai",
  },
  {
    category: "Software & APIs",
    label: "Custom SaaS apps & REST APIs",
    prompt: "How does Karvion build custom SaaS platforms and APIs?",
    icon: "software",
  },
  {
    category: "Cloud & VPS",
    label: "Managed Linux VPS & server security",
    prompt: "Do you offer VPS provisioning and Linux server security management?",
    icon: "services",
  },
];

function renderIcon(kind?: SuggestionItem["icon"]) {
  const cls = "w-3.5 h-3.5 text-[#93c5fd] shrink-0";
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
  welcomeSubtitle,
  onSelectSuggestion,
}: WelcomeExperienceProps) {
  return (
    <div className="space-y-5">
      <div className="p-4 rounded-xl bg-[#111318] border border-white/10 space-y-2">
        <div className="text-xs font-medium text-[#93c5fd]">
          Karvion Help &amp; Scoping
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-white">
          How can we help today?
        </h3>
        <p className="text-[13px] leading-relaxed text-neutral-300">{welcomeSubtitle}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {WELCOME_ACTIONS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onSelectSuggestion(item)}
            className="group text-left p-3.5 rounded-xl bg-[#111318] border border-white/10 hover:border-white/25 hover:bg-[#161922] transition-colors cursor-pointer min-h-[44px]"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-medium text-neutral-400">
                {item.category}
              </span>
              {renderIcon(item.icon)}
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-white">
                {item.label}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white shrink-0" />
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-2">
        <div className="text-xs font-medium text-neutral-400 px-0.5">
          Common topics
        </div>
        <div className="space-y-1.5">
          {INITIAL_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className="group w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#111318] border border-white/10 hover:border-white/25 text-left transition-colors cursor-pointer min-h-[44px]"
            >
              <div className="min-w-0">
                <div className="text-[11px] text-[#93c5fd]">{item.category}</div>
                <div className="text-[12.5px] font-medium text-neutral-200 group-hover:text-white truncate">
                  {item.label}
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-white shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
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
        label: "Written authorization & RoE requirements",
        prompt: "What is required for written authorization and Rules of Engagement?",
      });
      add({
        category: "Next Step",
        label: "Discuss a security assessment",
        action: "project_brief",
      });
    } else if (/software|saas|api|rag|ai|vps|cloud|bot/.test(lastText)) {
      add({
        category: "Delivery",
        label: "How milestones & delivery work",
        prompt: "How does Karvion structure engineering milestones and delivery?",
      });
      add({
        category: "Project",
        label: "Start a project brief",
        action: "project_brief",
      });
    }

    for (const f of backendFollowUps) {
      if (items.length >= 3) break;
      const low = f.toLowerCase();
      if (low.includes("project brief")) {
        add({ category: "Brief", label: f, action: "project_brief" });
      } else if (low.includes("human")) {
        add({ category: "Support", label: f, action: "human_support" });
      } else {
        add({ category: "Topic", label: f, prompt: f });
      }
    }

    if (items.length < 2) {
      add({
        category: "Contact",
        label: "Connect with our team",
        action: "human_support",
      });
    }

    return items.slice(0, 3);
  }, [askedTexts, backendFollowUps, lastAssistant, pathname]);

  if (suggestions.length === 0) return null;

  return (
    <div className="px-3.5 py-2 bg-[#111318] border-t border-white/10 flex items-center gap-2 overflow-x-auto">
      {suggestions.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelectSuggestion(item)}
          className="group shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#09090b] border border-white/10 hover:border-white/25 text-left transition-colors cursor-pointer"
        >
          <span className="text-[10.5px] font-medium text-[#93c5fd]">
            {item.category}
          </span>
          <span className="text-xs text-neutral-200 group-hover:text-white whitespace-nowrap">
            {item.label}
          </span>
          <ArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-white" />
        </button>
      ))}
    </div>
  );
}
