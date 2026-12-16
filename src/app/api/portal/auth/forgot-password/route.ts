import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getDb, getSiteConfig, logAudit } from "@/lib/db";
import { createPortalToken } from "@/lib/ecosystem-db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const ForgotSchema = z.object({
  email: z.string().trim().email("Valid email address is required.").max(160),
});

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }
  if (process.env.ENABLE_CLIENT_PORTAL !== "true") {
    return NextResponse.json(
      { ok: false, error: { message: "Client Portal is disabled." } },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`portal-forgot:${ip}`, 6, 15 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Too many reset requests. Please wait before trying again." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = ForgotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: "Please provide a valid email address." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const normalized = parsed.data.email.toLowerCase();
  const user = getDb()
    .prepare("SELECT id, email, full_name, role, is_active FROM users WHERE lower(email) = ?")
    .get(normalized) as
    | { id: string; email: string; full_name: string; role: string; is_active: number }
    | undefined;

  // Always return generic 200 to prevent account enumeration
  if (user && user.role === "CLIENT" && user.is_active === 1) {
    const { rawToken } = createPortalToken(user.id, user.email, "RESET_PASSWORD", 60);
    const cfg = getSiteConfig();
    const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || cfg.domain || "https://www.karviontechnologies.in").replace(/\/$/, "");
    const resetUrl = `${baseUrl}/portal/?mode=reset&token=${encodeURIComponent(rawToken)}`;

    await sendTemplatedEmail("password_reset", user.email, {
      fullName: user.full_name,
      resetUrl,
    });
    logAudit(user.id, "PORTAL_PASSWORD_RESET_REQUESTED", "User", user.id, { email: user.email }, ip);
    await syncCrmSnapshotToMongo();
  }

  return NextResponse.json({
    ok: true,
    data: {
      message: "If an active client portal account matches that email, a password reset link has been sent.",
    },
  });
}
