import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { architectProjectSolution } from "@/lib/karvion-ai-gateway";
import { ensureMongoHydrated, syncAiUsageToMongo } from "@/lib/mongodb";

const ArchitectSchema = z.object({
  idea: z.string().trim().min(10, "Describe your project goals in at least a few words.").max(1200),
  budgetHint: z.string().trim().max(80).optional(),
  timelineHint: z.string().trim().max(80).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai-arch:${ip}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Architect rate limit reached. Please try again shortly." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = ArchitectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid project brief." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const data = await architectProjectSolution(parsed.data);
  await syncAiUsageToMongo();

  return NextResponse.json({ ok: true, data });
}
