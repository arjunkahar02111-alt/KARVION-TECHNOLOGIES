import { NextResponse } from "next/server";
import { z } from "zod";
import { authenticatePortalUser, checkRateLimit, getClientIp, PORTAL_COOKIE, verifySameOrigin } from "@/lib/auth";
import { ensureMongoHydrated } from "@/lib/mongodb";

const PortalLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { code: "CSRF_FORBIDDEN", message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }
  if (process.env.ENABLE_CLIENT_PORTAL !== "true") {
    return NextResponse.json(
      { ok: false, error: { code: "CLIENT_PORTAL_DISABLED", message: "Client Portal is currently disabled." } },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`portal-login:${ip}`, 15, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { code: "RATE_LIMITED", message: "Too many login attempts. Wait 15 minutes." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = PortalLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "BAD_REQUEST", message: "Valid email and password required." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const auth = await authenticatePortalUser(
    parsed.data.email,
    parsed.data.password,
    ip,
    req.headers.get("user-agent") || ""
  );
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED", message: auth.reason } }, { status: 401 });
  }

  const isHttps =
    req.headers.get("x-forwarded-proto") === "https" || req.url.startsWith("https://");
  const res = NextResponse.json({ ok: true, data: { user: auth.user } });
  res.cookies.set(PORTAL_COOKIE, auth.token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    expires: new Date(auth.expiresAt),
  });
  return res;
}
