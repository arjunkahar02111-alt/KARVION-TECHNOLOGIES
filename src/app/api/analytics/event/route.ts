import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { recordAnalyticsEvent } from "@/lib/db";

const ALLOWED_EVENTS = new Set([
  "PAGE_VIEW",
  "ENQUIRY_STARTED",
  "ENQUIRY_STEP_2",
  "ENQUIRY_ABANDONED",
  "ENQUIRY_SUBMIT",
  "TOOL_RUN",
  "SEARCH",
  "ASSISTANT_QUERY",
  "PORTAL_VIEW",
]);

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`analytics:${ip}`, 120, 5 * 60 * 1000)) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body.eventType !== "string" || typeof body.path !== "string") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const eventType = body.eventType.trim().toUpperCase().slice(0, 40);
  const path = body.path.trim().slice(0, 200);
  if (!ALLOWED_EVENTS.has(eventType) || !path.startsWith("/")) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  recordAnalyticsEvent(
    eventType,
    path,
    typeof body.referrer === "string" ? body.referrer.slice(0, 200) : undefined,
    typeof body.deviceCategory === "string" ? body.deviceCategory.slice(0, 20) : undefined
  );
  return NextResponse.json({ ok: true });
}
