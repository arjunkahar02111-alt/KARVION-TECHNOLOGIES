import { NextResponse } from "next/server";
import { PORTAL_COOKIE, revokePortalSession } from "@/lib/auth";

export async function POST() {
  await revokePortalSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(PORTAL_COOKIE);
  return res;
}
