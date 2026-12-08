import { NextResponse } from "next/server";
import { recordAnalyticsEvent } from "@/lib/db";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body.eventType !== "string" || typeof body.path !== "string") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  recordAnalyticsEvent(
    body.eventType.slice(0, 40),
    body.path.slice(0, 200),
    typeof body.referrer === "string" ? body.referrer.slice(0, 200) : undefined,
    typeof body.deviceCategory === "string" ? body.deviceCategory.slice(0, 20) : undefined
  );
  return NextResponse.json({ ok: true });
}
