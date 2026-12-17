import { NextResponse } from "next/server";
import { getAiConciergeConfig } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";
import { getGeminiStatus } from "@/lib/popup-ai";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureMongoHydrated();
    const cfg = getAiConciergeConfig();
    const gemini = getGeminiStatus();
    return NextResponse.json(
      {
        ok: true,
        data: {
          enabled: cfg.enabled,
          maintenanceMode: cfg.maintenanceMode,
          maintenanceMessage: cfg.maintenanceMessage,
          assistantName: cfg.assistantName,
          welcomeMessage: cfg.welcomeMessage,
          introText: cfg.introText,
          suggestedPrompts: cfg.suggestedPrompts,
          launcherPosition: cfg.launcherPosition,
          launcherSize: cfg.launcherSize,
          windowWidthPx: cfg.windowWidthPx,
          windowHeightPx: cfg.windowHeightPx,
          showUnreadDot: cfg.showUnreadDot,
          storeConversations: cfg.storeConversations,
          retentionDays: cfg.retentionDays,
          modelLabel: gemini.configured && cfg.provider === "gemini" ? cfg.model : "karvion-rag-verified",
        },
      },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" } }
    );
  } catch {
    return NextResponse.json({ ok: false, data: null }, { status: 200 });
  }
}
