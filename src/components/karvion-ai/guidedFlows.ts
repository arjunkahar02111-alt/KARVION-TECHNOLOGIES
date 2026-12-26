export type GuidedFlowKind = "project_discovery" | "technical_support";

export interface GuidedFlowState {
  kind: GuidedFlowKind;
  stepIndex: number;
  answers: Record<string, string>;
}

export interface GuidedStepSpec {
  key: string;
  question: string;
  optional?: boolean;
  chips?: string[];
  isContactFinal?: boolean;
}

export const PROJECT_DISCOVERY_STEPS: GuidedStepSpec[] = [
  {
    key: "build",
    question: "What are you trying to build?",
    chips: ["Business Website", "SaaS Web App", "Applied AI / RAG", "REST API / Bot", "Security Audit"],
  },
  {
    key: "problem",
    question: "What problem should the solution solve for your users or team?",
  },
  {
    key: "systemType",
    question: "Is this a new project or an existing system?",
    chips: ["New project from scratch", "Upgrade an existing system", "Security audit / integration"],
  },
  {
    key: "budget",
    question: "What is your expected budget range, if you are comfortable sharing? (Optional)",
    optional: true,
    chips: ["$1,000 – $5,000", "$5,000 – $15,000", "$15,000+", "Need estimate first"],
  },
  {
    key: "timeline",
    question: "What is your preferred delivery timeline? (Optional)",
    optional: true,
    chips: ["2–4 weeks", "1–2 months", "3+ months", "Flexible"],
  },
  {
    key: "contact",
    question: "How can our team contact you? Enter your name and business email below to submit your brief.",
    isContactFinal: true,
  },
];

export const TECHNICAL_SUPPORT_STEPS: GuidedStepSpec[] = [
  {
    key: "service",
    question: "What service or system are you using?",
    chips: ["Web / SaaS App", "REST API / Webhook", "Ubuntu VPS / Cloud", "Telegram / Discord Bot"],
  },
  {
    key: "problem",
    question: "What problem are you experiencing?",
  },
  {
    key: "started",
    question: "When did the issue begin?",
    chips: ["Just started", "Earlier today", "Past few days", "Ongoing intermittent"],
  },
  {
    key: "error",
    question: "Is there an error message or status code you can share? (Optional)",
    optional: true,
    chips: ["502 / 504 Gateway Error", "401 / 403 Auth Issue", "Timeout / Slow response"],
  },
  {
    key: "contact",
    question: "Share your name and email below so our engineering support team can review this and follow up.",
    isContactFinal: true,
  },
];

export function getStepsForFlow(kind: GuidedFlowKind): GuidedStepSpec[] {
  return kind === "project_discovery" ? PROJECT_DISCOVERY_STEPS : TECHNICAL_SUPPORT_STEPS;
}

/**
 * Returns an accurate contextual helper line when on a known service/product/hub route.
 */
export function getContextualRouteHint(pathname: string): string | null {
  const path = pathname.toLowerCase();
  if (path.includes("/cybersecurity") || path.includes("/penetration-testing") || path.includes("/security-center")) {
    return "You're viewing Cybersecurity — ask about signed Rules of Engagement scope or OWASP testing.";
  }
  if (path.includes("/vps-cloud") || path.includes("/vps-") || path.includes("/cloud-computing")) {
    return "You're viewing Cloud & VPS Operations — ask about Ubuntu hardening, Docker, or backups.";
  }
  if (path.includes("/ai-development") || path.includes("/ai-agent") || path.includes("/ai-chatbot")) {
    return "You're viewing Applied AI — ask how we build citation-backed RAG search and tool agents.";
  }
  if (path.includes("/api-development") || path.includes("/api-integration")) {
    return "You're viewing API Engineering — ask about REST gateways, webhooks, or rate limiting.";
  }
  if (path.includes("/pricing") || path.includes("/project-estimator")) {
    return "Need help choosing an engagement model? Use Discuss a Project for a step-by-step estimate brief.";
  }
  if (path.includes("/products/")) {
    return "Ask about capabilities, readiness status, or how our platform components fit your workflow.";
  }
  return null;
}
