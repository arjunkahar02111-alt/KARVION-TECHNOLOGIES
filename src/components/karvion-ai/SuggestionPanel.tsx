"use client";

import React, { useMemo } from "react";
import {
  ArrowRight,
  Briefcase,
  Calculator,
  Compass,
  Cpu,
  Headphones,
  Server,
  ShieldCheck,
  Webhook,
} from "lucide-react";
import { motion } from "framer-motion";
import { getContextualRouteHint } from "@/components/karvion-ai/guidedFlows";
import type { ChatMessage } from "@/components/karvion-ai/types";

export interface SuggestionItem {
  category: string;
  label: string;
  prompt?: string;
  action?: "project_discovery" | "technical_support" | "project_brief" | "human_support";
  icon?: "services" | "project" | "ai" | "api" | "security" | "cloud" | "pricing" | "team";
}

interface WelcomeExperienceProps {
  pathname: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  reducedMotion: boolean;
  onSelectSuggestion: (item: SuggestionItem) => void;
}

const BUILD_GROUP: SuggestionItem[] = [
  {
    category: "Services",
    label: "Explore Our Services",
    prompt: "What engineering and technology services does KARVION TECHNOLOGIES provide?",
    icon: "services",
  },
  {
    category: "Discovery",
    label: "Discuss a Project",
    action: "project_discovery",
    icon: "project",
  },
  {
    category: "Engineering",
    label: "AI & Software Solutions",
    prompt: "What custom software and applied AI / RAG solutions does Karvion build?",
    icon: "ai",
  },
  {
    category: "Backend",
    label: "API Development",
    prompt: "How does Karvion build REST APIs, webhooks, and backend systems?",
    icon: "api",
  },
];

const SUPPORT_GROUP: SuggestionItem[] = [
  {
    category: "Security",
    label: "Cybersecurity Assistance",
    prompt: "Does Karvion provide authorized penetration testing and security audits?",
    icon: "security",
  },
  {
    category: "Support",
    label: "VPS & Cloud Support",
    action: "technical_support",
    icon: "cloud",
  },
  {
    category: "Advisory",
    label: "Pricing & Consultation",
    prompt: "How does Karvion structure engagement models, timelines, and consultations?",
    icon: "pricing",
  },
  {
    category: "Team",
    label: "Talk to Our Team",
    action: "human_support",
    icon: "team",
  },
];

function renderIcon(kind?: SuggestionItem["icon"]) {
  const cls = "w-3.5 h-3.5 text-[#89AACC] shrink-0";
  switch (kind) {
    case "project":
      return <Briefcase className={cls} />;
    case "ai":
      return <Cpu className={cls} />;
    case "api":
      return <Webhook className={cls} />;
    case "security":
      return <ShieldCheck className={cls} />;
    case "cloud":
      return <Server className={cls} />;
    case "pricing":
      return <Calculator className={cls} />;
    case "team":
      return <Headphones className={cls} />;
    case "services":
    default:
      return <Compass className={cls} />;
  }
}

export function WelcomeExperience({
  pathname,
  maintenanceMode,
  maintenanceMessage,
  reducedMotion,
  onSelectSuggestion,
}: WelcomeExperienceProps) {
  const routeHint = useMemo(() => getContextualRouteHint(pathname), [pathname]);

  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4"
    >
      <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-2">
        <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#89AACC]">
          KARVION AI CONCIERGE
        </div>
        <h3 className="text-[16px] leading-snug font-semibold tracking-tight text-white">
          Welcome to Karvion Technologies. 👋
        </h3>
        <p className="text-[12.5px] leading-relaxed text-neutral-300">
          {maintenanceMode
            ? maintenanceMessage
            : "Looking for a technical solution, planning a project, or need assistance with an existing service? I'm here to help you find the right direction."}
        </p>
        {!maintenanceMode && routeHint ? (
          <p className="text-[11.5px] text-[#c8def4] pt-1 border-t border-white/10 leading-relaxed">
            {routeHint}
          </p>
        ) : null}
      </div>

      {/* Category 1: Solutions & Build */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 px-0.5">
          Solutions &amp; Architecture
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {BUILD_GROUP.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className="group flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#14171f] border border-white/10 hover:border-[#89AACC]/60 hover:bg-[#191d27] transition-colors cursor-pointer text-left min-h-[42px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
            >
              {renderIcon(item.icon)}
              <span className="text-[12px] font-medium text-neutral-100 group-hover:text-white leading-tight">
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Category 2: Security, Cloud & Support */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-medium uppercase tracking-wider text-neutral-400 px-0.5">
          Security, Cloud &amp; Support
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {SUPPORT_GROUP.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectSuggestion(item)}
              className="group flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#14171f] border border-white/10 hover:border-[#89AACC]/60 hover:bg-[#191d27] transition-colors cursor-pointer text-left min-h-[42px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#89AACC]"
            >
              {renderIcon(item.icon)}
              <span className="text-[12px] font-medium text-neutral-100 group-hover:text-white leading-tight">
                {item.label}
              </span>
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
        label: "Authorization & RoE scope",
        prompt: "What is required for written authorization and Rules of Engagement?",
      });
      add({
        category: "Scope",
        label: "Discuss a Project",
        action: "project_discovery",
      });
    } else if (/software|saas|api|rag|ai|vps|cloud|bot/.test(lastText)) {
      add({
        category: "Advisory",
        label: "Pricing & Consultation",
        prompt: "How does Karvion structure engagement models, timelines, and consultations?",
      });
      add({
        category: "Discovery",
        label: "Discuss a Project",
        action: "project_discovery",
      });
    }

    for (const f of backendFollowUps) {
      if (items.length >= 3) break;
      const low = f.toLowerCase();
      if (low.includes("project brief")) {
        add({ category: "Discovery", label: "Discuss a Project", action: "project_discovery" });
      } else if (low.includes("human")) {
        add({ category: "Team", label: "Talk to Our Engineering Team", action: "human_support" });
      } else {
        add({ category: "Related", label: f, prompt: f });
      }
    }

    if (items.length < 2) {
      add({
        category: "Team",
        label: "Talk to Our Engineering Team",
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
          <ArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-[#89AACC]" />
        </button>
      ))}
    </div>
  );
}
