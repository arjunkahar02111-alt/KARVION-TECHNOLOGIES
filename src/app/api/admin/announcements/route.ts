import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { emitAnnouncementChange } from "@/lib/announcement-events";
import {
  CRITICAL_ALLOWED_CATEGORIES,
  getAnnouncementLifecycleStatus,
  validateAndNormalizeAnnouncement,
} from "@/lib/announcements";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  deleteAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  logAudit,
  upsertAnnouncement,
} from "@/lib/db";
import { deleteCmsDocFromMongo, ensureMongoHydrated, syncCmsToMongo } from "@/lib/mongodb";
import { notifySubscribersOfAnnouncement } from "@/lib/newsletter-broadcast";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  return NextResponse.json(
    {
      ok: true,
      data: getAllAnnouncements(),
      serverTime: new Date().toISOString(),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const validated = validateAndNormalizeAnnouncement(body);
  if (!validated.ok) {
    return NextResponse.json(
      { ok: false, error: { message: validated.message } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const saved = upsertAnnouncement(validated.data);
  await syncCmsToMongo();
  emitAnnouncementChange("created");
  revalidatePath("/", "layout");

  let notification: Record<string, unknown> | null = null;
  if (
    saved.isActive &&
    body?.notifySubscribers !== false &&
    (getAnnouncementLifecycleStatus(saved) === "active" || Boolean(body?.forceNotify))
  ) {
    notification = await notifySubscribersOfAnnouncement(saved, {
      force: Boolean(body?.forceNotify),
    });
  }

  logAudit(
    session.userId,
    "ANNOUNCEMENT_CREATED",
    "Announcement",
    saved.id,
    { title: saved.title, category: saved.category, isActive: saved.isActive, notification },
    getClientIp(req)
  );

  return NextResponse.json({ ok: true, data: saved, ...(notification ? { notification } : {}) }, { status: 201 });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "string" || !body.id.trim()) {
    return NextResponse.json(
      { ok: false, error: { message: "Announcement id is required." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const existing = getAnnouncementById(body.id.trim());
  if (!existing) {
    return NextResponse.json(
      { ok: false, error: { message: "Announcement not found." } },
      { status: 404 }
    );
  }

  let saved;
  if (body.action === "toggleActive") {
    saved = upsertAnnouncement({
      ...existing,
      isActive: typeof body.isActive === "boolean" ? body.isActive : !existing.isActive,
    });
  } else if (body.action === "setPriority") {
    const nextPriority = Number(body.priority);
    if (!Number.isInteger(nextPriority) || nextPriority < 1 || nextPriority > 100) {
      return NextResponse.json(
        { ok: false, error: { message: "Priority must be an integer between 1 and 100." } },
        { status: 400 }
      );
    }
    if (nextPriority >= 95 && !CRITICAL_ALLOWED_CATEGORIES.has(existing.category)) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            message:
              "Critical priority (>=95) is restricted to Important Notice or Maintenance announcements.",
          },
        },
        { status: 400 }
      );
    }
    const derivedLevel = nextPriority >= 95 ? "Critical" : nextPriority >= 70 ? "High" : "Normal";
    saved = upsertAnnouncement({
      ...existing,
      priority: nextPriority,
      priorityLevel: derivedLevel,
    });
  } else {
    const validated = validateAndNormalizeAnnouncement({ ...existing, ...body, id: existing.id });
    if (!validated.ok) {
      return NextResponse.json(
        { ok: false, error: { message: validated.message } },
        { status: 400 }
      );
    }
    saved = upsertAnnouncement({ ...validated.data, id: existing.id });
  }

  await syncCmsToMongo();
  emitAnnouncementChange("updated");
  revalidatePath("/", "layout");

  let notification: Record<string, unknown> | null = null;
  if (
    saved.isActive &&
    body.notifySubscribers === true &&
    (getAnnouncementLifecycleStatus(saved) === "active" || Boolean(body.forceNotify))
  ) {
    notification = await notifySubscribersOfAnnouncement(saved, {
      force: Boolean(body.forceNotify),
    });
  }

  logAudit(
    session.userId,
    "ANNOUNCEMENT_UPDATED",
    "Announcement",
    saved.id,
    { title: saved.title, isActive: saved.isActive, priority: saved.priority, notification },
    getClientIp(req)
  );

  return NextResponse.json({ ok: true, data: saved, ...(notification ? { notification } : {}) });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  const url = new URL(req.url);
  let id = url.searchParams.get("id")?.trim() || "";
  if (!id) {
    const body = (await req.json().catch(() => null)) as { id?: unknown } | null;
    if (body && typeof body.id === "string") {
      id = body.id.trim();
    }
  }
  if (!id) {
    return NextResponse.json(
      { ok: false, error: { message: "Announcement id is required." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const deleted = deleteAnnouncement(id);
  if (!deleted) {
    return NextResponse.json(
      { ok: false, error: { message: "Announcement not found." } },
      { status: 404 }
    );
  }

  await deleteCmsDocFromMongo("cms_announcements", id);
  emitAnnouncementChange("deleted");
  revalidatePath("/", "layout");

  logAudit(session.userId, "ANNOUNCEMENT_DELETED", "Announcement", id, undefined, getClientIp(req));

  return NextResponse.json({ ok: true, data: { id } });
}
