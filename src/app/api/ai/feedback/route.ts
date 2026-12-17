import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { setAiMessageFeedback } from "@/lib/db";
import { ensureMongoHydrated, syncAiConciergeToMongo } from "@/lib/mongodb";

const FeedbackSchema = z.object({
  messageId: z.string().trim().min(6).max(80),
  feedback: z.union([z.literal(1), z.literal(-1)]),
});

export async function POST(req: Request) {
  const store = await cookies();
  const sessionKey = store.get("karvion_ai_sid")?.value || "";
  if (!sessionKey) {
    return NextResponse.json({ ok: false, error: { message: "No active AI session." } }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = FeedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { message: "Invalid feedback payload." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const ok = setAiMessageFeedback(parsed.data.messageId, sessionKey, parsed.data.feedback);
  if (ok) await syncAiConciergeToMongo();
  return NextResponse.json({ ok: true, data: { recorded: ok } });
}
