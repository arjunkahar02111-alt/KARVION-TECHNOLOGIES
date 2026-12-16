import { NextResponse } from "next/server";
import { getDb, logAudit } from "@/lib/db";
import { consumePortalToken } from "@/lib/ecosystem-db";
import { getClientIp } from "@/lib/auth";
import { ensureMongoHydrated, syncCrmSnapshotToMongo } from "@/lib/mongodb";

async function handleVerify(rawToken: string, ip: string) {
  await ensureMongoHydrated({ forceRefresh: true });
  const res = consumePortalToken(rawToken, ["VERIFY_EMAIL"]);
  if (!res.ok) {
    return { ok: false as const, reason: res.reason };
  }
  getDb()
    .prepare("UPDATE users SET email_verified = 1, is_active = 1, updated_at = ? WHERE id = ?")
    .run(new Date().toISOString(), res.userId);
  logAudit(res.userId, "PORTAL_EMAIL_VERIFIED", "User", res.userId, { email: res.email }, ip);
  await syncCrmSnapshotToMongo();
  return { ok: true as const, email: res.email };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";
  const result = await handleVerify(token, getClientIp(req));
  if (!result.ok) {
    return NextResponse.redirect(new URL(`/portal/?verify_error=${encodeURIComponent(result.reason)}`, url.origin));
  }
  return NextResponse.redirect(new URL("/portal/?verified=1", url.origin));
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { token?: string } | null;
  const result = await handleVerify(String(body?.token || ""), getClientIp(req));
  if (!result.ok) {
    return NextResponse.json({ ok: false, error: { message: result.reason } }, { status: 400 });
  }
  return NextResponse.json({ ok: true, data: { email: result.email } });
}
