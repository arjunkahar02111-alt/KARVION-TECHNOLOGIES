import type {
  PopupAnimationPreset,
  PopupAspectRatio,
  PopupCampaign,
  PopupDeviceTarget,
  PopupLayoutTemplate,
  PopupStatus,
} from "@/lib/types";

export const POPUP_LAYOUT_OPTIONS: Array<{
  id: PopupLayoutTemplate;
  label: string;
  summary: string;
  defaultAspect: PopupAspectRatio;
}> = [
  { id: "welcome", label: "Premium Welcome", summary: "Refined onboarding modal for first-time visitors", defaultAspect: "16:9" },
  { id: "image_promo", label: "Image Promotional", summary: "Visual hero banner above focused announcement copy", defaultAspect: "16:9" },
  { id: "full_width", label: "Full-Width Modal", summary: "Wide cinematic showcase for major launches", defaultAspect: "16:9" },
  { id: "product_launch", label: "Product Launch", summary: "Platform spotlight with feature highlights & dual CTA", defaultAspect: "4:3" },
  { id: "special_offer", label: "Special Offer", summary: "Conversion-ready campaign card with crisp offer framing", defaultAspect: "16:9" },
  { id: "custom_media", label: "Custom Image & Message", summary: "Flexible custom media showcase with full layout controls", defaultAspect: "auto" },
  { id: "newsletter", label: "Newsletter Subscription", summary: "Direct inbox opt-in connected to Karvion instant alerts", defaultAspect: "16:9" },
  { id: "maintenance", label: "Important / Maintenance Notice", summary: "High-clarity operational status or scheduled window alert", defaultAspect: "16:9" },
  { id: "limited_campaign", label: "Limited-Time Campaign", summary: "Time-bounded promotion with live expiry countdown", defaultAspect: "16:9" },
  { id: "minimal_toast", label: "Minimal Notification", summary: "Compact corner floating card that never blocks content", defaultAspect: "1:1" },
  { id: "two_column", label: "Interactive Two-Column", summary: "Split artwork + structured copy & dual actions", defaultAspect: "4:3" },
];

export const POPUP_ANIMATION_OPTIONS: Array<{ id: PopupAnimationPreset; label: string }> = [
  { id: "smooth_fade", label: "Smooth Fade" },
  { id: "scale_in", label: "Scale In" },
  { id: "slide_up", label: "Slide Up" },
  { id: "slide_side", label: "Slide From Side" },
  { id: "soft_blur", label: "Soft Blur Reveal" },
  { id: "3d_entrance", label: "Elegant 3D Entrance" },
  { id: "minimal_zoom", label: "Minimal Zoom" },
  { id: "none", label: "No Animation" },
];

export const POPUP_CTA_PRESETS: Array<{ label: string; url: string }> = [
  { label: "Learn More", url: "/services/" },
  { label: "Contact Us", url: "/contact/" },
  { label: "Explore Products", url: "/products/" },
  { label: "Visit Services", url: "/services/" },
  { label: "Explore VPS & Cloud", url: "/vps-cloud/" },
  { label: "Read Engineering Blog", url: "/blog/" },
];

export const KARVION_COLOR_PRESETS = {
  midnightBlack: "#0A0A0A",
  deepNavy: "#14161B",
  electricBlue: "#4E85BF",
  cyan: "#89AACC",
  metallicSilver: "#C8D1DC",
  pureWhite: "#FFFFFF",
} as const;

export function sanitizeHexColor(input: unknown, fallback: string): string {
  if (typeof input !== "string") return fallback;
  const trimmed = input.trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toUpperCase() : fallback;
}

export function sanitizePopupCtaUrl(raw: unknown): { ok: boolean; normalized: string; error?: string } {
  if (typeof raw !== "string") return { ok: true, normalized: "" };
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed) return { ok: true, normalized: "" };

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("javascript:") || lower.startsWith("data:") || lower.startsWith("vbscript:")) {
    return { ok: false, normalized: "", error: "Executable URI schemes are not permitted." };
  }
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) {
    return { ok: true, normalized: trimmed };
  }
  if (lower.startsWith("mailto:") || lower.startsWith("https://") || lower.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:") {
        return { ok: true, normalized: trimmed };
      }
    } catch {
      return { ok: false, normalized: "", error: "Invalid destination URL syntax." };
    }
  }
  return { ok: false, normalized: "", error: "Use a relative path (/contact/), anchor (#section), or https:// URL." };
}

