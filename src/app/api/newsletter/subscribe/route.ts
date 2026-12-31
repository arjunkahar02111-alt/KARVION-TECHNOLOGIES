import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { getSiteConfig, subscribeNewsletter } from "@/lib/db";
import { sendTemplatedEmail } from "@/lib/email";
import { isReservedTestEmailDomain } from "@/lib/email-design";
import { ensureMongoHydrated, syncNewsletterToMongo } from "@/lib/mongodb";
import { sendWelcomeDigestToSubscriber } from "@/lib/newsletter-broadcast";

const SubSchema = z.object({
  email: z.string().trim().email("Valid email required.").max(160),
  name: z.string().trim().max(80).optional(),
  topics: z.enum(["all", "blog", "updates"]).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`sub:${ip}`, 15, 60 * 60 * 1000)) {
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

  if (isReservedTestEmailDomain(parsed.data.email)) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: "Please use a real email address (reserved test/example domains cannot receive briefings)." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const { confirmToken, unsubscribeToken, alreadyConfirmed, topics } = subscribeNewsletter(parsed.data.email, {
    name: parsed.data.name,
    topics: parsed.data.topics,
  });
  await syncNewsletterToMongo();

  if (alreadyConfirmed) {
    await sendWelcomeDigestToSubscriber({
      email: parsed.data.email.trim().toLowerCase(),
      subscriberName: parsed.data.name,
      topics,
    });
    return NextResponse.json({
      ok: true,
      data: {
        alreadyConfirmed: true,
        topics,
        message: "You are already confirmed! We updated your alert preferences and sent today's latest briefing to your inbox.",
      },
    });
  }

  const cfg = getSiteConfig();
  const cleanDomain = cfg.domain.replace(/\/$/, "");
  const emailRes = await sendTemplatedEmail("newsletter_confirmation", parsed.data.email, {
    confirmUrl: `${cleanDomain}/api/newsletter/confirm/?token=${confirmToken}`,
    unsubscribeUrl: `${cleanDomain}/api/newsletter/unsubscribe/?token=${unsubscribeToken}`,
  });
  await syncNewsletterToMongo();

  return NextResponse.json({
    ok: true,
    data: {
      alreadyConfirmed: false,
      topics,
      sent: Boolean(emailRes.sent),
      message: emailRes.sent
        ? "Confirmation email sent! Open your inbox and click 'Confirm Subscription' to activate instant blog & website alerts."
        : "Subscription recorded. Confirmation link queued for your email.",
    },
  });
}
