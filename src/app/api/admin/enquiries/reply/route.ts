import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { recordOutboundEmailToCrm } from "@/lib/crm-db";
import { addEnquiryNote, getDb, getSiteConfig, logAudit, updateEnquiryStatus } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";
import { buildEnquiryTrackingUrl, generateEnquiryTrackingToken } from "@/lib/tracking";

const CrmReplySchema = z.object({
  enquiryId: z.string().trim().max(80).optional(),
  toEmail: z.string().trim().email("Valid client email required.").max(160),
  recipientName: z.string().trim().max(120).optional().default("Client"),
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  message: z.string().trim().min(2, "Reply message is required.").max(6000),
  templateMode: z
    .enum(["crm_client_reply", "additional_info_request", "project_communication"])
    .optional()
    .default("crm_client_reply"),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = CrmReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid email reply payload." } },
      { status: 400 }
    );
  }

  const cfg = getSiteConfig();
  await ensureMongoHydrated();
  let referenceCode = "";
  let requiredService = "";
  let projectTitle = "";
  let trackingUrl = "";

  if (parsed.data.enquiryId) {
    const row = getDb()
      .prepare("SELECT id, reference_code, email, required_service, project_title, status FROM enquiries WHERE id = ?")
      .get(parsed.data.enquiryId) as
      | {
          id: string;
          reference_code: string;
          email: string;
          required_service: string;
          project_title: string;
          status: string;
        }
      | undefined;
    if (row) {
      referenceCode = row.reference_code;
      requiredService = row.required_service || "";
      projectTitle = row.project_title || "";
      const token = generateEnquiryTrackingToken({
        enquiryId: row.id,
        referenceCode: row.reference_code,
        email: row.email,
      });
      trackingUrl = buildEnquiryTrackingUrl(cfg.domain, row.reference_code, token);
      if (parsed.data.templateMode === "additional_info_request") {
        updateEnquiryStatus(row.id, "Additional Information Required", null);
      } else if (row.status === "New" || row.status === "Received" || row.status === "Under Review") {
        updateEnquiryStatus(row.id, "Contacted", null);
      }
    }
  }

  const sendResult = await sendTemplatedEmail(
    parsed.data.templateMode,
    parsed.data.toEmail,
    {
      fullName: parsed.data.recipientName || "Client",
      subject: parsed.data.subject,
      message: parsed.data.message,
      ...(referenceCode ? { referenceCode } : {}),
      ...(requiredService ? { requiredService } : {}),
      ...(projectTitle ? { projectTitle } : {}),
      ...(trackingUrl ? { trackingUrl } : {}),
    },
    {
      replyTo: cfg.officialEmail,
      triggerEvent: parsed.data.templateMode.toUpperCase(),
      ...(referenceCode ? { referenceCode } : {}),
    }
  );

  if (parsed.data.enquiryId) {
    const statusTag = sendResult.sent ? "SENT" : sendResult.logged ? "LOGGED_NO_SMTP" : "FAILED";
    addEnquiryNote(
      parsed.data.enquiryId,
      session.email,
      `[CLIENT EMAIL ${statusTag} -> ${parsed.data.toEmail}] Subject: ${parsed.data.subject} | ${parsed.data.message.slice(0, 220)}`
    );
  }

  recordOutboundEmailToCrm({
    toEmail: parsed.data.toEmail,
    recipientName: parsed.data.recipientName,
    subject: parsed.data.subject,
    message: parsed.data.message,
    enquiryId: parsed.data.enquiryId || null,
    referenceCode: referenceCode || null,
    actorEmail: session.email,
    messageId: "messageId" in sendResult && typeof sendResult.messageId === "string" ? sendResult.messageId : null,
  });

  logAudit(
    session.userId,
    "CRM_CLIENT_EMAIL_SENT",
    "Email",
    parsed.data.toEmail,
    { sent: Boolean(sendResult.sent), subject: parsed.data.subject, referenceCode },
    getClientIp(req)
  );

  await syncCrmSnapshotToMongo();

  return NextResponse.json({ ok: true, data: sendResult });
}