export function sanitizeMediaUrl(raw: unknown): string {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim().slice(0, 500);
  if (!trimmed) return "";
  if (trimmed.startsWith("/images/") || trimmed.startsWith("/api/media/")) return trimmed;
  if (trimmed.startsWith("https://")) {
    try {
      new URL(trimmed);
      return trimmed;
    } catch {
      return "";
    }
  }
  return "";
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function createDefaultPopupCampaign(overrides?: Partial<PopupCampaign>): PopupCampaign {
  const now = new Date().toISOString();
  return {
    id: "",
    name: "New Visitor Engagement Popup",
    status: "Draft",
    layout: "two_column",
    priority: 80,
    startAt: null,
    expiresAt: null,
    badgeText: "KARVION STUDIO",
    heading: "Welcome to KARVION TECHNOLOGIES",
    subtitle: "Custom Software, AI Systems, APIs & Hardened Infrastructure",
    description:
      "Explore production engineering capabilities, authorized cybersecurity audits, or talk directly with our systems team.",
    additionalText: "",
    footerText: "Press Esc anytime to dismiss.",
    primaryCtaLabel: "Explore Products",
    primaryCtaUrl: "/products/",
    secondaryCtaLabel: "Contact Us",
    secondaryCtaUrl: "/contact/",
    trackingId: "welcome-studio",
    enableNewsletterCapture: false,
    animation: "scale_in",
    animationDurationMs: 550,
    animationIntensity: "balanced",
    style: {
      bgColor: KARVION_COLOR_PRESETS.midnightBlack,
      surfaceColor: KARVION_COLOR_PRESETS.deepNavy,
      textColor: KARVION_COLOR_PRESETS.pureWhite,
      accentColor: KARVION_COLOR_PRESETS.cyan,
      buttonColor: KARVION_COLOR_PRESETS.electricBlue,
      buttonTextColor: KARVION_COLOR_PRESETS.pureWhite,
      headingSize: "lg",
      headingWeight: "700",
      textAlign: "left",
      textPosition: "left",
      borderRadiusPx: 24,
      paddingPx: 28,
      sectionGapPx: 14,
    },
    media: {
      desktopImageUrl: "/images/blog/ai-rag-pipeline-cover.jpg",
      mobileImageUrl: "",
      imageAlt: "Karvion Technologies modern dark engineering visual",
      aspectRatio: "4:3",
      imagePosition: "right",
      imageFit: "cover",
      overlayOpacity: 35,
    },
    targeting: {
      visitorType: "all",
      devices: ["desktop", "mobile", "tablet"],
      pagePatterns: ["*"],
      excludePatterns: ["/admin/*", "/portal/*", "/kv-console-94x7/*"],
      sectionSelector: "",
      triggerType: "delay",
      delaySeconds: 4,
      scrollPercent: 35,
      frequencyMode: "once_session",
      frequencyDays: 7,
    },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export function isPopupActiveAt(popup: PopupCampaign, nowMs = Date.now()): boolean {
  if (popup.status !== "Published" && popup.status !== "Scheduled") return false;
  if (popup.startAt) {
    const s = Date.parse(popup.startAt);
    if (!Number.isNaN(s) && nowMs < s) return false;
  }
  if (popup.expiresAt) {
    const e = Date.parse(popup.expiresAt);
    if (!Number.isNaN(e) && nowMs > e) return false;
  }
  return true;
}

export function getPopupRuntimeStatus(popup: PopupCampaign, nowMs = Date.now()): "live" | "scheduled" | "expired" | "paused" | "draft" | "archived" {
  if (popup.status === "Draft") return "draft";
  if (popup.status === "Paused") return "paused";
  if (popup.status === "Archived") return "archived";
  if (popup.expiresAt) {
    const e = Date.parse(popup.expiresAt);
    if (!Number.isNaN(e) && nowMs > e) return "expired";
  }
  if (popup.startAt) {
    const s = Date.parse(popup.startAt);
    if (!Number.isNaN(s) && nowMs < s) return "scheduled";
  }
  return popup.status === "Published" || popup.status === "Scheduled" ? "live" : "paused";
}

export function matchesPathPattern(pathname: string, patterns: string[]): boolean {
  if (!patterns || patterns.length === 0) return true;
  const normalizedPath = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return patterns.some((raw) => {
    const p = raw.trim();
    if (!p || p === "*") return true;
    const escaped = p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
    const regex = new RegExp(`^${escaped}$`, "i");
    return regex.test(pathname) || regex.test(normalizedPath);
  });
}

export function detectClientDeviceCategory(): PopupDeviceTarget {
  if (typeof window === "undefined") return "desktop";
  const w = window.innerWidth;
  if (w < 768) return "mobile";
  if (w < 1024) return "tablet";
  return "desktop";
}

export function sanitizeRichInlineText(input: string): string {
  return input.replace(/<[^>]*>/g, "");
}

export function validatePopupStatus(status: unknown): PopupStatus {
  if (
    status === "Draft" ||
    status === "Published" ||
    status === "Paused" ||
    status === "Scheduled" ||
    status === "Archived"
  ) {
    return status;
  }
  return "Draft";
}
