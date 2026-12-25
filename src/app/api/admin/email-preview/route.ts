import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, verifySameOrigin } from "@/lib/auth";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { previewEnterpriseEmail } from "@/lib/email";

const SAMPLE_PRESETS: Record<string, Record<string, string>> = {
  enquiry_admin_alert: {
    referenceCode: "KT-ENQ-2026-0042",
    fullName: "Aarav Mehta",
    organization: "Meridian Fintech Systems",
    clientType: "Enterprise",
    email: "aarav.mehta@example-client.com",
    phone: "+91 98201 00000",
    requiredService: "Cybersecurity & Penetration Testing",
    projectTitle: "Zero-Trust API Gateway & Security Audit",
    estimatedBudget: "$15,000 – $50,000",
    expectedTimeline: "1 – 2 Months",
    preferredChannel: "Email",
    projectDescription:
      "We require an authorized OWASP API Security Top 10 assessment and architecture review for our multi-tenant payment gateway prior to Q2 compliance sign-off.",
    submittedAt: "2026-12-25T05:00:00.000Z",
    adminUrl: getAdminPortalUrl("https://www.karviontechnologies.in"),
  },
  enquiry_acknowledgement: {
    referenceCode: "KT-ENQ-2026-0042",
    fullName: "Aarav Mehta",
    requiredService: "Cybersecurity & Penetration Testing",
    projectTitle: "Zero-Trust API Gateway & Security Audit",
    preferredChannel: "Email",
    submittedAt: "2026-12-25T05:00:00.000Z",
    trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
  },
  enquiry_status_update: {
    referenceCode: "KT-ENQ-2026-0042",
    fullName: "Aarav Mehta",
    requiredService: "Cybersecurity & Penetration Testing",
    projectTitle: "Zero-Trust API Gateway & Security Audit",
    status: "Under Review",
    message:
      "Our security architecture lead is reviewing your target endpoint inventory and preparing a proposed testing window and Rules of Engagement outline.",
    updatedAt: "2026-12-25T07:30:00.000Z",
    trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
  },
  additional_info_request: {
    referenceCode: "KT-ENQ-2026-0042",
    fullName: "Aarav Mehta",
    requiredService: "Cybersecurity & Penetration Testing",
    projectTitle: "Zero-Trust API Gateway & Security Audit",
    message:
      "To finalize the test plan, please share:\n1. Approximate count of REST/GraphQL endpoints in scope.\n2. Whether staging environment credentials can be provisioned.\n3. Preferred testing window (IST / UTC).",
    updatedAt: "2026-12-25T08:15:00.000Z",
    trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
  },
  project_communication: {
    referenceCode: "KT-ENQ-2026-0042",
    fullName: "Aarav Mehta",
    requiredService: "Cybersecurity & Penetration Testing",
    projectTitle: "Zero-Trust API Gateway & Security Audit",
    status: "In Progress",
    message:
      "Phase 1 static analysis and threat model verification is complete. Phase 2 dynamic API testing begins tomorrow at 10:00 AM IST.",
    updatedAt: "2026-12-25T09:00:00.000Z",
    trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
  },
  crm_client_reply: {
    referenceCode: "KT-ENQ-2026-0042",
    fullName: "Aarav Mehta",
    subject: "Architecture Review Follow-Up — KT-ENQ-2026-0042",
    message:
      "Thank you for sharing the OpenAPI specification. We have reviewed the authentication flows and prepared three concrete hardening recommendations we can walk through on our call.",
    updatedAt: "2026-12-25T09:30:00.000Z",
    trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
  },
  ticket_confirmation: {
    ticketNumber: "KT-TKT-2026-0011",
    requesterName: "Aarav Mehta",
    category: "API & Infrastructure Support",
    subject: "Production Webhook Latency Investigation",
    updatedAt: "2026-12-25T09:45:00.000Z",
  },
};

const PreviewSchema = z.object({
  templateKey: z.string().trim().min(2).max(80),
  statusOverride: z.string().trim().max(60).optional(),
  customMessage: z.string().trim().max(3000).optional(),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = PreviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid preview request." } }, { status: 400 });
  }

  const baseVars = SAMPLE_PRESETS[parsed.data.templateKey] || SAMPLE_PRESETS.enquiry_acknowledgement;
  const mergedVars: Record<string, string> = {
    ...baseVars,
    ...(parsed.data.statusOverride ? { status: parsed.data.statusOverride } : {}),
    ...(parsed.data.customMessage ? { message: parsed.data.customMessage } : {}),
  };

  const result = previewEnterpriseEmail({
    templateKey: parsed.data.templateKey,
    variables: mergedVars,
  });

  return NextResponse.json({ ok: true, data: result });
}
