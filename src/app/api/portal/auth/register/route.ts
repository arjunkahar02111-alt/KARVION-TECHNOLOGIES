import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getDb, getSiteConfig, logAudit } from "@/lib/db";
import { registerPortalCustomer } from "@/lib/ecosystem-db";
import { sendTemplatedEmail } from "@/lib/email";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Valid email address is required.").max(160),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(120),
  companyName: z.string().trim().max(140).optional().default(""),
  phone: z.string().trim().max(32).optional().default(""),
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
      { ok: false, error: { message: "Client Portal is currently disabled." } },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`portal-reg:${ip}`, 8, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Too many registration attempts. Please try again later." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid registration fields." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });

  const reg = registerPortalCustomer(parsed.data);
  if (!reg.ok) {
    return NextResponse.json(
      { ok: false, error: { message: reg.reason } },
      { status: 409 }
    );
  }

  const cfg = getSiteConfig();
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || cfg.domain || "https://www.karviontechnologies.in").replace(/\/$/, "");
  const verifyUrl = `${baseUrl}/api/portal/auth/verify-email/?token=${encodeURIComponent(reg.rawToken)}`;

  const mailRes = await sendTemplatedEmail("account_verification", reg.email, {
    fullName: parsed.data.fullName,
    verifyUrl,
  });

  // If SMTP is not configured in local dev, keep explicit verify flag accurate; in production SMTP sends verification link
  logAudit(reg.userId, "PORTAL_CUSTOMER_REGISTERED", "User", reg.userId, { email: reg.email }, ip);
  await syncCrmSnapshotToMongo();

  const smtpConfigured = Boolean((process.env.SMTP_HOST || "").trim() && (process.env.SMTP_USER || "").trim());

  // Safety note: if no SMTP server is configured in local/offline environments, return a hint without auto-verifying in prod
  if (!smtpConfigured && process.env.NODE_ENV !== "production") {
    getDb().prepare("UPDATE users SET email_verified = 1 WHERE id = ?").run(reg.userId);
    return NextResponse.json(
      {
        ok: true,
        data: {
          email: reg.email,
          requiresVerification: false,
          message: "Account created (local mode auto-verified because SMTP is not configured).",
        },
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      data: {
        email: reg.email,
        requiresVerification: true,
        emailSent: Boolean(mailRes.sent),
        message: "Registration received. Please check your email for the verification link to activate your portal account.",
      },
    },
    { status: 201 }
  );
}
