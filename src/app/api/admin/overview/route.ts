import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getCrmAnalytics } from "@/lib/crm-db";
import { getAdminOverview } from "@/lib/db";
import { getLeadConversionFunnelAnalytics } from "@/lib/ecosystem-db";
import { ensureMongoHydrated } from "@/lib/mongodb";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED" } }, { status: 401 });
  }
  await ensureMongoHydrated({ forceRefresh: true });
  return NextResponse.json({
    ok: true,
    data: {
      ...getAdminOverview(),
      crmAnalytics: getCrmAnalytics(),
      leadFunnel: getLeadConversionFunnelAnalytics(),
    },
  });
}
