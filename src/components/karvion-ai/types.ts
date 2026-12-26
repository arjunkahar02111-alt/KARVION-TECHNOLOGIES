export type AiThinkingState = "idle" | "thinking" | "processing" | "responding" | "complete";

export interface AiLinkItem {
  label: string;
  href: string;
}

export interface AiSourceItem {
  id: string;
  type: "Service" | "Product" | "Project" | "Blog" | "FAQ" | "KnowledgeBase" | "Company";
  title: string;
  url: string;
  excerpt: string;
}

export interface ChatMessage {
  id?: string;
  role: "user" | "assistant";
  text: string;
  intent?: string;
  links?: AiLinkItem[];
  sources?: AiSourceItem[];
  suggestedAction?: "none" | "open_project_brief" | "offer_lead_capture" | "offer_human_handoff";
  feedback?: number;
  isError?: boolean;
  retryPrompt?: string;
  status?: "sending" | "sent" | "error";
  attachmentName?: string;
  attachmentId?: string;
  createdAt?: string;
}

export interface PublicConciergeConfig {
  enabled: boolean;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  assistantName: string;
  welcomeMessage: string;
  introText: string;
  suggestedPrompts: string[];
  launcherPosition: "bottom-right" | "bottom-left";
  launcherSize: "compact" | "standard" | "large";
  windowWidthPx: number;
  windowHeightPx: number;
  showUnreadDot: boolean;
  storeConversations: boolean;
  retentionDays: number;
  modelLabel: string;
}

export const DEFAULT_PUBLIC_CONFIG: PublicConciergeConfig = {
  enabled: true,
  maintenanceMode: false,
  maintenanceMessage:
    "KARVION AI is temporarily undergoing scheduled maintenance. Please use /contact/ or /project-planner/.",
  assistantName: "KARVION AI",
  welcomeMessage:
    "Ask about our engineering capabilities, understand our services, or scope a project directly with our support assistant.",
  introText: "Support & Project Scoping",
  suggestedPrompts: [
    "Explore KARVION services",
    "Cybersecurity & authorized pentesting",
    "Custom software & API engineering",
    "AI systems & RAG pipelines",
    "Talk to our team",
  ],
  launcherPosition: "bottom-right",
  launcherSize: "standard",
  windowWidthPx: 450,
  windowHeightPx: 640,
  showUnreadDot: true,
  storeConversations: true,
  retentionDays: 14,
  modelLabel: "karvion-rag-verified",
};

export const CONV_STORAGE_KEY = "karvion_ai_conversation_id";
export const WIDGET_OPEN_STORAGE_KEY = "karvion_support_open_state";
export const SUPPORT_DISMISSED_HINT_KEY = "karvion_support_hint_seen";
