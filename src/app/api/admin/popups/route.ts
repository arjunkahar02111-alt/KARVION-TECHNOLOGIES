import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAdminSession, getClientIp, verifySameOrigin } from "@/lib/auth";
import {
  deletePopupCampaign,
  getAllPopupCampaigns,
  getPopupAnalyticsSummary,
  getPopupCampaignById,
  logAudit,
  savePopupCampaign,
} from "@/lib/db";
import { deletePopupFromMongo, ensureMongoHydrated, syncPopupsToMongo } from "@/lib/mongodb";
import {
  clampNumber,
  createDefaultPopupCampaign,
  KARVION_COLOR_PRESETS,
  sanitizeHexColor,
  sanitizeMediaUrl,
  sanitizePopupCtaUrl,
  sanitizeRichInlineText,
  validatePopupStatus,
} from "@/lib/popups";
import type { PopupCampaign, PopupDeviceTarget, PopupLayoutTemplate } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_LAYOUTS = new Set<PopupLayoutTemplate>([
  "welcome",
  "image_promo",
  "full_width",
  "product_launch",
  "special_offer",
  "custom_media",
  "newsletter",
  "maintenance",
  "limited_campaign",
  "minimal_toast",
  "two_column",
]);

const ALLOWED_ANIMATIONS = new Set([
  "smooth_fade",
  "scale_in",
  "slide_up",
  "slide_side",
  "soft_blur",
  "3d_entrance",
  "minimal_zoom",
  "none",
]);

