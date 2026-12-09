import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/auth";
import { getClientEngagements, listAllTickets } from "@/lib/db";

export async function GET() {
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }
  if (process.env.ENABLE_CLIENT_PORTAL !== "true") {
    return NextResponse.json({ ok: false, error: { code: "CLIENT_PORTAL_DISABLED" } }, { status: 403 });
  }

  const isAdminPreview = session.role === "SUPER_ADMIN" || session.role === "ADMIN";
  const engagements = getClientEngagements(session.email, isAdminPreview);
  const allTickets = listAllTickets() as Array<Record<string, string>>;
  const clientTickets = isAdminPreview
    ? allTickets.slice(0, 10)
    : allTickets.filter((t) => String(t.requester_email || "").toLowerCase() === session.email.toLowerCase());

  return NextResponse.json({
    ok: true,
    data: {
      engagements,
      tickets: clientTickets,
    },
  });
}
