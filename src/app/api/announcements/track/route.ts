import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getAnnouncementById, recordAnnouncementEvent } from "@/lib/db";
import { ensureMongoHydrated, syncAnnouncementEventToMongo } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

const trackSchema = z.object({
  announcementId: z.string().trim().min(2).max(80),
  eventType: z.enum(["IMPRESSION", "CTA_CLICK", "DISMISS", "CONVERSION"]),
  sessionKey: z.string().trim().min(4).max(80),
  deviceCategory: z.enum(["Desktop", "Mobile", "Tablet"]).default("Desktop"),
  conversionRef: z.string().trim().max(80).optional(),
});

function buildDailyVisitorHash(ip: string, userAgent: string, dayKey: string): string {
  const salt = `${process.env.SESSION_SECRET || "karvion-dev-ip-salt"}:${dayKey}`;
  return crypto
    .createHmac("sha256", salt)
    .update(`${ip}|${userAgent.slice(0, 120)}`)
    .digest("hex")
    .slice(0, 24);
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: { message: "Forbidden cross-origin request." } },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`ann-track:${ip}`, 90, 60_000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Rate limit exceeded." } },
      { status: 429 }
    );
  }

  const rawBody = await req.json().catch(() => null);
  const parsed = trackSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: "Invalid tracking payload." } },
      { status: 400 }
    );
  }

  const { announcementId, eventType, sessionKey, deviceCategory, conversionRef } = parsed.data;

  await ensureMongoHydrated();
  let exists = getAnnouncementById(announcementId);
  if (!exists) {
    await ensureMongoHydrated({ forceRefresh: true });
    exists = getAnnouncementById(announcementId);
  }
  if (!exists) {
    return NextResponse.json(
      { ok: true, data: { recorded: false, stale: true } },
      { status: 200, headers: { "Cache-Control": "no-store, no-cache, must-revalidate" } }
    );
  }

  const dayKey = new Date().toISOString().slice(0, 10);
  const ua = req.headers.get("user-agent") || "";
  const visitorHash = buildDailyVisitorHash(ip, ua, dayKey);

  const safeSession = sessionKey.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || visitorHash;
  const safeConvRef = (conversionRef || safeSession).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);

  const dedupeKey =
    eventType === "CONVERSION"
      ? `${announcementId}:CONVERSION:${safeConvRef}`
      : `${announcementId}:${eventType}:${safeSession}:${dayKey}`;

  const result = recordAnnouncementEvent({
    announcementId,
    eventType,
    visitorHash,
    deviceCategory,
    dedupeKey,
  });

  if (result.recorded) {
    void syncAnnouncementEventToMongo(dedupeKey);
  }

  return NextResponse.json(
    { ok: true, data: { recorded: result.recorded } },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, no-cache, must-revalidate" },
    }
  );
}
