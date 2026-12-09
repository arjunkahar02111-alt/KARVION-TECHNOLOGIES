import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { createEnquiry, getDb, logAudit } from "@/lib/db";
import { getSmtpStatus } from "@/lib/email";
import { fetchRecentInboxMessages } from "@/lib/imap";

const ImportInboxMailSchema = z.object({
  action: z.literal("import"),
  fromName: z.string().trim().min(1).max(120),
  fromEmail: z.string().trim().email().max(160),
  subject: z.string().trim().min(1).max(180),
  preview: z.string().trim().max(4000).optional().default(""),
  date: z.string().trim().max(120).optional().default(""),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const db = getDb();
  const logs = db
    .prepare("SELECT id, template_key, recipient_email, subject, status, detail, created_at FROM email_logs ORDER BY created_at DESC LIMIT 40")
    .all();

  const inbox = await fetchRecentInboxMessages(25);
  const smtp = getSmtpStatus();
  const isVercelTmp = Boolean(process.env.VERCEL && !process.env.DATABASE_URL);

  return NextResponse.json({
    ok: true,
    data: {
      inbox,
      logs,
      smtp,
      storage: {
        isVercelTmp,
      },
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
  const parsed = ImportInboxMailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: "Invalid inbox import payload." } },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id, reference_code FROM enquiries WHERE lower(email) = lower(?) AND project_title = ? LIMIT 1")
    .get(parsed.data.fromEmail, parsed.data.subject) as { id: string; reference_code: string } | undefined;

  if (existing) {
    return NextResponse.json({
      ok: true,
      data: { alreadyExists: true, referenceCode: existing.reference_code },
    });
  }

  const created = createEnquiry({
    kind: "Inbound Email",
    fullName: parsed.data.fromName,
    organizationName: "Synced from Inbox",
    email: parsed.data.fromEmail.toLowerCase(),
    phoneCountryCode: "",
    phoneNumber: "",
    country: "",
    clientType: "Inbound Client",
    requiredService: "Inbox Enquiry",
    projectTitle: parsed.data.subject.slice(0, 180),
    projectDescription: parsed.data.preview || `Inbound client email received (${parsed.data.date || "recent"}).`,
    estimatedBudget: "To be scoped",
    expectedTimeline: "To be discussed",
    preferredChannel: "Email",
    privacyConsent: true,
    sourcePath: "/admin/#inbox-sync",
  });

  logAudit(
    session.userId,
    "CRM_INBOX_LEAD_IMPORTED",
    "Enquiry",
    created.referenceCode,
    { fromEmail: parsed.data.fromEmail },
    getClientIp(req)
  );

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}
