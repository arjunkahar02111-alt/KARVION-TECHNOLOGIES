import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, revokeAllUserSessions, verifySameOrigin } from "@/lib/auth";
import { getClientEngagements, getDb, getSiteConfig, logAudit, setTeamUserActive } from "@/lib/db";
import {
  addProjectMessage,
  CLIENT_PROJECT_STATUSES,
  createPortalNotification,
  deleteClientEngagement,
  deleteClientInvoice,
  deleteClientService,
  getLeadConversionFunnelAnalytics,
  listClientInvoices,
  listClientServices,
  listPortalNotifications,
  listProjectMessages,
  provisionPortalClientAccount,
  upsertClientEngagement,
  upsertClientInvoice,
  upsertClientService,
} from "@/lib/ecosystem-db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";
import type { ClientInvoiceStatus, ClientServiceStatus, PortalNotificationCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

const EngagementSchema = z.object({
  id: z.string().optional(),
  clientEmail: z.string().trim().email().max(160),
  projectCode: z.string().trim().max(40).optional(),
  title: z.string().trim().min(2).max(160),
  division: z.string().trim().min(2).max(140),
  status: z.enum(CLIENT_PROJECT_STATUSES),
  progressPct: z.coerce.number().int().min(0).max(100),
  deadlineAt: z.string().nullable().optional(),
  enquiryId: z.string().nullable().optional(),
  details: z.object({
    milestones: z.array(z.object({ title: z.string(), state: z.string(), targetDate: z.string() })).default([]),
    deliverables: z
      .array(
        z.object({
          name: z.string(),
          type: z.string(),
          status: z.string(),
          fileId: z.string().optional(),
        })
      )
      .default([]),
    invoices: z
      .array(z.object({ invoiceNo: z.string(), description: z.string(), amount: z.string(), status: z.string() }))
      .default([]),
    summary: z.string().optional(),
  }),
});

const ServiceSchema = z.object({
  id: z.string().optional(),
  clientEmail: z.string().trim().email().max(160),
  serviceName: z.string().trim().min(2).max(160),
  planTier: z.string().trim().max(80).default("Standard"),
  billingCycle: z.string().trim().max(60).default("Quarterly"),
  status: z.enum(["Active", "Expiring Soon", "Pending Renewal", "Paused", "Expired"]),
  startedAt: z.string().optional(),
  expiresAt: z.string().nullable().optional(),
  renewalRequested: z.boolean().optional(),
  renewalNote: z.string().max(500).optional(),
  notes: z.string().max(1000).optional(),
});

const InvoiceSchema = z.object({
  id: z.string().optional(),
  clientEmail: z.string().trim().email().max(160),
  projectCode: z.string().trim().max(40).optional().default(""),
  invoiceNumber: z.string().trim().max(50).optional().default(""),
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(600).optional().default(""),
  amountDisplay: z.string().trim().min(1).max(60),
  currency: z.string().trim().max(10).optional().default("USD"),
  status: z.enum(["Unpaid", "Paid", "Partially Paid", "Overdue", "Void"]),
  dueDate: z.string().nullable().optional(),
  paidAt: z.string().nullable().optional(),
  receiptRef: z.string().trim().max(80).optional().default(""),
  documentId: z.string().nullable().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  const db = getDb();

  const clients = db
    .prepare(
      "SELECT id, email, full_name, company_name, phone, is_active, email_verified, last_login_at, created_at FROM users WHERE role = 'CLIENT' ORDER BY created_at DESC"
    )
    .all();

  const engagements = getClientEngagements("", true).map((e) => ({
    ...e,
    messages: listProjectMessages(e.id),
  }));

  return NextResponse.json(
    {
      ok: true,
      data: {
        clients,
        engagements,
        services: listClientServices("", true),
        invoices: listClientInvoices("", true),
        notifications: listPortalNotifications("", true),
        leadFunnel: getLeadConversionFunnelAnalytics(),
      },
    },
    { headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
  );
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.action !== "string") {
    return NextResponse.json({ ok: false, error: { message: "Action is required." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const ip = getClientIp(req);
  const cfg = getSiteConfig();

  switch (body.action) {
    case "inviteClient": {
      const parsed = z
        .object({
          email: z.string().trim().email().max(160),
          fullName: z.string().trim().min(2).max(120),
          companyName: z.string().trim().max(140).optional(),
          phone: z.string().trim().max(32).optional(),
        })
        .safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ ok: false, error: { message: "Valid client name and email required." } }, { status: 400 });
      }
      const res = provisionPortalClientAccount(parsed.data);
      if (!res.ok) {
        return NextResponse.json({ ok: false, error: { message: res.reason } }, { status: 409 });
      }
      const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || cfg.domain || "https://www.karviontechnologies.in").replace(/\/$/, "");
      const inviteUrl = `${baseUrl}/portal/?mode=invite&token=${encodeURIComponent(res.rawInviteToken)}`;
      const mail = await sendTemplatedEmail("portal_invitation", res.email, {
        fullName: res.fullName,
        email: res.email,
        inviteUrl,
      });
      logAudit(session.userId, "ADMIN_PORTAL_CLIENT_INVITED", "User", res.userId, { email: res.email }, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({
        ok: true,
        data: { userId: res.userId, email: res.email, createdNew: res.createdNew, emailSent: Boolean(mail.sent), inviteUrl },
      });
    }

    case "toggleClientActive": {
      const userId = String(body.userId || "").trim();
      const isActive = Boolean(body.isActive);
      if (!userId) return NextResponse.json({ ok: false, error: { message: "userId required." } }, { status: 400 });
      setTeamUserActive(userId, isActive);
      if (!isActive) revokeAllUserSessions(userId);
      logAudit(session.userId, "ADMIN_CLIENT_STATUS_CHANGED", "User", userId, { isActive }, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({ ok: true });
    }

    case "saveEngagement": {
      const parsed = EngagementSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid project payload." } },
          { status: 400 }
        );
      }
      const saved = upsertClientEngagement(parsed.data);
      logAudit(session.userId, "ADMIN_PROJECT_SAVED", "ClientEngagement", saved.id, { status: saved.status, progressPct: saved.progressPct }, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({ ok: true, data: saved });
    }

    case "replyProjectMessage": {
      const engId = String(body.engagementId || "").trim();
      const messageText = String(body.messageText || "").trim().slice(0, 3000);
      if (!engId || messageText.length < 2) {
        return NextResponse.json({ ok: false, error: { message: "Engagement ID and message are required." } }, { status: 400 });
      }
      const saved = addProjectMessage({
        engagementId: engId,
        senderType: "ADMIN",
        senderName: session.fullName,
        senderEmail: session.email,
        messageText,
      });
      logAudit(session.userId, "ADMIN_PROJECT_MESSAGE_SENT", "ClientEngagement", engId, undefined, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({ ok: true, data: saved });
    }

    case "saveService": {
      const parsed = ServiceSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid service payload." } },
          { status: 400 }
        );
      }
      const saved = upsertClientService({
        ...parsed.data,
        status: parsed.data.status as ClientServiceStatus,
      });
      logAudit(session.userId, "ADMIN_CLIENT_SERVICE_SAVED", "ClientService", saved.id, { status: saved.status }, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({ ok: true, data: saved });
    }

    case "saveInvoice": {
      const parsed = InvoiceSchema.safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json(
          { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid invoice payload." } },
          { status: 400 }
        );
      }
      const saved = upsertClientInvoice({
        ...parsed.data,
        status: parsed.data.status as ClientInvoiceStatus,
      });
      logAudit(session.userId, "ADMIN_CLIENT_INVOICE_SAVED", "ClientInvoice", saved.id, { invoiceNumber: saved.invoiceNumber, status: saved.status }, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({ ok: true, data: saved });
    }

    case "sendNotification": {
      const parsed = z
        .object({
          clientEmail: z.string().trim().email(),
          category: z.enum(["project_update", "milestone", "support_reply", "invoice", "service_expiry", "announcement", "account"]),
          title: z.string().trim().min(2).max(160),
          message: z.string().trim().min(2).max(600),
        })
        .safeParse(body.payload);
      if (!parsed.success) {
        return NextResponse.json({ ok: false, error: { message: "Invalid notification payload." } }, { status: 400 });
      }
      const created = createPortalNotification({
        ...parsed.data,
        category: parsed.data.category as PortalNotificationCategory,
      });
      logAudit(session.userId, "ADMIN_PORTAL_NOTIFICATION_SENT", "PortalNotification", created.id, { email: parsed.data.clientEmail }, ip);
      await syncCrmSnapshotToMongo();
      return NextResponse.json({ ok: true, data: created });
    }

    default:
      return NextResponse.json({ ok: false, error: { message: "Unknown portal action." } }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "";
  const id = (searchParams.get("id") || "").trim();
  if (!id || !type) return NextResponse.json({ ok: false, error: { message: "type and id required." } }, { status: 400 });

  await ensureMongoHydrated();
  let ok = false;
  if (type === "engagement") ok = deleteClientEngagement(id);
  else if (type === "service") ok = deleteClientService(id);
  else if (type === "invoice") ok = deleteClientInvoice(id);

  if (!ok) return NextResponse.json({ ok: false, error: { message: "Record not found." } }, { status: 404 });

  logAudit(session.userId, "ADMIN_PORTAL_RECORD_DELETED", type, id, undefined, getClientIp(req));
  await syncCrmSnapshotToMongo();
  return NextResponse.json({ ok: true });
}
