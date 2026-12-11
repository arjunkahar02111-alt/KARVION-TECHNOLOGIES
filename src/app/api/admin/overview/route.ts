import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getCrmAnalytics } from "@/lib/crm-db";
import { getAdminOverview } from "@/lib/db";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    data: {
      ...getAdminOverview(),
      crmAnalytics: getCrmAnalytics(),
    },
  });
}
