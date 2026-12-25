import crypto from "node:crypto";
import type { EnquiryStatus } from "@/lib/types";

function getTrackingSecret(): string {
  return process.env.SESSION_SECRET || "karvion-dev-ip-salt";
}

export function normalizeReferenceCode(ref: string): string {
  return ref.trim().toUpperCase();
}

export function generateEnquiryTrackingToken(input: {
  enquiryId: string;
  referenceCode: string;
  email: string;
}): string {
  const payload = `${input.enquiryId.trim()}|${normalizeReferenceCode(input.referenceCode)}|${input.email.trim().toLowerCase()}`;
  return crypto.createHmac("sha256", getTrackingSecret()).update(payload).digest("hex").slice(0, 32);
}

export function verifyEnquiryTrackingToken(
  input: {
    enquiryId: string;
    referenceCode: string;
    email: string;
  },
  candidateToken: string
): boolean {
  const clean = candidateToken.trim();
  if (!/^[a-f0-9]{32}$/i.test(clean)) return false;
  const expected = generateEnquiryTrackingToken(input);
  const a = Buffer.from(clean.toLowerCase(), "utf8");
  const b = Buffer.from(expected.toLowerCase(), "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function buildEnquiryTrackingUrl(domain: string, referenceCode: string, token: string): string {
  const cleanDomain = (domain || "https://www.karviontechnologies.in").replace(/\/+$/, "");
  return `${cleanDomain}/track-enquiry/?ref=${encodeURIComponent(normalizeReferenceCode(referenceCode))}&token=${encodeURIComponent(token)}`;
}

export interface TrackingTimelineStage {
  step: string;
  title: string;
  description: string;
  state: "completed" | "current" | "upcoming";
}

export interface EnquiryStatusPresentation {
  label: string;
  summary: string;
  nextSteps: string;
  tone: "info" | "warning" | "success" | "neutral";
  stageIndex: number; // 0..4 for the 5 core milestones
  isClosedOutcome?: boolean;
}

export function getEnquiryStatusPresentation(status: EnquiryStatus | string): EnquiryStatusPresentation {
  switch (status) {
    case "New":
    case "Received":
      return {
        label: "Enquiry Received",
        summary: "Your enquiry has been logged by KARVION TECHNOLOGIES and queued for initial engineering triage.",
        nextSteps: "Our engineering desk will review your project scope and verify technical requirements.",
        tone: "info",
        stageIndex: 0,
      };
    case "Under Review":
      return {
        label: "Under Review",
        summary: "Our engineering team is reviewing your submission, technical scope, and feasibility parameters.",
        nextSteps: "Once initial review is complete, we will follow up to schedule a technical discussion or request clarifications.",
        tone: "info",
        stageIndex: 1,
      };
    case "Additional Information Required":
      return {
        label: "Additional Information Required",
        summary: "Our team needs a few clarifying technical details before finalizing scope recommendations.",
        nextSteps: "Please reply to our latest email with your reference number so we can continue your review.",
        tone: "warning",
        stageIndex: 1,
      };
    case "Contacted":
    case "In Discussion":
    case "Discussion":
    case "Discussion Required":
    case "Qualified":
      return {
        label: status === "Discussion Required" ? "Discussion Required" : "Technical Discussion",
        summary: "Your enquiry is in active technical discussion regarding architecture, deliverables, and timeline.",
        nextSteps: "We are aligning on scope boundaries and preparing a structured proposal or execution plan.",
        tone: "info",
        stageIndex: 2,
      };
    case "Proposal Prepared":
    case "Proposal Sent":
    case "Negotiation":
      return {
        label: status === "Proposal Prepared" ? "Proposal Prepared" : "Proposal & Scope Alignment",
        summary: "A technical proposal, milestone plan, or scope estimate has been prepared for your review.",
        nextSteps: "Review the proposed milestones and reply via email with any revisions or approval to proceed.",
        tone: "info",
        stageIndex: 2,
      };
    case "Approved":
    case "Converted":
    case "In Progress":
      return {
        label: "Project In Progress",
        summary: "Your engagement has been approved and active engineering execution is underway.",
        nextSteps: "Engineering milestones and updates are shared directly with you through scheduled communications.",
        tone: "success",
        stageIndex: 3,
      };
    case "Completed":
      return {
        label: "Completed",
        summary: "All planned deliverables for this enquiry engagement have been completed.",
        nextSteps: "Contact admin@karviontechnologies.in if you require ongoing maintenance or follow-on work.",
        tone: "success",
        stageIndex: 4,
      };
    case "Not Interested":
    case "Rejected":
    case "Closed":
      return {
        label: status === "Closed" ? "Closed" : `Closed (${status})`,
        summary: "This enquiry record has been closed.",
        nextSteps: "You may submit a new enquiry anytime or email admin@karviontechnologies.in if your requirements change.",
        tone: "neutral",
        stageIndex: 4,
        isClosedOutcome: true,
      };
    default:
      return {
        label: status || "Under Review",
        summary: "Your enquiry is recorded with KARVION TECHNOLOGIES.",
        nextSteps: "For updates, contact admin@karviontechnologies.in with your reference number.",
        tone: "info",
        stageIndex: 1,
      };
  }
}

export function buildEnquiryTrackingTimeline(status: EnquiryStatus | string): TrackingTimelineStage[] {
  const pres = getEnquiryStatusPresentation(status);
  const stages = [
    {
      step: "01",
      title: "Enquiry Received",
      description: "Submission logged and unique reference identifier generated.",
    },
    {
      step: "02",
      title: "Under Review",
      description: "Engineering assessment of requirements, platform, and scope.",
    },
    {
      step: "03",
      title: "Discussion / Proposal",
      description: "Technical alignment, clarifications, and milestone proposal.",
    },
    {
      step: "04",
      title: "Project In Progress",
      description: "Active software, AI, cloud, or security engineering delivery.",
    },
    {
      step: "05",
      title: "Completed",
      description: "Final delivery, verification, and closure.",
    },
  ];

  return stages.map((s, idx) => {
    let state: TrackingTimelineStage["state"] = "upcoming";
    if (pres.isClosedOutcome) {
      state = idx === 0 ? "completed" : idx === 4 ? "current" : "upcoming";
    } else if (idx < pres.stageIndex || (idx === 4 && pres.stageIndex === 4)) {
      state = "completed";
    } else if (idx === pres.stageIndex) {
      state = "current";
    }
    return { ...s, state };
  });
}
