import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  deleteAiConversation,
  getAiConciergeConfig,
  getAiControlCenterOverview,
  getAiConversationMessages,
  getDb,
  listAiConversations,
  listUnansweredAiQuestions,
  logAudit,
  saveAiConciergeConfig,
} from "@/lib/db";
import {
  deleteAiConversationFromMongo,
  ensureMongoHydrated,
  syncAiConciergeToMongo,
} from "@/lib/mongodb";
import { getGeminiStatus } from "@/lib/popup-ai";
import { sanitizeRichInlineText } from "@/lib/popups";
import type { AiConciergeConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  const { searchParams } = new URL(req.url);
  const convId = (searchParams.get("conversationId") || "").trim();
  const exportFormat = (searchParams.get("export") || "").trim();

  if (convId) {
    return NextResponse.json({
      ok: true,
      data: {
        messages: getAiConversationMessages(convId),
      },
    });
  }

  const aiLeads = getDb()
    .prepare(
      `SELECT id, reference_code, kind, full_name, email, required_service, project_title, status, source_path, received_at
       FROM enquiries
       WHERE kind LIKE '%AI Concierge%' OR kind LIKE '%Human Handoff%' OR additional_requirements_json LIKE '%karvion_ai_concierge%'
       ORDER BY received_at DESC LIMIT 100`
    )
    .all() as Array<Record<string, unknown>>;

  if (exportFormat === "csv") {
    const headers = ["reference_code", "kind", "full_name", "email", "required_service", "project_title", "status", "source_path", "received_at"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      headers.join(","),
      ...aiLeads.map((row) => headers.map((h) => esc(row[h])).join(",")),
    ].join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="karvion-ai-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({
    ok: true,
    data: {
      config: getAiConciergeConfig(),
      gemini: getGeminiStatus(),
      overview: getAiControlCenterOverview(),
      conversations: listAiConversations(60),
      unanswered: listUnansweredAiQuestions(40),
      leads: aiLeads,
    },
  });
}

export async function PUT(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Partial<AiConciergeConfig> | null;
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, error: { message: "Invalid configuration object." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const patch: Partial<AiConciergeConfig> = {};

  if (typeof body.enabled === "boolean") patch.enabled = body.enabled;
  if (typeof body.maintenanceMode === "boolean") patch.maintenanceMode = body.maintenanceMode;
  if (typeof body.maintenanceMessage === "string")
    patch.maintenanceMessage = sanitizeRichInlineText(body.maintenanceMessage).slice(0, 400);
  if (typeof body.assistantName === "string" && body.assistantName.trim())
    patch.assistantName = sanitizeRichInlineText(body.assistantName).trim().slice(0, 60);
  if (typeof body.welcomeMessage === "string")
    patch.welcomeMessage = sanitizeRichInlineText(body.welcomeMessage).slice(0, 1000);
  if (typeof body.introText === "string")
    patch.introText = sanitizeRichInlineText(body.introText).slice(0, 160);
  if (Array.isArray(body.suggestedPrompts)) {
    patch.suggestedPrompts = body.suggestedPrompts
      .map((s) => sanitizeRichInlineText(String(s)).trim().slice(0, 70))
      .filter(Boolean)
      .slice(0, 8);
  }
  if (body.personality === "executive" || body.personality === "friendly" || body.personality === "technical") {
    patch.personality = body.personality;
  }
  if (typeof body.language === "string" && body.language.trim())
    patch.language = sanitizeRichInlineText(body.language).trim().slice(0, 20);
  if (body.provider === "gemini" || body.provider === "fallback") patch.provider = body.provider;
  if (body.model === "gemini-2.5-flash" || body.model === "gemini-2.5-pro" || body.model === "gemini-2.0-flash") {
    patch.model = body.model;
  }
  if (typeof body.fallbackModel === "string")
    patch.fallbackModel = sanitizeRichInlineText(body.fallbackModel).trim().slice(0, 50);
  if (typeof body.temperature === "number" && Number.isFinite(body.temperature)) {
    patch.temperature = Math.min(1, Math.max(0, Number(body.temperature.toFixed(2))));
  }
  if (typeof body.maxOutputTokens === "number" && Number.isFinite(body.maxOutputTokens)) {
    patch.maxOutputTokens = Math.min(2048, Math.max(200, Math.round(body.maxOutputTokens)));
  }
  if (typeof body.timeoutMs === "number" && Number.isFinite(body.timeoutMs)) {
    patch.timeoutMs = Math.min(25000, Math.max(4000, Math.round(body.timeoutMs)));
  }
  if (typeof body.rateLimitPerHour === "number" && Number.isFinite(body.rateLimitPerHour)) {
    patch.rateLimitPerHour = Math.min(200, Math.max(5, Math.round(body.rateLimitPerHour)));
  }
  if (typeof body.dailyRequestLimit === "number" && Number.isFinite(body.dailyRequestLimit)) {
    patch.dailyRequestLimit = Math.min(50000, Math.max(10, Math.round(body.dailyRequestLimit)));
  }
  if (body.launcherPosition === "bottom-right" || body.launcherPosition === "bottom-left") {
    patch.launcherPosition = body.launcherPosition;
  }
  if (body.launcherSize === "compact" || body.launcherSize === "standard" || body.launcherSize === "large") {
    patch.launcherSize = body.launcherSize;
  }
  if (typeof body.windowWidthPx === "number" && Number.isFinite(body.windowWidthPx)) {
    patch.windowWidthPx = Math.min(560, Math.max(340, Math.round(body.windowWidthPx)));
  }
  if (typeof body.windowHeightPx === "number" && Number.isFinite(body.windowHeightPx)) {
    patch.windowHeightPx = Math.min(760, Math.max(420, Math.round(body.windowHeightPx)));
  }
  if (typeof body.showUnreadDot === "boolean") patch.showUnreadDot = body.showUnreadDot;
  if (typeof body.storeConversations === "boolean") patch.storeConversations = body.storeConversations;
  if (typeof body.retentionDays === "number" && Number.isFinite(body.retentionDays)) {
    patch.retentionDays = Math.min(90, Math.max(1, Math.round(body.retentionDays)));
  }

  const saved = saveAiConciergeConfig(patch);
  await syncAiConciergeToMongo();
  logAudit(session.userId, "AI_CONCIERGE_CONFIG_UPDATE", "AiConcierge", "default", { model: saved.model, enabled: saved.enabled }, getClientIp(req));
  return NextResponse.json({ ok: true, data: saved });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const convId = (searchParams.get("conversationId") || "").trim();
  if (!convId) {
    return NextResponse.json({ ok: false, error: { message: "conversationId required." } }, { status: 400 });
  }

  await ensureMongoHydrated();
  const ok = deleteAiConversation(convId);
  if (!ok) {
    return NextResponse.json({ ok: false, error: { message: "Conversation not found." } }, { status: 404 });
  }
  await deleteAiConversationFromMongo(convId);
  logAudit(session.userId, "AI_CONVERSATION_DELETE", "AiConcierge", convId, undefined, getClientIp(req));
  return NextResponse.json({ ok: true });
}
