import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  getCrmEmailById,
  listCrmEmails,
  mutateCrmEmailAction,
  recordOutboundEmailToCrm,
  upsertImapMessageToCrmEmail,
} from "@/lib/crm-db";
import { createEnquiry, getDb, getSiteConfig, logAudit } from "@/lib/db";
import { getSmtpStatus, sendTemplatedEmail } from "@/lib/email";
import { fetchFullInboxMessageByUid, fetchRecentInboxMessages, resolveImapConfig } from "@/lib/imap";
import { ensureMongoHydrated, isMongoConfigured, syncCrmSnapshotToMongo, syncEmailIdsToMongo, syncSupportTicketToMongo } from "@/lib/mongodb";
import type { EmailCategory } from "@/lib/types";

const ImportInboxMailSchema = z.object({
  action: z.literal("import"),
  emailId: z.string().trim().max(80).optional(),
  fromName: z.string().trim().min(1).max(120),
  fromEmail: z.string().trim().email().max(160),
  subject: z.string().trim().min(1).max(180),
  preview: z.string().trim().max(12000).optional().default(""),
  date: z.string().trim().max(120).optional().default(""),
});

const ComposeMailSchema = z.object({
  action: z.literal("compose"),
  toEmail: z.string().trim().email("Valid recipient email required.").max(160),
  recipientName: z.string().trim().max(120).optional().default("Client"),
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  message: z.string().trim().min(2, "Message is required.").max(8000),
  enquiryId: z.string().trim().max(80).optional(),
});

const MutateMailSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(100),
  action: z.enum([
    "markRead",
    "markUnread",
    "star",
    "unstar",
    "important",
    "unimportant",
    "archive",
    "unarchive",
    "delete",
    "setCategory",
  ]),
  category: z.enum(["Inquiry", "Support Request", "Business Proposal", "General"]).optional(),
});

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: { code: "UNAUTHORIZED", message: "Admin session expired. Please sign in again." } },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const shouldSync = searchParams.get("sync") !== "0";
  const shouldRefresh = shouldSync || searchParams.get("refresh") === "1";

  try {
    await ensureMongoHydrated({ forceRefresh: shouldRefresh });
  } catch (err) {
    console.error("CRM mail hydration error:", err instanceof Error ? err.message : "unknown");
  }

  const uidParam = searchParams.get("uid");
  const emailIdParam = searchParams.get("emailId");

  // On-demand full IMAP body fetch when admin opens an email
  if (uidParam && emailIdParam) {
    try {
      const uidNum = Number(uidParam);
      const fullItem = await fetchFullInboxMessageByUid(uidNum);
      if (fullItem) {
        const upserted = upsertImapMessageToCrmEmail(fullItem);
        if (upserted?.changed && !upserted.ticketId) {
          await syncEmailIdsToMongo([emailIdParam]);
        }
      }
      const updated = getCrmEmailById(emailIdParam);
      return NextResponse.json({ ok: true, data: { email: updated } });
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: { message: err instanceof Error ? err.message : "Failed to load email message." } },
        { status: 500 }
      );
    }
  }

  try {
    const db = getDb();
    const cfg = resolveImapConfig();
    let inbox = {
      configured: cfg.configured,
      host: cfg.host,
      userMasked: cfg.userMasked,
      totalInbox: 0,
      messages: [] as Awaited<ReturnType<typeof fetchRecentInboxMessages>>["messages"],
      error: undefined as string | undefined,
    };

    if (shouldSync) {
      try {
        inbox = {
          ...inbox,
          ...(await fetchRecentInboxMessages(30)),
        };
        if (inbox.messages && inbox.messages.length > 0) {
          const changedEmailIds: string[] = [];
          const changedTicketIds = new Set<string>();
          for (const msg of inbox.messages) {
            const res = upsertImapMessageToCrmEmail(msg);
            if (res?.changed) {
              if (res.ticketId) changedTicketIds.add(res.ticketId);
              else changedEmailIds.push(res.id);
            }
          }
          if (changedEmailIds.length > 0) {
            await syncEmailIdsToMongo(changedEmailIds);
          }
          for (const tid of changedTicketIds) {
            await syncSupportTicketToMongo(tid);
          }
        }
      } catch (imapErr) {
        inbox.error = imapErr instanceof Error ? imapErr.message : "IMAP sync error.";
      }
    }

    const emails = listCrmEmails({
      filter: searchParams.get("filter") || "all",
      source: searchParams.get("source") || "all",
      category: searchParams.get("category") || "All",
      datePreset: searchParams.get("datePreset") || "all",
      dateFrom: searchParams.get("dateFrom") || undefined,
      dateTo: searchParams.get("dateTo") || undefined,
      sort: searchParams.get("sort") === "oldest" ? "oldest" : "newest",
      q: searchParams.get("q") || undefined,
      page: Number(searchParams.get("page") || 1),
      pageSize: Number(searchParams.get("pageSize") || 25),
    });

    const logs = db
      .prepare("SELECT id, template_key, recipient_email, subject, status, detail, created_at FROM email_logs ORDER BY created_at DESC LIMIT 40")
      .all();

    const smtp = getSmtpStatus();
    const mongoConfigured = isMongoConfigured();
    const isVercelTmp = Boolean(process.env.VERCEL && !process.env.DATABASE_URL && !mongoConfigured);

    return NextResponse.json({
      ok: true,
      data: {
        inbox,
        emails,
        logs,
        smtp,
        syncedAt: new Date().toISOString(),
        storage: {
          isVercelTmp,
          mongoConfigured,
        },
      },
    });
  } catch (err) {
    console.error("GET /api/admin/crm-mail error:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { ok: false, error: { message: err instanceof Error ? err.message : "Failed to load inbox messages." } },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = MutateMailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid email update payload." } }, { status: 400 });
  }

  await ensureMongoHydrated();

  const res = mutateCrmEmailAction({
    ids: parsed.data.ids,
    action: parsed.data.action,
    category: parsed.data.category as EmailCategory | undefined,
    actorEmail: session.email,
  });

  await syncEmailIdsToMongo(parsed.data.ids);

  logAudit(
    session.userId,
    "CRM_EMAIL_ACTION",
    "CrmEmail",
    parsed.data.ids[0],
    { action: parsed.data.action, count: parsed.data.ids.length },
    getClientIp(req)
  );

  return NextResponse.json({ ok: true, data: res });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  await ensureMongoHydrated();

  if (body?.action === "compose") {
    const parsedCompose = ComposeMailSchema.safeParse(body);
    if (!parsedCompose.success) {
      return NextResponse.json(
        { ok: false, error: { message: parsedCompose.error.issues[0]?.message || "Invalid compose payload." } },
        { status: 400 }
      );
    }
    const cfg = getSiteConfig();
    const sendResult = await sendTemplatedEmail(
      "crm_client_reply",
      parsedCompose.data.toEmail,
      {
        fullName: parsedCompose.data.recipientName || "Client",
        subject: parsedCompose.data.subject,
        message: parsedCompose.data.message,
      },
      { replyTo: cfg.officialEmail }
    );
    recordOutboundEmailToCrm({
      toEmail: parsedCompose.data.toEmail,
      recipientName: parsedCompose.data.recipientName,
      subject: parsedCompose.data.subject,
      message: parsedCompose.data.message,
      enquiryId: parsedCompose.data.enquiryId || null,
      actorEmail: session.email,
      messageId: "messageId" in sendResult && typeof sendResult.messageId === "string" ? sendResult.messageId : null,
    });
    logAudit(
      session.userId,
      "CRM_EMAIL_COMPOSED",
      "Email",
      parsedCompose.data.toEmail,
      { sent: Boolean(sendResult.sent), subject: parsedCompose.data.subject },
      getClientIp(req)
    );
    await syncCrmSnapshotToMongo();
    return NextResponse.json({ ok: true, data: sendResult });
  }

  const parsed = ImportInboxMailSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid inbox import payload." } }, { status: 400 });
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT id, reference_code FROM enquiries WHERE lower(email) = lower(?) AND project_title = ? LIMIT 1")
    .get(parsed.data.fromEmail, parsed.data.subject) as { id: string; reference_code: string } | undefined;

  if (existing) {
    if (parsed.data.emailId) {
      db.prepare("UPDATE crm_emails SET enquiry_id = ?, reference_code = ? WHERE id = ?").run(
        existing.id,
        existing.reference_code,
        parsed.data.emailId
      );
    }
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

  if (parsed.data.emailId) {
    db.prepare("UPDATE crm_emails SET enquiry_id = ?, reference_code = ? WHERE id = ?").run(
      created.id,
      created.referenceCode,
      parsed.data.emailId
    );
  }

  logAudit(
    session.userId,
    "CRM_INBOX_LEAD_IMPORTED",
    "Enquiry",
    created.referenceCode,
    { fromEmail: parsed.data.fromEmail },
    getClientIp(req)
  );

  await syncCrmSnapshotToMongo();

  return NextResponse.json({ ok: true, data: created }, { status: 201 });
}