function normalizePopupInput(raw: Record<string, unknown>, existing?: PopupCampaign | null): { ok: true; data: PopupCampaign } | { ok: false; error: string } {
  const base = existing ? { ...existing } : createDefaultPopupCampaign();
  const name = sanitizeRichInlineText(typeof raw.name === "string" ? raw.name.trim() : base.name).slice(0, 120);
  if (!name) return { ok: false, error: "Campaign name is required." };

  const heading = sanitizeRichInlineText(typeof raw.heading === "string" ? raw.heading.trim() : base.heading).slice(0, 160);
  if (!heading) return { ok: false, error: "Main heading is required." };

  const primaryCta = sanitizePopupCtaUrl(raw.primaryCtaUrl ?? base.primaryCtaUrl);
  if (!primaryCta.ok) return { ok: false, error: `Primary CTA URL: ${primaryCta.error}` };

  const secondaryCta = sanitizePopupCtaUrl(raw.secondaryCtaUrl ?? base.secondaryCtaUrl);
  if (!secondaryCta.ok) return { ok: false, error: `Secondary CTA URL: ${secondaryCta.error}` };

  const layoutCandidate = typeof raw.layout === "string" ? (raw.layout as PopupLayoutTemplate) : base.layout;
  const layout = ALLOWED_LAYOUTS.has(layoutCandidate) ? layoutCandidate : base.layout;

  const animCandidate = typeof raw.animation === "string" ? raw.animation : base.animation;
  const animation = ALLOWED_ANIMATIONS.has(animCandidate) ? (animCandidate as PopupCampaign["animation"]) : base.animation;

  const styleIn = (raw.style && typeof raw.style === "object" ? raw.style : {}) as Record<string, unknown>;
  const mediaIn = (raw.media && typeof raw.media === "object" ? raw.media : {}) as Record<string, unknown>;
  const targetIn = (raw.targeting && typeof raw.targeting === "object" ? raw.targeting : {}) as Record<string, unknown>;

  const rawDevices = Array.isArray(targetIn.devices) ? targetIn.devices : base.targeting.devices;
  const devices = rawDevices.filter(
    (d): d is PopupDeviceTarget => d === "desktop" || d === "mobile" || d === "tablet"
  );

  const pagePatterns = Array.isArray(targetIn.pagePatterns)
    ? targetIn.pagePatterns.map((p) => String(p).trim()).filter(Boolean).slice(0, 30)
    : typeof targetIn.pagePatterns === "string"
      ? targetIn.pagePatterns.split(/[\n,]+/).map((p) => p.trim()).filter(Boolean).slice(0, 30)
      : base.targeting.pagePatterns;

  const excludePatterns = Array.isArray(targetIn.excludePatterns)
    ? targetIn.excludePatterns.map((p) => String(p).trim()).filter(Boolean).slice(0, 30)
    : typeof targetIn.excludePatterns === "string"
      ? targetIn.excludePatterns.split(/[\n,]+/).map((p) => p.trim()).filter(Boolean).slice(0, 30)
      : base.targeting.excludePatterns;

  const parseIso = (v: unknown): string | null => {
    if (typeof v !== "string" || !v.trim()) return null;
    const ms = Date.parse(v);
    return Number.isNaN(ms) ? null : new Date(ms).toISOString();
  };

  const campaign: PopupCampaign = {
    id: existing?.id || (typeof raw.id === "string" && raw.id.trim()) || crypto.randomUUID(),
    name,
    status: validatePopupStatus(raw.status ?? base.status),
    layout,
    priority: clampNumber(raw.priority ?? base.priority, 1, 100, base.priority),
    startAt: raw.startAt === undefined ? base.startAt : parseIso(raw.startAt),
    expiresAt: raw.expiresAt === undefined ? base.expiresAt : parseIso(raw.expiresAt),
    badgeText: sanitizeRichInlineText(typeof raw.badgeText === "string" ? raw.badgeText.trim() : base.badgeText).slice(0, 60),
    heading,
    subtitle: sanitizeRichInlineText(typeof raw.subtitle === "string" ? raw.subtitle.trim() : base.subtitle).slice(0, 220),
    description: sanitizeRichInlineText(typeof raw.description === "string" ? raw.description.trim() : base.description).slice(0, 1400),
    additionalText: sanitizeRichInlineText(typeof raw.additionalText === "string" ? raw.additionalText.trim() : base.additionalText).slice(0, 800),
    footerText: sanitizeRichInlineText(typeof raw.footerText === "string" ? raw.footerText.trim() : base.footerText).slice(0, 200),
    primaryCtaLabel: sanitizeRichInlineText(typeof raw.primaryCtaLabel === "string" ? raw.primaryCtaLabel.trim() : base.primaryCtaLabel).slice(0, 60),
    primaryCtaUrl: primaryCta.normalized,
    secondaryCtaLabel: sanitizeRichInlineText(typeof raw.secondaryCtaLabel === "string" ? raw.secondaryCtaLabel.trim() : base.secondaryCtaLabel).slice(0, 60),
    secondaryCtaUrl: secondaryCta.normalized,
    trackingId: sanitizeRichInlineText(typeof raw.trackingId === "string" ? raw.trackingId.trim() : base.trackingId).slice(0, 80),
    enableNewsletterCapture:
      typeof raw.enableNewsletterCapture === "boolean" ? raw.enableNewsletterCapture : base.enableNewsletterCapture,
    animation,
    animationDurationMs: clampNumber(raw.animationDurationMs ?? base.animationDurationMs, 150, 1200, base.animationDurationMs),
    animationIntensity:
      raw.animationIntensity === "subtle" || raw.animationIntensity === "bold" || raw.animationIntensity === "balanced"
        ? raw.animationIntensity
        : base.animationIntensity,
    style: {
      bgColor: sanitizeHexColor(styleIn.bgColor, base.style.bgColor || KARVION_COLOR_PRESETS.midnightBlack),
      surfaceColor: sanitizeHexColor(styleIn.surfaceColor, base.style.surfaceColor || KARVION_COLOR_PRESETS.deepNavy),
      textColor: sanitizeHexColor(styleIn.textColor, base.style.textColor || KARVION_COLOR_PRESETS.pureWhite),
      accentColor: sanitizeHexColor(styleIn.accentColor, base.style.accentColor || KARVION_COLOR_PRESETS.cyan),
      buttonColor: sanitizeHexColor(styleIn.buttonColor, base.style.buttonColor || KARVION_COLOR_PRESETS.electricBlue),
      buttonTextColor: sanitizeHexColor(styleIn.buttonTextColor, base.style.buttonTextColor || KARVION_COLOR_PRESETS.pureWhite),
      headingSize:
        styleIn.headingSize === "md" || styleIn.headingSize === "lg" || styleIn.headingSize === "xl"
          ? styleIn.headingSize
          : base.style.headingSize,
      headingWeight:
        styleIn.headingWeight === "600" || styleIn.headingWeight === "700" || styleIn.headingWeight === "800"
          ? styleIn.headingWeight
          : base.style.headingWeight,
      textAlign: styleIn.textAlign === "center" || styleIn.textAlign === "left" ? styleIn.textAlign : base.style.textAlign,
      textPosition:
        styleIn.textPosition === "top" ||
        styleIn.textPosition === "bottom" ||
        styleIn.textPosition === "left" ||
        styleIn.textPosition === "right" ||
        styleIn.textPosition === "overlay"
          ? styleIn.textPosition
          : base.style.textPosition,
      borderRadiusPx: clampNumber(styleIn.borderRadiusPx ?? base.style.borderRadiusPx, 8, 36, base.style.borderRadiusPx),
      paddingPx: clampNumber(styleIn.paddingPx ?? base.style.paddingPx, 16, 48, base.style.paddingPx),
      sectionGapPx: clampNumber(styleIn.sectionGapPx ?? base.style.sectionGapPx, 8, 28, base.style.sectionGapPx),
    },
    media: {
      desktopImageUrl:
        mediaIn.desktopImageUrl !== undefined ? sanitizeMediaUrl(mediaIn.desktopImageUrl) : base.media.desktopImageUrl,
      mobileImageUrl:
        mediaIn.mobileImageUrl !== undefined ? sanitizeMediaUrl(mediaIn.mobileImageUrl) : base.media.mobileImageUrl,
      imageAlt: sanitizeRichInlineText(
        typeof mediaIn.imageAlt === "string" ? mediaIn.imageAlt.trim() : base.media.imageAlt
      ).slice(0, 200),
      aspectRatio:
        mediaIn.aspectRatio === "16:9" ||
        mediaIn.aspectRatio === "4:3" ||
        mediaIn.aspectRatio === "1:1" ||
        mediaIn.aspectRatio === "3:2" ||
        mediaIn.aspectRatio === "auto"
          ? mediaIn.aspectRatio
          : base.media.aspectRatio,
      imagePosition:
        mediaIn.imagePosition === "top" ||
        mediaIn.imagePosition === "left" ||
        mediaIn.imagePosition === "right" ||
        mediaIn.imagePosition === "background" ||
        mediaIn.imagePosition === "center"
          ? mediaIn.imagePosition
          : base.media.imagePosition,
      imageFit: mediaIn.imageFit === "contain" || mediaIn.imageFit === "cover" ? mediaIn.imageFit : base.media.imageFit,
      overlayOpacity: clampNumber(mediaIn.overlayOpacity ?? base.media.overlayOpacity, 0, 85, base.media.overlayOpacity),
    },
    targeting: {
      visitorType:
        targetIn.visitorType === "first_time" || targetIn.visitorType === "returning" || targetIn.visitorType === "all"
          ? targetIn.visitorType
          : base.targeting.visitorType,
      devices: devices.length > 0 ? devices : ["desktop", "mobile", "tablet"],
      pagePatterns: pagePatterns.length > 0 ? pagePatterns : ["*"],
      excludePatterns,
      sectionSelector: sanitizeRichInlineText(
        typeof targetIn.sectionSelector === "string" ? targetIn.sectionSelector.trim() : base.targeting.sectionSelector
      ).slice(0, 80),
      triggerType:
        targetIn.triggerType === "delay" ||
        targetIn.triggerType === "scroll" ||
        targetIn.triggerType === "interaction" ||
        targetIn.triggerType === "immediate"
          ? targetIn.triggerType
          : base.targeting.triggerType,
      delaySeconds: clampNumber(targetIn.delaySeconds ?? base.targeting.delaySeconds, 0, 120, base.targeting.delaySeconds),
      scrollPercent: clampNumber(targetIn.scrollPercent ?? base.targeting.scrollPercent, 5, 95, base.targeting.scrollPercent),
      frequencyMode:
        targetIn.frequencyMode === "once_session" ||
        targetIn.frequencyMode === "once_days" ||
        targetIn.frequencyMode === "always"
          ? targetIn.frequencyMode
          : base.targeting.frequencyMode,
      frequencyDays: clampNumber(targetIn.frequencyDays ?? base.targeting.frequencyDays, 1, 90, base.targeting.frequencyDays),
    },
    createdAt: existing?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return { ok: true, data: campaign };
}

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  await ensureMongoHydrated({ forceRefresh: true });
  const { searchParams } = new URL(req.url);
  const daysRaw = Number(searchParams.get("days") || "30");
  const rangeDays = Number.isFinite(daysRaw) && daysRaw > 0 ? Math.min(365, daysRaw) : 30;

  return NextResponse.json({
    ok: true,
    data: {
      campaigns: getAllPopupCampaigns(),
      analytics: getPopupAnalyticsSummary(rangeDays),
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
  if (!body) {
    return NextResponse.json({ ok: false, error: { message: "Invalid JSON payload." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const ip = getClientIp(req);

  if (body.action === "duplicate" && typeof body.id === "string") {
    const src = getPopupCampaignById(body.id.trim());
    if (!src) {
      return NextResponse.json({ ok: false, error: { message: "Campaign not found." } }, { status: 404 });
    }
    const copy = savePopupCampaign({
      ...src,
      id: crypto.randomUUID(),
      name: `${src.name} (Copy)`.slice(0, 120),
      status: "Draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await syncPopupsToMongo(false);
    logAudit(session.userId, "POPUP_DUPLICATE", "PopupCampaign", copy.id, { from: src.id }, ip);
    return NextResponse.json({ ok: true, data: copy });
  }

  const parsed = normalizePopupInput(body, null);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: { message: parsed.error } }, { status: 400 });
  }

  const saved = savePopupCampaign(parsed.data);
  await syncPopupsToMongo(false);
  logAudit(session.userId, "POPUP_CREATE", "PopupCampaign", saved.id, { name: saved.name, status: saved.status }, ip);
  return NextResponse.json({ ok: true, data: saved });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!body || !id) {
    return NextResponse.json({ ok: false, error: { message: "Campaign id is required." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const existing = getPopupCampaignById(id);
  if (!existing) {
    return NextResponse.json({ ok: false, error: { message: "Campaign not found." } }, { status: 404 });
  }

  const parsed = normalizePopupInput(body, existing);
  if (!parsed.ok) {
    return NextResponse.json({ ok: false, error: { message: parsed.error } }, { status: 400 });
  }

  const saved = savePopupCampaign(parsed.data);
  await syncPopupsToMongo(false);
  logAudit(session.userId, "POPUP_UPDATE", "PopupCampaign", saved.id, { status: saved.status }, getClientIp(req));
  return NextResponse.json({ ok: true, data: saved });
}

export async function DELETE(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ ok: false, error: { message: "Forbidden cross-origin request." } }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = (searchParams.get("id") || "").trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: { message: "Campaign id is required." } }, { status: 400 });
  }

  await ensureMongoHydrated({ forceRefresh: true });
  const removed = deletePopupCampaign(id);
  if (!removed) {
    return NextResponse.json({ ok: false, error: { message: "Campaign not found." } }, { status: 404 });
  }

  await deletePopupFromMongo(id);
  logAudit(session.userId, "POPUP_DELETE", "PopupCampaign", id, undefined, getClientIp(req));
  return NextResponse.json({ ok: true });
}
