import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getDb, listAllTickets, logAudit, replyToTicket } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";
import type { TicketStatus } from "@/lib/types";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, data: listAllTickets() });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body || !body.ticketId || !body.messageText) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  replyToTicket(
    body.ticketId,
    "ADMIN",
    session.fullName,
    String(body.messageText),
    body.status as TicketStatus | undefined
  );
  logAudit(session.userId, "TICKET_REPLIED", "SupportTicket", body.ticketId, { status: body.status }, getClientIp(req));

  const tkt = getDb()
    .prepare("SELECT ticket_number, requester_name, requester_email, status FROM support_tickets WHERE id = ?")
    .get(body.ticketId) as Record<string, string> | undefined;
  if (tkt) {
    await sendTemplatedEmail("ticket_update", tkt.requester_email, {
      requesterName: tkt.requester_name,
      ticketNumber: tkt.ticket_number,
      status: tkt.status,
      message: String(body.messageText),
    });
  }

  return NextResponse.json({ ok: true });
}
