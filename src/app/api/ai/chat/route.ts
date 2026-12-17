import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/auth";
import { runAiConciergeTurn } from "@/lib/ai-concierge";
import { deleteAiConversation, getAiConciergeConfig, getAiConversationMessages } from "@/lib/db";
import { deleteAiConversationFromMongo, ensureMongoHydrated, syncAiConciergeToMongo, syncAiUsageToMongo } from "@/lib/mongodb";

const AI_SESSION_COOKIE = "karvion_ai_sid";

const ChatSchema = z.object({
  question: z.string().trim().min(1, "Enter a question.").max(800),
  pagePath: z.string().trim().max(180).optional(),
  conversationId: z.string().trim().max(80).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().max(1000),
      })
    )
    .max(10)
    .optional(),
});

async function getOrCreateVisitorSessionKey(): Promise<{ key: string; isNew: boolean }> {
  const store = await cookies();
  const existing = store.get(AI_SESSION_COOKIE)?.value;
  if (existing && /^[a-zA-Z0-9_-]{12,64}$/.test(existing)) {
    return { key: existing, isNew: false };
  }
  return { key: crypto.randomBytes(16).toString("base64url"), isNew: true };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const conversationId = (searchParams.get("conversationId") || "").trim();
  const store = await cookies();
  const sessionKey = store.get(AI_SESSION_COOKIE)?.value || "";

  if (!conversationId || !sessionKey) {
    return NextResponse.json({ ok: true, data: { messages: [] } });
  }

  await ensureMongoHydrated();
  const messages = getAiConversationMessages(conversationId, sessionKey);
  return NextResponse.json({ ok: true, data: { messages } });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > 16384) {
    return NextResponse.json(
      { ok: false, error: { message: "Request payload exceeds maximum allowed size." } },
      { status: 413 }
    );
  }
  await ensureMongoHydrated();
  const cfg = getAiConciergeConfig();

  if (!checkRateLimit(`ai-chat:${ip}`, Math.max(5, cfg.rateLimitPerHour), 60 * 60 * 1000)) {
    return NextResponse.json(
      { ok: false, error: { message: "AI request rate limit reached. Please wait before sending more messages." } },
      { status: 429, headers: { "Cache-Control": "no-store" } }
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

  const { key: sessionKey, isNew } = await getOrCreateVisitorSessionKey();
  const data = await runAiConciergeTurn({
    question: parsed.data.question,
    pagePath: parsed.data.pagePath || "/",
    conversationId: parsed.data.conversationId || undefined,
    sessionKey,
    history: parsed.data.history,
  });

  await Promise.all([syncAiUsageToMongo(), syncAiConciergeToMongo()]);

  const res = NextResponse.json({ ok: true, data });
  if (isNew) {
    res.cookies.set(AI_SESSION_COOKIE, sessionKey, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: Math.max(1, cfg.retentionDays) * 24 * 60 * 60,
    });
  }
  return res;
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const conversationId = (searchParams.get("conversationId") || "").trim();
  const store = await cookies();
  const sessionKey = store.get(AI_SESSION_COOKIE)?.value || "";

  if (!conversationId || !sessionKey) {
    return NextResponse.json({ ok: true, data: { deleted: false } });
  }

  await ensureMongoHydrated();
  const deleted = deleteAiConversation(conversationId, sessionKey);
  if (deleted) {
    await deleteAiConversationFromMongo(conversationId);
  }
  return NextResponse.json({ ok: true, data: { deleted } });
}
