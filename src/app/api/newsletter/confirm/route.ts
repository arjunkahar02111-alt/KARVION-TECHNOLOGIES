import { NextResponse } from "next/server";
import { confirmNewsletterWithDetails } from "@/lib/db";
import { ensureMongoHydrated, syncNewsletterToMongo } from "@/lib/mongodb";
import { sendWelcomeDigestToSubscriber } from "@/lib/newsletter-broadcast";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = (searchParams.get("token") || "").trim();
  if (!token) {
    return NextResponse.redirect(new URL("/blog/?newsletter_error=invalid", req.url));
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const subscriber = confirmNewsletterWithDetails(token);
  if (!subscriber) {
    return NextResponse.redirect(new URL("/blog/?newsletter_error=invalid", req.url));
  }

  await syncNewsletterToMongo();
  // Send an instant welcome briefing containing the newest article & website updates
  await sendWelcomeDigestToSubscriber(subscriber).catch(() => {});

  return NextResponse.redirect(new URL("/blog/?subscribed=1", req.url));
}
