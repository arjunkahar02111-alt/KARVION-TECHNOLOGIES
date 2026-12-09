import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, authenticated: false, data: { user: null } }, { status: 200 });
  }
  return NextResponse.json({ ok: true, authenticated: true, data: { user: session } });
}
