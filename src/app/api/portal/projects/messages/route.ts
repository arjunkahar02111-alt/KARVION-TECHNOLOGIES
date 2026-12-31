import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { checkRateLimit, getClientIp, getPortalSession, verifySameOrigin } from "@/lib/auth";
import { getSiteConfig, logAudit } from "@/lib/db";
import { addProjectMessage, getClientEngagementById } from "@/lib/ecosystem-db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const MessageSchema = z.object({
  engagementId: z.string().min(4).max(80),
  messageText: z.string().trim().min(2, "Message cannot be empty.").max(3000),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const ip = getClientIp(req);
  if (!checkRateLimit(`portal-msg:${session.userId}`, 30, 15 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { message: "Rate limit exceeded." } }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = MessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid message payload." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const eng = getClientEngagementById(parsed.data.engagementId);
  if (!eng) {
    return NextResponse.json({ ok: false, error: { message: "Project not found." } }, { status: 404 });
  }
  // Strict IDOR protection: verify client owns this engagement
  if (eng.clientEmail.toLowerCase() !== session.email.toLowerCase()) {
    logAudit(session.userId, "IDOR_BLOCKED_PROJECT_MESSAGE", "Engagement", eng.id, undefined, ip);
    return NextResponse.json({ ok: false, error: { message: "Access denied for this project." } }, { status: 403 });
  }

  const saved = addProjectMessage({
    engagementId: eng.id,
    senderType: "CLIENT",
    senderName: session.fullName,
    senderEmail: session.email,
    messageText: parsed.data.messageText,
  });

  const cfg = getSiteConfig();
  const adminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || cfg.officialEmail || "admin@karviontechnologies.in").trim();
  await sendTemplatedEmail(
    "enquiry_admin_alert",
    adminEmail,
    {
      referenceCode: eng.projectCode,
      fullName: session.fullName,
      organization: "Client Portal",
      clientType: "Active Client",
      email: session.email,
      phone: "Portal Workspace",
      projectTitle: `Portal Message on ${eng.title}`,
      requiredService: eng.division,
      projectDescription: parsed.data.messageText,
      adminUrl: getAdminPortalUrl(cfg.domain),
    },
    { replyTo: session.email }
  );

  logAudit(session.userId, "PORTAL_PROJECT_MESSAGE_SENT", "Engagement", eng.id, undefined, ip);
  await syncCrmSnapshotToMongo();

  return NextResponse.json({ ok: true, data: saved }, { status: 201 });
}
