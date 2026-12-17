import { NextResponse } from "next/server";
import { checkRateLimit, getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import { getPopupAnalyticsSummary, logAudit } from "@/lib/db";
import { ensureMongoHydrated, deleteSiteSecretFromMongo, syncSiteSecretsToMongo } from "@/lib/mongodb";
import {
  analyzeCampaignPerformance,
  clearAdminGeminiKey,
  generateAiCopySuggestions,
  generateAiDesignBlueprint,
  getGeminiStatus,
  rewritePopupCopyTone,
  saveAdminGeminiKey,
  suggestAudienceAndLayout,
} from "@/lib/popup-ai";
import { createDefaultPopupCampaign } from "@/lib/popups";
import type { PopupCampaign } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated();
  return NextResponse.json({
    ok: true,
    data: getGeminiStatus(),
  });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const ip = getClientIp(req);
  if (!checkRateLimit(`popup-ai:${ip}`, 60, 60 * 60 * 1000)) {
    return NextResponse.json({ ok: false, error: { message: "AI Assistant rate limit reached." } }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.action !== "string") {
    return NextResponse.json({ ok: false, error: { message: "Invalid AI request." } }, { status: 400 });
  }

  await ensureMongoHydrated();

  if (body.action === "saveKey") {
    const rawKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    if (!rawKey || rawKey.length < 20 || rawKey.length > 200) {
      return NextResponse.json({ ok: false, error: { message: "Enter a valid Gemini API key." } }, { status: 400 });
    }
    saveAdminGeminiKey(rawKey);
    await syncSiteSecretsToMongo();
    logAudit(session.userId, "GEMINI_KEY_SAVED", "PopupAI", "gemini_api_key", undefined, ip);
    return NextResponse.json({ ok: true, data: getGeminiStatus() });
  }

  if (body.action === "clearKey") {
    clearAdminGeminiKey();
    await deleteSiteSecretFromMongo("gemini_api_key");
    logAudit(session.userId, "GEMINI_KEY_CLEARED", "PopupAI", "gemini_api_key", undefined, ip);
    return NextResponse.json({ ok: true, data: getGeminiStatus() });
  }

  const draft = (body.draft && typeof body.draft === "object"
    ? { ...createDefaultPopupCampaign(), ...(body.draft as Partial<PopupCampaign>) }
    : createDefaultPopupCampaign()) as PopupCampaign;

  const tone =
    body.tone === "friendly" || body.tone === "corporate" || body.tone === "professional"
      ? body.tone
      : "professional";

  switch (body.action) {
    case "generateDesign": {
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      if (!prompt) {
        return NextResponse.json({ ok: false, error: { message: "Describe the popup you want to create." } }, { status: 400 });
      }
      const res = await generateAiDesignBlueprint(prompt, draft);
      logAudit(session.userId, "POPUP_AI_DESIGN", "PopupAI", res.providerUsed, { promptLength: prompt.length }, ip);
      return NextResponse.json({ ok: true, data: res });
    }
    case "suggestCopy": {
      const topic = typeof body.topic === "string" ? body.topic.trim() : draft.heading;
      const res = await generateAiCopySuggestions(topic, tone, draft);
      return NextResponse.json({ ok: true, data: res });
    }
    case "rewriteTone": {
      const res = await rewritePopupCopyTone(draft, tone);
      return NextResponse.json({ ok: true, data: res });
    }
    case "suggestAudience": {
      const pageContext = typeof body.pageContext === "string" ? body.pageContext.trim() : "/";
      const res = await suggestAudienceAndLayout(pageContext, draft);
      return NextResponse.json({ ok: true, data: res });
    }
    case "analyzePerformance": {
      const campaignId = typeof body.campaignId === "string" ? body.campaignId.trim() : undefined;
      const analytics = getPopupAnalyticsSummary(30);
      const res = await analyzeCampaignPerformance(analytics, campaignId);
      return NextResponse.json({ ok: true, data: res });
    }
    default:
      return NextResponse.json({ ok: false, error: { message: "Unknown AI action." } }, { status: 400 });
  }
}
