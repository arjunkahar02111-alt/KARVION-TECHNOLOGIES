import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { recordCrmActivity, upsertCustomerFromInteraction } from "@/lib/crm-db";
import { createSupportTicket, getSiteConfig, lookupSupportTicket, replyToTicket } from "@/lib/db";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo, syncSupportTicketToMongo } from "@/lib/mongodb";

const TicketSchema = z.object({
  requesterName: z.string().trim().min(2).max(120),
  requesterEmail: z.string().trim().email().max(160),
  category: z.string().trim().min(2).max(80),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).default("Medium"),
  subject: z.string().trim().min(3).max(180),
  messageText: z.string().trim().min(5).max(5000),
});

const ClientTicketReplySchema = z.object({
  ticketNumber: z.string().trim().min(4).max(40),
  email: z.string().trim().email().max(160),
  token: z.string().trim().min(8).max(128),
  messageText: z.string().trim().min(2, "Reply message is required.").max(5000),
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

  await ensureMongoHydrated({ forceRefresh: true });
  const created = createSupportTicket(parsed.data);

  // Record customer & activity in CRM 360 without mixing support tickets into Live Mail inbox
  try {
    const customerId = upsertCustomerFromInteraction({
      email: parsed.data.requesterEmail.toLowerCase(),
      fullName: parsed.data.requesterName,
      clientType: "Support Client",
      subject: `[${created.ticketNumber}] ${parsed.data.subject}`,
      details: parsed.data.messageText,
      interactionAt: created.createdAt,
    });
    recordCrmActivity({
      customerId: customerId || null,
      actorEmail: parsed.data.requesterEmail.toLowerCase(),
      activityType: "SUPPORT_TICKET_CREATED",
      title: `Opened support ticket ${created.ticketNumber}`,
      detail: `${parsed.data.subject} (${parsed.data.category})`,
      createdAt: created.createdAt,
    });
  } catch {
    // non-blocking CRM projection
  }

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
      adminUrl: getAdminPortalUrl(cfg.domain),
    },
    { replyTo: parsed.data.requesterEmail }
  );

  await syncSupportTicketToMongo(created.id);
  await syncCrmSnapshotToMongo();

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

  await ensureMongoHydrated({ forceRefresh: true });

  const result = lookupSupportTicket(ticketNumber.trim(), email.trim(), token.trim());
  if (!result) {
    return NextResponse.json({ ok: false, error: { code: "NOT_FOUND", message: "Ticket not found or token invalid." } }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: result });
}

export async function PATCH(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`tkt-reply:${ip}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { code: "RATE_LIMITED", message: "Too many replies." } }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ClientTicketReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid reply." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const existing = lookupSupportTicket(parsed.data.ticketNumber, parsed.data.email, parsed.data.token);
  if (!existing) {
    return NextResponse.json({ ok: false, error: { code: "NOT_FOUND", message: "Ticket not found or token invalid." } }, { status: 404 });
  }

  const nextStatus = existing.ticket.status === "Waiting on Client" ? "In Progress" : undefined;
  replyToTicket(
    existing.ticket.id,
    "CLIENT",
    existing.ticket.requester_name,
    parsed.data.messageText,
    nextStatus
  );

  const cfg = getSiteConfig();
  await sendTemplatedEmail(
    "ticket_admin_alert",
    cfg.officialEmail,
    {
      ticketNumber: existing.ticket.ticket_number,
      requesterName: existing.ticket.requester_name,
      email: existing.ticket.requester_email,
      category: existing.ticket.category,
      subject: `Client Reply: ${existing.ticket.subject}`,
      adminUrl: getAdminPortalUrl(cfg.domain),
    },
    { replyTo: existing.ticket.requester_email }
  );

  await syncSupportTicketToMongo(existing.ticket.id);
  const updated = lookupSupportTicket(parsed.data.ticketNumber, parsed.data.email, parsed.data.token);
  return NextResponse.json({ ok: true, data: updated });
}
