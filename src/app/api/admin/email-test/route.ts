import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { logAudit } from "@/lib/db";
import { getSmtpStatus, inspectEmailDeliverabilityDns, sendTemplatedEmail } from "@/lib/email";

const TestEmailSchema = z.object({
  toEmail: z.string().email().max(160),
  templateKey: z
    .enum([
      "enquiry_acknowledgement",
      "enquiry_admin_alert",
      "enquiry_status_update",
      "additional_info_request",
      "project_communication",
      "crm_client_reply",
      "ticket_confirmation",
    ])
    .optional()
    .default("enquiry_acknowledgement"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const smtp = getSmtpStatus();
  const dnsAudit = await inspectEmailDeliverabilityDns().catch(() => null);

  return NextResponse.json({
    ok: true,
    data: {
      ...smtp,
      dnsAudit,
    },
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = TestEmailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: "Enter a valid recipient email address." } },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  const varsByTemplate: Record<string, Record<string, string>> = {
    enquiry_acknowledgement: {
      referenceCode: "KT-ENQ-TEST-0001",
      fullName: session.fullName || "Karvion Test Client",
      projectTitle: "Enterprise Email Delivery Verification",
      requiredService: "Cybersecurity & Software Engineering",
      preferredChannel: "Email",
      submittedAt: nowIso,
      trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
    },
    enquiry_admin_alert: {
      referenceCode: "KT-ENQ-TEST-0001",
      fullName: session.fullName || "Karvion Test Client",
      organization: "Karvion QA Verification",
      clientType: "Enterprise",
      email: parsed.data.toEmail,
      phone: "+91 00000 00000",
      projectTitle: "Enterprise Email Delivery Verification",
      requiredService: "Cybersecurity & Software Engineering",
      estimatedBudget: "$15,000 – $50,000",
      expectedTimeline: "1 – 2 Months",
      preferredChannel: "Email",
      projectDescription: "Automated admin notification template verification test.",
      submittedAt: nowIso,
      adminUrl: getAdminPortalUrl("https://www.karviontechnologies.in"),
    },
    enquiry_status_update: {
      referenceCode: "KT-ENQ-TEST-0001",
      fullName: session.fullName || "Karvion Test Client",
      projectTitle: "Enterprise Email Delivery Verification",
      requiredService: "Cybersecurity & Software Engineering",
      status: "Under Review",
      message: "Test status update verification from KARVION TECHNOLOGIES Admin Console.",
      updatedAt: nowIso,
      trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
    },
    additional_info_request: {
      referenceCode: "KT-ENQ-TEST-0001",
      fullName: session.fullName || "Karvion Test Client",
      projectTitle: "Enterprise Email Delivery Verification",
      requiredService: "Cybersecurity & Software Engineering",
      message: "Please confirm target deployment environment and API scope for verification.",
      updatedAt: nowIso,
      trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
    },
    project_communication: {
      referenceCode: "KT-ENQ-TEST-0001",
      fullName: session.fullName || "Karvion Test Client",
      projectTitle: "Enterprise Email Delivery Verification",
      requiredService: "Software Engineering",
      status: "In Progress",
      message: "Milestone 1 architecture review verification test.",
      updatedAt: nowIso,
      trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
    },
    crm_client_reply: {
      referenceCode: "KT-ENQ-TEST-0001",
      fullName: session.fullName || "Karvion Test Client",
      subject: "Verification Follow-Up — KT-ENQ-TEST-0001",
      message: "Direct CRM client reply template verification test.",
      updatedAt: nowIso,
      trackingUrl: "https://www.karviontechnologies.in/track-enquiry/",
    },
    ticket_confirmation: {
      ticketNumber: "KT-TKT-TEST-0001",
      requesterName: session.fullName || "Karvion Test Client",
      category: "Engineering Support",
      subject: "Support Ticket Template Verification",
      updatedAt: nowIso,
    },
  };

  const result = await sendTemplatedEmail(
    parsed.data.templateKey,
    parsed.data.toEmail,
    varsByTemplate[parsed.data.templateKey] || varsByTemplate.enquiry_acknowledgement,
    { triggerEvent: "ADMIN_TEST_EMAIL" }
  );

  logAudit(
    session.userId,
    "SMTP_TEST_EMAIL",
    "Email",
    parsed.data.toEmail,
    { templateKey: parsed.data.templateKey, ...result },
    getClientIp(req)
  );
  return NextResponse.json({ ok: true, data: result });
}
