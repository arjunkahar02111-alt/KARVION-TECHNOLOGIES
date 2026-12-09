import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { createSupportTicket, getSiteConfig, lookupSupportTicket } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";

const TicketSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requesterEmail: z.string().trim().email().max(160),
  category: z.string().trim().min(2).max(80),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).default("Medium"),
  subject: z.string().trim().min(3).max(180),
  messageText: z.string().trim().min(5).max(5000),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`tkt:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { code: "RATE_LIMITED", message: "Too many tickets." } }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = TicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid ticket." } },
      { status: 400 }
    );
  }

  const created = createSupportTicket(parsed.data);
  const cfg = getSiteConfig();
  await sendTemplatedEmail("ticket_confirmation", parsed.data.requesterEmail, {
    requesterName: parsed.data.requesterName,
    ticketNumber: created.ticketNumber,
    subject: parsed.data.subject,
    category: parsed.data.category,
  });

  await sendTemplatedEmail(
    "ticket_admin_alert",
    cfg.officialEmail,
    {
      ticketNumber: created.ticketNumber,
      requesterName: parsed.data.requesterName,
      email: parsed.data.requesterEmail,
      category: parsed.data.category,
      subject: parsed.data.subject,
      adminUrl: `${cfg.domain}/admin/`,
    },
    { replyTo: parsed.data.requesterEmail }
  );

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ticketNumber = searchParams.get("ticketNumber") || "";
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";

  if (!ticketNumber || !email || !token) {
    return NextResponse.json({ ok: false, error: { code: "BAD_REQUEST", message: "Missing ticket credentials." } }, { status: 400 });
  }

  const result = lookupSupportTicket(ticketNumber.trim(), email.trim(), token.trim());
  if (!result) {
    return NextResponse.json({ ok: false, error: { code: "NOT_FOUND", message: "Ticket not found or token invalid." } }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: result });
}
