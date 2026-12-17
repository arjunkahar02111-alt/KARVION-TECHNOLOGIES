import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { answerVisitorQuestion } from "@/lib/karvion-ai-gateway";
import { ensureMongoHydrated, syncAiUsageToMongo } from "@/lib/mongodb";

const ChatSchema = z.object({
  question: z.string().trim().min(2, "Enter a question.").max(700),
  pagePath: z.string().trim().max(160).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(600),
      })
    )
    .max(8)
    .optional(),
});

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!checkRateLimit(`ai-chat:${ip}`, 35, 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "AI rate limit reached. Please wait before asking more questions." } },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = ChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { message: parsed.error.issues[0]?.message || "Invalid question." } },
      { status: 400 }
    );
  }

  await ensureMongoHydrated();
  const data = await answerVisitorQuestion({
    question: parsed.data.question,
    pagePath: parsed.data.pagePath || "/",
    history: parsed.data.history,
  });
  await syncAiUsageToMongo();

  return NextResponse.json({ ok: true, data });
}
