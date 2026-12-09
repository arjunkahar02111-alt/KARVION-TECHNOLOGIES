import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getDb, logAudit } from "@/lib/db";
import { buildOtpAuthUri, generateTotpSecret, verifyTotpCode } from "@/lib/totp";

const MfaActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("setup") }),
  z.object({ action: z.literal("enable"), code: z.string().min(6).max(10) }),
  z.object({ action: z.literal("disable"), password: z.string().min(6) }),
]);

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true, data: { totpEnabled: session.totpEnabled } });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = MfaActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: "Invalid MFA request payload." } },
      { status: 400 }
    );
  }

  const db = getDb();
  const ip = getClientIp(req);
  const user = db
    .prepare("SELECT id, email, password_hash, totp_secret, totp_enabled FROM users WHERE id = ?")
    .get(session.userId) as
    | { id: string; email: string; password_hash: string; totp_secret: string | null; totp_enabled: number }
    | undefined;

  if (!user) return NextResponse.json({ ok: false }, { status: 404 });

  if (parsed.data.action === "setup") {
    const secret = generateTotpSecret();
    db.prepare("UPDATE users SET totp_secret = ?, updated_at = ? WHERE id = ?").run(
      secret,
      new Date().toISOString(),
      user.id
    );
    logAudit(user.id, "ADMIN_MFA_SETUP_INITIATED", "User", user.id, undefined, ip);
    return NextResponse.json({
      ok: true,
      data: {
        secret,
        otpauthUri: buildOtpAuthUri(user.email, secret),
      },
    });
  }

  if (parsed.data.action === "enable") {
    if (!user.totp_secret) {
      return NextResponse.json(
        { ok: false, error: { message: "Initiate MFA setup before verifying a code." } },
        { status: 400 }
      );
    }
    if (!verifyTotpCode(user.totp_secret, parsed.data.code)) {
      return NextResponse.json(
        { ok: false, error: { message: "Authenticator code did not match. Check device clock and try again." } },
        { status: 400 }
      );
    }
    db.prepare("UPDATE users SET totp_enabled = 1, updated_at = ? WHERE id = ?").run(
      new Date().toISOString(),
      user.id
    );
    logAudit(user.id, "ADMIN_MFA_ENABLED", "User", user.id, undefined, ip);
    return NextResponse.json({ ok: true, data: { totpEnabled: true } });
  }

  const validPass = await bcrypt.compare(parsed.data.password, user.password_hash);
  if (!validPass) {
    return NextResponse.json(
      { ok: false, error: { message: "Password confirmation failed." } },
      { status: 401 }
    );
  }
  db.prepare("UPDATE users SET totp_enabled = 0, totp_secret = NULL, updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    user.id
  );
  logAudit(user.id, "ADMIN_MFA_DISABLED", "User", user.id, undefined, ip);
  return NextResponse.json({ ok: true, data: { totpEnabled: false } });
}
