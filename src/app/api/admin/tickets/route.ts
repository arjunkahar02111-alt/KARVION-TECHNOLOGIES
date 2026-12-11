import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getDb, getSiteConfig, getTicketWithMessages, listAllTickets, logAudit, replyToTicket, updateTicketMeta } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, deleteSupportTicketFromMongo, syncSupportTicketToMongo } from "@/lib/mongodb";
import type { TicketStatus } from "@/lib/types";

const TicketStatusEnum = z.enum(["Open", "In Progress", "Waiting on Client", "Resolved", "Closed"]);
const TicketPriorityEnum = z.enum(["Low", "Medium", "High", "Urgent"]);

const AdminTicketPatchSchema = z.object({
  ticketId: z.string().min(1),
  status: TicketStatusEnum.optional(),
  priority: TicketPriorityEnum.optional(),
});

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  await ensureMongoHydrated({ forceRefresh: searchParams.get("refresh") !== "0" });

  return NextResponse.json({
    ok: true,
    data: listAllTickets(),
    syncedAt: new Date().toISOString(),
  });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = AdminTicketPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid ticket update payload." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  updateTicketMeta(parsed.data.ticketId, parsed.data.status, parsed.data.priority);
  logAudit(
    session.userId,
    "TICKET_STATUS_UPDATED",
    "SupportTicket",
    parsed.data.ticketId,
    { status: parsed.data.status, priority: parsed.data.priority },
    getClientIp(req)
  );
  await syncSupportTicketToMongo(parsed.data.ticketId);

  const updated = getTicketWithMessages(parsed.data.ticketId);
  return NextResponse.json({ ok: true, data: updated });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || !body.ticketId || !body.messageText) {
    return NextResponse.json({ ok: false, error: { message: "Ticket ID and message text are required." } }, { status: 400 });
  }

  await ensureMongoHydrated();

  replyToTicket(
    body.ticketId,
    "ADMIN",
    session.fullName,
    String(body.messageText).trim().slice(0, 5000),
    body.status as TicketStatus | undefined
  );
  logAudit(session.userId, "TICKET_REPLIED", "SupportTicket", body.ticketId, { status: body.status }, getClientIp(req));

  const cfg = getSiteConfig();
  const tkt = getDb()
    .prepare("SELECT ticket_number, requester_name, requester_email, status FROM support_tickets WHERE id = ?")
    .get(body.ticketId) as Record<string, string> | undefined;
  let emailSent = false;
  if (tkt) {
    const mailRes = await sendTemplatedEmail(
      "ticket_update",
      tkt.requester_email,
      {
        requesterName: tkt.requester_name,
        ticketNumber: tkt.ticket_number,
        status: tkt.status,
        message: String(body.messageText).trim(),
      },
      { replyTo: cfg.officialEmail }
    );
    emailSent = Boolean(mailRes.sent);
  }

  await syncSupportTicketToMongo(body.ticketId);

  return NextResponse.json({
    ok: true,
    data: {
      ticket: getTicketWithMessages(body.ticketId),
      emailSent,
    },
  });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const ticketId = searchParams.get("id");
  if (!ticketId) return NextResponse.json({ ok: false }, { status: 400 });

  await ensureMongoHydrated();
  getDb().prepare("DELETE FROM support_tickets WHERE id = ?").run(ticketId);
  logAudit(session.userId, "TICKET_DELETED", "SupportTicket", ticketId, undefined, getClientIp(req));
  await deleteSupportTicketFromMongo(ticketId);
  return NextResponse.json({ ok: true });
}
