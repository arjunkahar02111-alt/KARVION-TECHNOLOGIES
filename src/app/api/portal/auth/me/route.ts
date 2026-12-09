import { NextResponse } from "next/server";
import { getPortalSession } from "@/lib/auth";

export async function GET() {
  if (process.env.ENABLE_CLIENT_PORTAL !== "true") {
    return NextResponse.json(
      { ok: false, error: { code: "CLIENT_PORTAL_DISABLED" } },
      { status: 403 }
    );
  }
  const session = await getPortalSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }
  return NextResponse.json({ ok: true, data: { user: session } });
}
