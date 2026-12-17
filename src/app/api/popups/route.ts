import { NextResponse } from "next/server";
import { getActivePopupCampaigns } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureMongoHydrated({ forceRefresh: true });
    const now = Date.now();
    const campaigns = getActivePopupCampaigns(now);
    return NextResponse.json(
      {
        ok: true,
        data: campaigns,
        serverTime: new Date(now).toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (err) {
    console.error("Failed to fetch public popups:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { ok: false, data: [] },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}
