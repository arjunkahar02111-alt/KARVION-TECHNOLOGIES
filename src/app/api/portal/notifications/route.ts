import { NextResponse } from "next/server";
import { z } from "zod";
import { getPortalSession, verifySameOrigin } from "@/lib/auth";
import { markPortalNotificationsRead } from "@/lib/ecosystem-db";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

const NotifPatchSchema = z.object({
  id: z.string().min(4).max(80).optional(),
  markAll: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getPortalSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = NotifPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid notification payload." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  markPortalNotificationsRead(session.email, parsed.data.markAll ? undefined : parsed.data.id);
  await syncCrmSnapshotToMongo();
  return NextResponse.json({ ok: true });
}
