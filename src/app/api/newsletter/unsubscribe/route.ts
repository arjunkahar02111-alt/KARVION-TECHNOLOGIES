import { NextResponse } from "next/server";
import { z } from "zod";
import { unsubscribeNewsletterByEmail, unsubscribeNewsletterByToken } from "@/lib/db";
import { ensureMongoHydrated, syncNewsletterToMongo } from "@/lib/mongodb";
import { verifySubscriberActionToken } from "@/lib/newsletter-broadcast";

const UnsubSchema = z.object({
  email: z.string().trim().email("Valid email required.").max(160),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = (searchParams.get("token") || "").trim();
  const sig = (searchParams.get("sig") || "").trim();

  await ensureMongoHydrated({ forceRefresh: true });

  if (sig) {
    const verified = verifySubscriberActionToken(sig);
    if (!verified || verified.action !== "unsubscribe") {
      return NextResponse.json({ ok: false, message: "Invalid or expired unsubscribe link." }, { status: 400 });
    }
    unsubscribeNewsletterByEmail(verified.email);
    await syncNewsletterToMongo();
    return NextResponse.redirect(new URL("/blog/?unsubscribed=1", req.url));
  }

  if (!token || !unsubscribeNewsletterByToken(token)) {
    return NextResponse.json({ ok: false, message: "Invalid or expired unsubscribe token." }, { status: 400 });
  }

  await syncNewsletterToMongo();
  return NextResponse.redirect(new URL("/blog/?unsubscribed=1", req.url));
}

export async function POST(req: Request) {
  const { searchParams } = new URL(req.url);
  const sig = (searchParams.get("sig") || "").trim();

  await ensureMongoHydrated({ forceRefresh: true });

  // Support RFC 8058 One-Click Unsubscribe via ?sig=...
  if (sig) {
    const verified = verifySubscriberActionToken(sig);
    if (!verified || verified.action !== "unsubscribe") {
      return NextResponse.json({ ok: false, message: "Invalid unsubscribe signature." }, { status: 400 });
    }
    unsubscribeNewsletterByEmail(verified.email);
    await syncNewsletterToMongo();
    return NextResponse.json({ ok: true, data: { message: "Unsubscribed cleanly." } });
  }

  const body = await req.json().catch(() => null);
  const parsed = UnsubSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0]?.message || "Invalid email." } },
      { status: 400 }
    );
  }
  unsubscribeNewsletterByEmail(parsed.data.email);
  await syncNewsletterToMongo();
  return NextResponse.json({ ok: true, data: { message: "If subscribed, your email has been unsubscribed." } });
}
