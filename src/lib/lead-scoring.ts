import type { LeadPriority, LeadScoreBreakdown, LeadScoreCriterion } from "@/lib/types";

export interface LeadScoringInput {
  requiredService: string;
  estimatedBudget?: string;
  expectedTimeline?: string;
  clientType?: string;
  organizationName?: string;
  phoneNumber?: string;
  country?: string;
  projectDescription: string;
  hasAttachment?: boolean;
  additionalRequirementsCount?: number;
}

export function computeLeadQualification(input: LeadScoringInput): LeadScoreBreakdown {
  const criteria: LeadScoreCriterion[] = [];

  // 1. Business Profile & Organization (0 - 15 pts)
  const ct = (input.clientType || "").trim();
  let profilePts = 4;
  let profileReason = "Individual / general inquiry";
  if (ct === "Enterprise" || ct === "Medium Business") {
    profilePts = 15;
    profileReason = `${ct} organization tier`;
  } else if (ct === "Startup" || ct === "Agency" || ct === "Small Business") {
    profilePts = 11;
    profileReason = `${ct} commercial tier`;
  } else if (input.organizationName?.trim()) {
    profilePts = 8;
    profileReason = "Organization details supplied";
  }
  criteria.push({
    factor: "Business Profile",
    points: profilePts,
    maxPoints: 15,
    reason: profileReason,
  });

  // 2. Estimated Budget (0 - 30 pts)
  const budget = (input.estimatedBudget || "").trim();
  let budgetPts = 6;
  let budgetReason = "Budget tier not specified";
  if (budget.includes("50,000") || budget.includes("100,000") || budget.includes("Enterprise")) {
    budgetPts = 30;
    budgetReason = `High-value allocation (${budget})`;
  } else if (budget.includes("15,000") || budget.includes("25,000")) {
    budgetPts = 25;
    budgetReason = `Growth-stage allocation (${budget})`;
  } else if (budget.includes("5,000") || budget.includes("10,000")) {
    budgetPts = 18;
    budgetReason = `Standard project budget (${budget})`;
  } else if (budget && !budget.toLowerCase().includes("explore")) {
    budgetPts = 12;
    budgetReason = `Initial budget specified (${budget})`;
  }
  criteria.push({
    factor: "Project Budget",
    points: budgetPts,
    maxPoints: 30,
    reason: budgetReason,
  });

  // 3. Expected Timeline Urgency (0 - 15 pts)
  const timeline = (input.expectedTimeline || "").toLowerCase();
  let timelinePts = 5;
  let timelineReason = "Flexible or unspecified timeline";
  if (timeline.includes("immediate") || timeline.includes("1-2") || timeline.includes("1–2")) {
    timelinePts = 15;
    timelineReason = "Immediate / near-term launch target";
  } else if (timeline.includes("1 – 2") || timeline.includes("1-2 month") || timeline.includes("retainer")) {
    timelinePts = 12;
    timelineReason = "Active 1–2 month or retainer delivery window";
  } else if (timeline.includes("3")) {
    timelinePts = 9;
    timelineReason = "Planned quarterly delivery window";
  }
  criteria.push({
    factor: "Timeline Urgency",
    points: timelinePts,
    maxPoints: 15,
    reason: timelineReason,
  });

  // 4. Service Scope Complexity (0 - 20 pts)
  const svc = (input.requiredService || "").toLowerCase();
  let servicePts = 12;
  let serviceReason = "Standard engineering scope";
  if (
    svc.includes("cybersecurity") ||
    svc.includes("penetration") ||
    svc.includes("ai") ||
    svc.includes("custom software") ||
    svc.includes("saas")
  ) {
    servicePts = 20;
    serviceReason = "Specialized high-impact engineering division";
  } else if (
    svc.includes("api") ||
    svc.includes("cloud") ||
    svc.includes("vps") ||
    svc.includes("mobile") ||
    svc.includes("web")
  ) {
    servicePts = 16;
    serviceReason = "Core platform / infrastructure build";
  }
  criteria.push({
    factor: "Service Requirements",
    points: servicePts,
    maxPoints: 20,
    reason: serviceReason,
  });

  // 5. Inquiry Completeness & Technical Detail (0 - 20 pts)
  let completePts = 0;
  const reasons: string[] = [];
  const descLen = input.projectDescription.trim().length;
  if (descLen >= 160) {
    completePts += 8;
    reasons.push("Detailed technical brief");
  } else if (descLen >= 50) {
    completePts += 5;
    reasons.push("Clear scope summary");
  } else {
    completePts += 2;
  }
  if (input.phoneNumber?.trim()) {
    completePts += 4;
    reasons.push("Direct phone provided");
  }
  if (input.hasAttachment) {
    completePts += 4;
    reasons.push("RFP/Brief attached");
  }
  if ((input.additionalRequirementsCount || 0) > 0) {
    completePts += 4;
    reasons.push("Service-specific requirements filled");
  }
  completePts = Math.min(20, completePts);
  criteria.push({
    factor: "Inquiry Completeness",
    points: completePts,
    maxPoints: 20,
    reason: reasons.length > 0 ? reasons.join(" · ") : "Minimal brief",
  });

  const score = Math.min(
    100,
    criteria.reduce((sum, item) => sum + item.points, 0)
  );
  const priority: LeadPriority =
    score >= 70 ? "High Priority" : score >= 42 ? "Medium Priority" : "Low Priority";

  return { score, priority, criteria };
}
