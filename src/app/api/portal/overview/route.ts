import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/auth";
import { getActiveAnnouncements, getClientEngagements, listAllTickets } from "@/lib/db";
import {
  getPortalAccountProfile,
  listClientInvoices,
  listClientPortalEnquiries,
  listClientServices,
  listPortalNotifications,
  listProjectMessages,
} from "@/lib/ecosystem-db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }
  if (process.env.ENABLE_CLIENT_PORTAL !== "true") {
    return NextResponse.json({ ok: false, error: { code: "CLIENT_PORTAL_DISABLED" } }, { status: 403 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const account = getPortalAccountProfile(session.userId);
  const rawEngagements = getClientEngagements(session.email, false);
  const engagements = rawEngagements.map((eng) => ({
    ...eng,
    messages: listProjectMessages(eng.id),
  }));

  const services = listClientServices(session.email, false);
  const invoices = listClientInvoices(session.email, false);
  const inquiries = listClientPortalEnquiries(session.email);
  const notifications = listPortalNotifications(session.email, false);
  const announcements = getActiveAnnouncements().slice(0, 3);

  const allTickets = listAllTickets() as Array<Record<string, unknown>>;
  const tickets = allTickets.filter(
    (t) => String(t.requester_email || "").toLowerCase() === session.email.toLowerCase()
  );

  return NextResponse.json(
    {
      ok: true,
      data: {
        account,
        engagements,
        services,
        invoices,
        inquiries,
        tickets,
        notifications,
        announcements,
      },
    },
    {
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    }
  );
}
