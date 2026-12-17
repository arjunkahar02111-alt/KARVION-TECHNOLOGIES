import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { assistBlogArticle } from "@/lib/karvion-ai-gateway";
import { ensureMongoHydrated, syncAiUsageToMongo } from "@/lib/mongodb";

const ArticleAiSchema = z.object({
  slug: z.string().trim().min(2).max(160),
  question: z.string().trim().max(500).optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai-art:${ip}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "Article AI limit reached. Please try again shortly." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = ArticleAiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid article request." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const data = await assistBlogArticle(parsed.data);
  if (!data) {
    return NextResponse.json({ ok: false, error: { message: "Article not found." } }, { status: 404 });
  }
  await syncAiUsageToMongo();

  return NextResponse.json({ ok: true, data });
}
