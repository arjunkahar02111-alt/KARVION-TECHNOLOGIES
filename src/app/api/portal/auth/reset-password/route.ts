import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, revokeAllUserSessions, verifySameOrigin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { consumePortalToken } from "@/lib/ecosystem-db";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const ResetSchema = z.object({
  token: z.string().trim().min(16),
  newPassword: z.string().min(8, "Password must be at least 8 characters.").max(120),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`portal-reset:${ip}`, 10, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Too many attempts. Please try again later." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = ResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Valid token and password required." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const consumed = consumePortalToken(parsed.data.token, ["RESET_PASSWORD", "PORTAL_INVITE"]);
  if (!consumed.ok) {
    return NextResponse.json({ ok: false, error: { message: consumed.reason } }, { status: 400 });
  }

  const user = getDb()
    .prepare("SELECT id, role FROM users WHERE id = ?")
    .get(consumed.userId) as { id: string; role: string } | undefined;
  if (!user || user.role !== "CLIENT") {
    return NextResponse.json({ ok: false, error: { message: "Invalid portal account." } }, { status: 400 });
  }

  const nextHash = bcrypt.hashSync(parsed.data.newPassword, 10);
  getDb()
    .prepare(
      "UPDATE users SET password_hash = ?, email_verified = 1, is_active = 1, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?"
    )
    .run(nextHash, new Date().toISOString(), user.id);

  revokeAllUserSessions(user.id);
  logAudit(user.id, "PORTAL_PASSWORD_RESET_COMPLETED", "User", user.id, { via: consumed.tokenType }, ip);
  await syncCrmSnapshotToMongo();

  return NextResponse.json({
    ok: true,
    data: { message: "Password updated successfully. You can now sign in to your Client Portal." },
  });
}
