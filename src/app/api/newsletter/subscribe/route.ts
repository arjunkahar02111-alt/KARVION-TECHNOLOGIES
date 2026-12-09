import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { getSiteConfig, subscribeNewsletter } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";

const SubSchema = z.object({
  email: z.string().trim().email("Valid email required.").max(160),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`sub:${ip}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { code: "RATE_LIMITED", message: "Rate limit exceeded." } }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = SubSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid email." } },
      { status: 400 }
    );
  }

  const { confirmToken, unsubscribeToken } = subscribeNewsletter(parsed.data.email);
  const cfg = getSiteConfig();
  await sendTemplatedEmail("newsletter_confirmation", parsed.data.email, {
    confirmUrl: `${cfg.domain}/api/newsletter/confirm/?token=${confirmToken}`,
    unsubscribeUrl: `${cfg.domain}/api/newsletter/unsubscribe/?token=${unsubscribeToken}`,
  });

  return NextResponse.json({
    ok: true,
    data: { message: "Subscription recorded. Confirmation link queued for your email." },
  });
}
