import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getAiUsageSummary, logAudit } from "@/lib/db";
import { runAdminOperationsAi } from "@/lib/karvion-ai-gateway";
import { ensureMongoHydrated, syncAiUsageToMongo } from "@/lib/mongodb";
import { getGeminiStatus } from "@/lib/popup-ai";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated();
  return NextResponse.json({
    ok: true,
    data: {
      gemini: getGeminiStatus(),
      usage: getAiUsageSummary(),
    },
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const action = body?.action;
  if (action !== "draftEnquiryReply" && action !== "draftBlogMeta") {
    return NextResponse.json({ ok: false, error: { message: "Invalid admin AI action." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const data = await runAdminOperationsAi({
    action,
    subject: typeof body?.subject === "string" ? body.subject : undefined,
    senderName: typeof body?.senderName === "string" ? body.senderName : undefined,
    details: typeof body?.details === "string" ? body.details : undefined,
    category: typeof body?.category === "string" ? body.category : undefined,
  });
  await syncAiUsageToMongo();
  logAudit(session.userId, "ADMIN_AI_ASSIST", "AI", action, { provider: data.providerUsed }, getClientIp(req));

  return NextResponse.json({ ok: true, data });
}
