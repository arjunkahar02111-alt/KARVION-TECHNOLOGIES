import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { logAudit } from "@/lib/db";
import { getSmtpStatus, sendTemplatedEmail } from "@/lib/email";

const TestEmailSchema = z.object({
  toEmail: z.string().email().max(160),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, data: getSmtpStatus() });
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

  const result = await sendTemplatedEmail("enquiry_acknowledgement", parsed.data.toEmail, {
    referenceCode: "KT-ENQ-TEST-0001",
    fullName: session.fullName || "Karvion Test Client",
    projectTitle: "SMTP HTML Delivery Verification",
    requiredService: "Cybersecurity & Software Engineering",
    estimatedBudget: "Test Verification",
    preferredChannel: "Email",
  });

  logAudit(session.userId, "SMTP_TEST_EMAIL", "Email", parsed.data.toEmail, result, getClientIp(req));
  return NextResponse.json({ ok: true, data: result });
}
