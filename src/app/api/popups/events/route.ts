import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp, hashIp } from "@/lib/auth";
import { getPopupCampaignById, recordPopupEvent } from "@/lib/db";
import { ensureMongoHydrated, syncPopupsToMongo } from "@/lib/mongodb";

const PopupEventSchema = z.object({
  popupId: z.string().trim().min(4).max(80),
  eventType: z.enum(["impression", "cta_primary", "cta_secondary", "close", "conversion"]),
  deviceCategory: z.enum(["Desktop", "Mobile", "Tablet"]).optional(),
  pagePath: z.string().trim().max(200).optional(),
  sessionId: z.string().trim().max(80).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`popup-ev:${ip}`, 120, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { message: "Rate limit exceeded." } }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = PopupEventSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid popup event payload." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const campaign = getPopupCampaignById(parsed.data.popupId);
  if (!campaign) {
    return NextResponse.json({ ok: false, error: { message: "Campaign not found." } }, { status: 404 });
  }

  const visitorHash = hashIp(`${ip}:${parsed.data.sessionId || "anon"}`);
  const dayBucket = new Date().toISOString().slice(0, 13); // hourly dedupe bucket per visitor/session
  const dedupeKey = `${parsed.data.popupId}:${parsed.data.eventType}:${visitorHash}:${dayBucket}`;

  const recorded = recordPopupEvent({
    popupId: parsed.data.popupId,
    eventType: parsed.data.eventType,
    visitorHash,
    deviceCategory: parsed.data.deviceCategory || "Desktop",
    pagePath: parsed.data.pagePath || "/",
    dedupeKey,
  });

  if (recorded) {
    await syncPopupsToMongo(true);
  }

  return NextResponse.json({ ok: true, data: { recorded } });
}
