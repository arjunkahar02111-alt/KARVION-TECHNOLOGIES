import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getClientIp,
  getPortalSession,
  revokeAllUserSessions,
  verifySameOrigin,
} from "@/lib/auth";
import { logAudit } from "@/lib/db";
import {
  changePortalUserPassword,
  getPortalAccountProfile,
  updatePortalAccountProfile,
} from "@/lib/ecosystem-db";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const ProfileUpdateSchema = z.object({
  action: z.enum(["updateProfile", "changePassword"]),
  fullName: z.string().trim().min(2).max(120).optional(),
  companyName: z.string().trim().max(140).optional(),
  phone: z.string().trim().max(32).optional(),
  currentPassword: z.string().min(6).max(120).optional(),
  newPassword: z.string().min(8).max(120).optional(),
});

export async function GET() {
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  await ensureMongoHydrated();
  const profile = getPortalAccountProfile(session.userId);
  if (!profile) return NextResponse.json({ ok: false }, { status: 404 });
  return NextResponse.json({ ok: true, data: profile });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid account update." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const ip = getClientIp(req);

  if (parsed.data.action === "changePassword") {
    if (!parsed.data.currentPassword || !parsed.data.newPassword) {
      return NextResponse.json(
        { ok: false, error: { message: "Current password and new password (min 8 chars) are required." } },
        { status: 400 }
      );
    }
    const res = await changePortalUserPassword(
      session.userId,
      parsed.data.currentPassword,
      parsed.data.newPassword
    );
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: { message: res.reason } }, { status: 400 });
    }
    revokeAllUserSessions(session.userId);
    logAudit(session.userId, "PORTAL_PASSWORD_CHANGED", "User", session.userId, undefined, ip);
    await syncCrmSnapshotToMongo();
    return NextResponse.json({ ok: true, data: { reloginRequired: true } });
  }

  if (!parsed.data.fullName) {
    return NextResponse.json({ ok: false, error: { message: "Full name is required." } }, { status: 400 });
  }
  const updated = updatePortalAccountProfile(session.userId, {
    fullName: parsed.data.fullName,
    companyName: parsed.data.companyName,
    phone: parsed.data.phone,
  });
  logAudit(session.userId, "PORTAL_PROFILE_UPDATED", "User", session.userId, undefined, ip);
  await syncCrmSnapshotToMongo();
  return NextResponse.json({ ok: true, data: updated });
}
