import { NextResponse } from "next/server";
import {
  getClientIp,
  getPortalSession,
  PORTAL_COOKIE,
  revokeAllUserSessions,
  verifySameOrigin,
} from "@/lib/auth";
import { logAudit } from "@/lib/db";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden" } }, { status: 403 });
  }
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { message: "Unauthorized" } }, { status: 401 });
  }

  revokeAllUserSessions(session.userId);
  logAudit(session.userId, "PORTAL_LOGOUT_ALL_DEVICES", "Session", session.sessionId, undefined, getClientIp(req));

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(PORTAL_COOKIE);
  return res;
}
