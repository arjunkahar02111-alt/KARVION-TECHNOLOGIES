import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminPortalUrl } from "@/lib/admin-path";
import { checkRateLimit, getClientIp, getPortalSession, verifySameOrigin } from "@/lib/auth";
import { getSiteConfig, logAudit } from "@/lib/db";
import { requestServiceRenewal } from "@/lib/ecosystem-db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const RenewalSchema = z.object({
  serviceId: z.string().min(4).max(80),
  note: z.string().trim().max(500).optional().default(""),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const ip = getClientIp(req);
  if (!checkRateLimit(`portal-svc:${session.userId}`, 15, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { message: "Too many renewal requests." } }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = RenewalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid service renewal request." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const result = requestServiceRenewal(parsed.data.serviceId, session.email, parsed.data.note);
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: { message: result.reason } }, { status: result.status });
  }

  const cfg = getSiteConfig();
  const adminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || cfg.officialEmail || "admin@karviontechnologies.in").trim();
  await sendTemplatedEmail("enquiry_admin_alert", adminEmail, {
    referenceCode: result.service.id.slice(0, 10).toUpperCase(),
    fullName: session.fullName,
    organization: "Client Portal",
    clientType: "Active Client",
    email: session.email,
    phone: "Portal Workspace",
    projectTitle: `Service Renewal Request: ${result.service.serviceName}`,
    requiredService: result.service.planTier,
    projectDescription: parsed.data.note || "Client submitted a renewal authorization request from the portal.",
    adminUrl: getAdminPortalUrl(cfg.domain),
  });

  logAudit(session.userId, "PORTAL_SERVICE_RENEWAL_REQUESTED", "ClientService", result.service.id, undefined, ip);
  await syncCrmSnapshotToMongo();

  return NextResponse.json({ ok: true, data: result.service });
}
