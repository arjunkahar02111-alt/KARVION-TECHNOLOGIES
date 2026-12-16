import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getAnnouncementAnalytics } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  const url = new URL(req.url);
  const daysParam = url.searchParams.get("days");
  let rangeDays: number | null = 30;
  if (daysParam === "all") {
    rangeDays = null;
  } else if (daysParam) {
    const parsed = Number(daysParam);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 365) {
      rangeDays = Math.floor(parsed);
    }
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const summary = getAnnouncementAnalytics(rangeDays);

  return NextResponse.json(
    { ok: true, data: summary },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    }
  );
}
