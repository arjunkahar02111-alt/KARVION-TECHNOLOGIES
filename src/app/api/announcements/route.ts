import { NextResponse } from "next/server";
import { getAnnouncementVersion } from "@/lib/announcement-events";
import { getActiveAnnouncements } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureMongoHydrated({ forceRefresh: true });
    const now = Date.now();
    const items = getActiveAnnouncements(now);

    return NextResponse.json(
      {
        ok: true,
        data: items,
        serverTime: new Date(now).toISOString(),
        version: getAnnouncementVersion(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
          Pragma: "no-cache",
        },
      }
    );
  } catch (err) {
    console.error("Failed to fetch announcements:", err instanceof Error ? err.message : "unknown error");
    return NextResponse.json(
      { ok: false, data: [], error: { message: "Unable to load announcements." } },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  }
}
