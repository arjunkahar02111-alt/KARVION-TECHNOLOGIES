import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/auth";

export async function GET() {
  if (process.env.ENABLE_CLIENT_PORTAL !== "true") {
    return NextResponse.json(
      { ok: false, authenticated: false, error: { code: "CLIENT_PORTAL_DISABLED" } },
      { status: 200 }
    );
  }
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ ok: false, authenticated: false, data: { user: null } }, { status: 200 });
  }
  return NextResponse.json({ ok: true, authenticated: true, data: { user: session } });
}
