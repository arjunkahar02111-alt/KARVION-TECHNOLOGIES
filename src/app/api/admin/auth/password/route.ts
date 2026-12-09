import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  getClientIp,
  issueAdminSessionForUser,
  revokeAllUserSessions,
  verifySameOrigin,
} from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";

const PasswordChangeSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z
    .string()
    .min(10, "New password must be at least 10 characters.")
    .max(128)
    .refine(
      (pw) => /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /\d/.test(pw),
      "Password must include uppercase, lowercase, and numeric characters."
    ),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Cross-origin request rejected." } }, { status: 403 });
  }

  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = PasswordChangeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid password input." } },
      { status: 400 }
    );
  }

  const db = getDb();
  const ip = getClientIp(req);
  const user = db
    .prepare("SELECT id, email, full_name, role, totp_enabled, password_hash FROM users WHERE id = ? AND is_active = 1")
    .get(session.userId) as
    | { id: string; email: string; full_name: string; role: string; totp_enabled: number; password_hash: string }
    | undefined;

  if (!user) return NextResponse.json({ ok: false }, { status: 404 });

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.password_hash);
  if (!valid) {
    logAudit(user.id, "PASSWORD_CHANGE_FAILED", "User", user.id, undefined, ip);
    return NextResponse.json(
      { ok: false, error: { message: "Current password is incorrect." } },
      { status: 401 }
    );
  }

  const nextHash = await bcrypt.hash(parsed.data.newPassword, 10);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?").run(
    nextHash,
    new Date().toISOString(),
    user.id
  );

  // Revoke all old sessions and rotate into a fresh session cookie
  revokeAllUserSessions(user.id);
  const rotated = issueAdminSessionForUser(
    {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
      totpEnabled: user.totp_enabled === 1,
    },
    ip,
    req.headers.get("user-agent") || ""
  );

  logAudit(user.id, "ADMIN_PASSWORD_CHANGED", "User", user.id, { rotatedSession: rotated.sessionId }, ip);

  const isHttps = req.headers.get("x-forwarded-proto") === "https" || req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, data: { message: "Password updated and active sessions rotated." } });
  res.cookies.set(ADMIN_COOKIE_NAME, rotated.token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    expires: new Date(rotated.expiresAt),
  });
  return res;
}
