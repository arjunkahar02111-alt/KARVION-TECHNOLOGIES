import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { listEnquiriesFiltered, recordCrmActivity, upsertCustomerFromInteraction } from "@/lib/crm-db";
import { addEnquiryNote, deleteEnquiry, getDb, getSiteConfig, logAudit, updateEnquiryStatus } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";
import { deleteEnquiriesFromMongo, ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";
import { buildEnquiryTrackingUrl, generateEnquiryTrackingToken } from "@/lib/tracking";
import type { EnquiryStatus } from "@/lib/types";

const BulkEnquiryPatchSchema = z.object({
  ids: z.array(z.string().min(1)).min(1).max(100),
  action: z.enum(["markRead", "markUnread", "archive", "unarchive", "important", "unimportant", "status", "delete"]),
  status: z.string().min(2).max(40).optional(),
});

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });

  const { searchParams } = new URL(req.url);
  const result = listEnquiriesFiltered({
    status: searchParams.get("status") || undefined,
    category: searchParams.get("category") || undefined,
    archived: (searchParams.get("archived") as "active" | "archived" | "all") || "all",
    datePreset: searchParams.get("datePreset") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    sort: searchParams.get("sort") === "oldest" ? "oldest" : "newest",
    q: searchParams.get("q") || undefined,
    page: Number(searchParams.get("page") || 1),
    pageSize: Number(searchParams.get("pageSize") || 50),
  });

  return NextResponse.json({
    ok: true,
    data: result.items,
    meta: {
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
      totalPages: result.totalPages,
    },
  });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });

  const db = getDb();
  const ip = getClientIp(req);
  const now = new Date().toISOString();
  await ensureMongoHydrated({ forceRefresh: true });

  // Bulk enquiry operations
  if (Array.isArray(body.ids)) {
    const parsedBulk = BulkEnquiryPatchSchema.safeParse(body);
    if (!parsedBulk.success) {
      return NextResponse.json({ ok: false, error: { message: "Invalid bulk enquiry action." } }, { status: 400 });
    }
    const { ids, action, status } = parsedBulk.data;
    db.exec("BEGIN;");
    try {
      for (const id of ids) {
        const row = db.prepare("SELECT id, email, reference_code FROM enquiries WHERE id = ?").get(id) as
          | { id: string; email: string; reference_code: string }
          | undefined;
        if (!row) continue;

        if (action === "markRead") {
          db.prepare("UPDATE enquiries SET is_read = 1, updated_at = ? WHERE id = ?").run(now, id);
          db.prepare("UPDATE crm_emails SET is_read = 1, updated_at = ? WHERE enquiry_id = ?").run(now, id);
        } else if (action === "markUnread") {
          db.prepare("UPDATE enquiries SET is_read = 0, updated_at = ? WHERE id = ?").run(now, id);
          db.prepare("UPDATE crm_emails SET is_read = 0, updated_at = ? WHERE enquiry_id = ?").run(now, id);
        } else if (action === "archive") {
          db.prepare("UPDATE enquiries SET is_archived = 1, updated_at = ? WHERE id = ?").run(now, id);
          db.prepare("UPDATE crm_emails SET is_archived = 1, updated_at = ? WHERE enquiry_id = ?").run(now, id);
          recordCrmActivity({
            enquiryId: id,
            actorEmail: session.email,
            activityType: "ARCHIVED",
            title: `Archived enquiry ${row.reference_code}`,
          });
        } else if (action === "unarchive") {
          db.prepare("UPDATE enquiries SET is_archived = 0, updated_at = ? WHERE id = ?").run(now, id);
          db.prepare("UPDATE crm_emails SET is_archived = 0, updated_at = ? WHERE enquiry_id = ?").run(now, id);
        } else if (action === "important") {
          db.prepare("UPDATE enquiries SET is_important = 1, updated_at = ? WHERE id = ?").run(now, id);
          db.prepare("UPDATE crm_emails SET is_important = 1, priority = 'High', updated_at = ? WHERE enquiry_id = ?").run(now, id);
        } else if (action === "unimportant") {
          db.prepare("UPDATE enquiries SET is_important = 0, updated_at = ? WHERE id = ?").run(now, id);
          db.prepare("UPDATE crm_emails SET is_important = 0, priority = 'Normal', updated_at = ? WHERE enquiry_id = ?").run(now, id);
        } else if (action === "status" && status) {
          updateEnquiryStatus(id, status as EnquiryStatus, null);
          db.prepare("UPDATE customers SET status = ?, updated_at = ? WHERE lower(email) = lower(?)").run(status, now, row.email);
          recordCrmActivity({
            enquiryId: id,
            actorEmail: session.email,
            activityType: "STATUS_CHANGED",
            title: `Lead status changed to ${status}`,
            detail: row.reference_code,
          });
        } else if (action === "delete") {
          db.prepare("UPDATE crm_emails SET is_deleted = 1, is_archived = 1, updated_at = ? WHERE enquiry_id = ?").run(now, id);
          deleteEnquiry(id);
        }
      }
      db.exec("COMMIT;");
    } catch (err) {
      db.exec("ROLLBACK;");
      throw err;
    }
    logAudit(session.userId, "ENQUIRY_BULK_ACTION", "Enquiry", ids[0], { action, count: ids.length, status }, ip);
    if (action === "delete") {
      await deleteEnquiriesFromMongo(ids);
    }
    await syncCrmSnapshotToMongo();
    return NextResponse.json({ ok: true, data: { updated: ids.length } });
  }

  if (!body.id) return NextResponse.json({ ok: false }, { status: 400 });

  const enqRow = db.prepare("SELECT * FROM enquiries WHERE id = ?").get(body.id) as
    | Record<string, string | number | null>
    | undefined;
  if (!enqRow) return NextResponse.json({ ok: false, error: { message: "Enquiry not found." } }, { status: 404 });

  const emailLower = String(enqRow.email || "").toLowerCase();
  const custId = emailLower
    ? upsertCustomerFromInteraction({
        email: emailLower,
        fullName: String(enqRow.full_name || ""),
        status: (body.status as EnquiryStatus) || undefined,
      })
    : null;

  if (body.status) {
    const previousStatus = String(enqRow.status || "");
    const nextStatus = String(body.status);
    updateEnquiryStatus(body.id, body.status as EnquiryStatus, body.followUpAt ?? null);
    if (custId) {
      db.prepare("UPDATE customers SET status = ?, updated_at = ? WHERE id = ?").run(body.status, now, custId);
    }
    recordCrmActivity({
      customerId: custId,
      enquiryId: body.id,
      actorEmail: session.email,
      activityType: "STATUS_CHANGED",
      title: `Lead status changed to ${body.status}`,
      detail: `Reference ${String(enqRow.reference_code)} (was ${previousStatus})`,
    });
    logAudit(session.userId, "ENQUIRY_STATUS_UPDATED", "Enquiry", body.id, { status: body.status, previousStatus }, ip);

    if (body.notifyClient === true && emailLower && previousStatus !== nextStatus) {
      const cfg = getSiteConfig();
      const refCode = String(enqRow.reference_code || "");
      const trackingToken = generateEnquiryTrackingToken({
        enquiryId: String(enqRow.id),
        referenceCode: refCode,
        email: emailLower,
      });
      const trackingUrl = buildEnquiryTrackingUrl(cfg.domain, refCode, trackingToken);
      const tplKey =
        nextStatus === "Additional Information Required"
          ? "additional_info_request"
          : "enquiry_status_update";

      await sendTemplatedEmail(
        tplKey,
        emailLower,
        {
          fullName: String(enqRow.full_name || "Client"),
          referenceCode: refCode,
          requiredService: String(enqRow.required_service || ""),
          projectTitle: String(enqRow.project_title || "Your Enquiry"),
          status: nextStatus,
          updatedAt: now,
          trackingUrl,
          message: String(body.clientUpdateMessage || ""),
        },
        {
          replyTo: cfg.officialEmail,
          triggerEvent: "ENQUIRY_STATUS_UPDATED",
          referenceCode: refCode,
          idempotencyKey: `enq-status:${String(enqRow.id)}:${nextStatus}`,
        }
      );
    }
  }

  if (
    body.leadPriority === "High Priority" ||
    body.leadPriority === "Medium Priority" ||
    body.leadPriority === "Low Priority"
  ) {
    db.prepare(
      "UPDATE enquiries SET lead_priority = ?, lead_priority_override = 1, updated_at = ? WHERE id = ?"
    ).run(body.leadPriority, now, body.id);
    recordCrmActivity({
      customerId: custId,
      enquiryId: body.id,
      actorEmail: session.email,
      activityType: "LEAD_PRIORITY_OVERRIDDEN",
      title: `Lead priority set to ${body.leadPriority}`,
      detail: String(enqRow.reference_code),
    });
    logAudit(session.userId, "ENQUIRY_PRIORITY_OVERRIDDEN", "Enquiry", body.id, { leadPriority: body.leadPriority }, ip);
  }

  if (typeof body.assignedTo === "string") {
    const cleanAssignee = body.assignedTo.trim().slice(0, 120);
    db.prepare("UPDATE enquiries SET assigned_to = ?, updated_at = ? WHERE id = ?").run(
      cleanAssignee || null,
      now,
      body.id
    );
    logAudit(session.userId, "ENQUIRY_ASSIGNED", "Enquiry", body.id, { assignedTo: cleanAssignee }, ip);
  }

  if (typeof body.isRead === "boolean") {
    db.prepare("UPDATE enquiries SET is_read = ?, updated_at = ? WHERE id = ?").run(body.isRead ? 1 : 0, now, body.id);
    db.prepare("UPDATE crm_emails SET is_read = ?, updated_at = ? WHERE enquiry_id = ?").run(body.isRead ? 1 : 0, now, body.id);
  }
  if (typeof body.isStarred === "boolean") {
    db.prepare("UPDATE enquiries SET is_starred = ?, updated_at = ? WHERE id = ?").run(body.isStarred ? 1 : 0, now, body.id);
    db.prepare("UPDATE crm_emails SET is_starred = ?, updated_at = ? WHERE enquiry_id = ?").run(body.isStarred ? 1 : 0, now, body.id);
  }
  if (typeof body.isImportant === "boolean") {
    db.prepare("UPDATE enquiries SET is_important = ?, updated_at = ? WHERE id = ?").run(body.isImportant ? 1 : 0, now, body.id);
    db.prepare("UPDATE crm_emails SET is_important = ?, priority = ?, updated_at = ? WHERE enquiry_id = ?").run(
      body.isImportant ? 1 : 0,
      body.isImportant ? "High" : "Normal",
      now,
      body.id
    );
    if (body.isImportant) {
      recordCrmActivity({
        customerId: custId,
        enquiryId: body.id,
        actorEmail: session.email,
        activityType: "MARKED_IMPORTANT",
        title: `Marked ${String(enqRow.reference_code)} as important`,
      });
    }
  }
  if (typeof body.isArchived === "boolean") {
    db.prepare("UPDATE enquiries SET is_archived = ?, updated_at = ? WHERE id = ?").run(body.isArchived ? 1 : 0, now, body.id);
    db.prepare("UPDATE crm_emails SET is_archived = ?, updated_at = ? WHERE enquiry_id = ?").run(body.isArchived ? 1 : 0, now, body.id);
    recordCrmActivity({
      customerId: custId,
      enquiryId: body.id,
      actorEmail: session.email,
      activityType: body.isArchived ? "ARCHIVED" : "RESTORED",
      title: body.isArchived
        ? `Archived enquiry ${String(enqRow.reference_code)}`
        : `Restored enquiry ${String(enqRow.reference_code)}`,
    });
  }
  if (body.category) {
    db.prepare("UPDATE enquiries SET category = ?, updated_at = ? WHERE id = ?").run(String(body.category), now, body.id);
    db.prepare("UPDATE crm_emails SET category = ?, updated_at = ? WHERE enquiry_id = ?").run(String(body.category), now, body.id);
  }

  if (body.noteText && String(body.noteText).trim()) {
    const cleanNote = String(body.noteText).trim().slice(0, 2000);
    addEnquiryNote(body.id, session.email, cleanNote);
    recordCrmActivity({
      customerId: custId,
      enquiryId: body.id,
      actorEmail: session.email,
      activityType: "NOTE_ADDED",
      title: "Internal note added",
      detail: cleanNote,
    });
    logAudit(session.userId, "ENQUIRY_NOTE_ADDED", "Enquiry", body.id, undefined, ip);
  }

  await syncCrmSnapshotToMongo();

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const idsParam = searchParams.get("ids");
  const ids = idsParam ? idsParam.split(",").map((v) => v.trim()).filter(Boolean) : id ? [id] : [];
  if (ids.length === 0) return NextResponse.json({ ok: false }, { status: 400 });

  const db = getDb();
  await ensureMongoHydrated({ forceRefresh: true });
  const now = new Date().toISOString();
  for (const targetId of ids.slice(0, 100)) {
    db.prepare("UPDATE crm_emails SET is_deleted = 1, is_archived = 1, updated_at = ? WHERE enquiry_id = ?").run(now, targetId);
    deleteEnquiry(targetId);
    logAudit(session.userId, "ENQUIRY_DELETED", "Enquiry", targetId, undefined, getClientIp(req));
  }
  await deleteEnquiriesFromMongo(ids.slice(0, 100));
  await syncCrmSnapshotToMongo();
  return NextResponse.json({ ok: true });
}
