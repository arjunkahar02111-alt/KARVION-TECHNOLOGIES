import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { analyzeToolReport } from "@/lib/karvion-ai-gateway";
import { ensureMongoHydrated, syncAiUsageToMongo } from "@/lib/mongodb";

const AnalyzeSchema = z.object({
  kind: z.enum(["security_headers", "dns", "seo_html"]),
  target: z.string().trim().min(1).max(160),
  reportJson: z.string().trim().min(2).max(4000),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai-tool:${ip}`, 25, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Advisor rate limit reached. Please try again shortly." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = AnalyzeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: "Invalid scan report payload." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const data = await analyzeToolReport(parsed.data);
  await syncAiUsageToMongo();

  return NextResponse.json({ ok: true, data });
}
