import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAdminSession, getClientIp, revokeCurrentSession } from "@/lib/auth";
import { logAudit } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (session) {
    logAudit(session.userId, "LOGOUT", "Session", session.sessionId, undefined, getClientIp(req));
  }
  await revokeCurrentSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
