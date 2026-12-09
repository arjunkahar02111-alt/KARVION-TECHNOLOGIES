import { NextResponse } from "next/server";
import { z } from "zod";
import { ADMIN_COOKIE_NAME, authenticateAdmin, checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  totpCode: z.string().optional(),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { code: "FORBIDDEN", message: "Cross-origin login rejected." } }, { status: 403 });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`admin-login:${ip}`, 25, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many login attempts from this network. Wait 15 minutes." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "BAD_REQUEST", message: "Valid email and password required." } },
      { status: 400 }
    );
  }

  const auth = await authenticateAdmin(
    parsed.data.email,
    parsed.data.password,
    ip,
    req.headers.get("user-agent") || "",
    parsed.data.totpCode
  );
  if (!auth.ok) {
    const mfaRequired = "mfaRequired" in auth && auth.mfaRequired;
    const locked = "locked" in auth && auth.locked;
    return NextResponse.json(
      {
        ok: false,
        mfaRequired: Boolean(mfaRequired),
        locked: Boolean(locked),
        error: {
          code: locked ? "ACCOUNT_LOCKED" : mfaRequired ? "MFA_REQUIRED" : "UNAUTHORIZED",
          message: auth.reason,
        },
      },
      { status: auth.status }
    );
  }

  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" || req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, data: { user: auth.user } });
  res.cookies.set(ADMIN_COOKIE_NAME, auth.token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    expires: new Date(auth.expiresAt),
  });
  return res;
}
