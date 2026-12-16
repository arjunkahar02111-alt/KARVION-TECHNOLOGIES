import { z } from "zod";
import type {
  AnnouncementCategory,
  AnnouncementIcon,
  AnnouncementItem,
  AnnouncementPriorityLevel,
  AnnouncementScrollSpeed,
} from "@/lib/types";

export const ANNOUNCEMENT_CATEGORIES: readonly AnnouncementCategory[] = [
  "General Update",
  "Special Offer",
  "Limited-Time Deal",
  "New Service",
  "Important Notice",
  "Maintenance",
  "Company News",
  "Custom Announcement",
] as const;

export const ANNOUNCEMENT_ICONS: readonly AnnouncementIcon[] = [
  "sparkles",
  "tag",
  "zap",
  "rocket",
  "megaphone",
  "shield",
  "wrench",
  "calendar",
  "gift",
  "bell",
  "none",
] as const;

export const ANNOUNCEMENT_SCROLL_SPEEDS: readonly AnnouncementScrollSpeed[] = [
  "slow",
  "normal",
  "fast",
] as const;

export const ANNOUNCEMENT_PRIORITY_LEVELS: readonly AnnouncementPriorityLevel[] = [
  "Normal",
  "High",
  "Critical",
] as const;

export const CRITICAL_ALLOWED_CATEGORIES = new Set<AnnouncementCategory>([
  "Important Notice",
  "Maintenance",
]);

export function derivePriorityLevel(priority: number, explicit?: string | null): AnnouncementPriorityLevel {
  if (explicit === "Critical" || explicit === "High" || explicit === "Normal") {
    return explicit;
  }
  if (priority >= 95) return "Critical";
  if (priority >= 70) return "High";
  return "Normal";
}

export function formatCountdownRemaining(remainingMs: number): string {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return "";
  const totalSec = Math.floor(remainingMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  if (hours > 0) {
    return `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
  }
  return `${pad(minutes)}m ${pad(seconds)}s`;
}

/** Strip control characters and collapse excessive whitespace without breaking normal punctuation. */
export function sanitizePlainText(input: string, maxLength: number): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate and normalize CTA URLs.
 * Allows safe relative site paths ("/contact/") and valid http(s) URLs only.
 * Rejects javascript:, data:, vbscript:, file:, protocol-relative //, etc.
 */
export function sanitizeSafeCtaUrl(rawUrl: string | null | undefined): {
  ok: boolean;
  url: string;
  error?: string;
} {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) {
    return { ok: true, url: "" };
  }

  // Block control chars / whitespace injection
  if (/[\u0000-\u001F\u007F\s]/.test(trimmed)) {
    return { ok: false, url: "", error: "CTA URL must not contain spaces or control characters." };
  }

  // Relative path check: must start with single "/" (never "//")
  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
      return { ok: false, url: "", error: "Protocol-relative URLs are not allowed." };
    }
    return { ok: true, url: trimmed.slice(0, 300) };
  }

  // Hash anchor on current page
  if (trimmed.startsWith("#")) {
    if (trimmed.length > 100) {
      return { ok: false, url: "", error: "Anchor URL is too long." };
    }
    return { ok: true, url: trimmed };
  }

  // Absolute HTTP/HTTPS URL validation
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { ok: false, url: "", error: "Only relative paths, https://, or http:// URLs are allowed." };
    }
    if (!parsed.hostname) {
      return { ok: false, url: "", error: "Invalid CTA destination hostname." };
    }
    return { ok: true, url: parsed.toString().slice(0, 500) };
  } catch {
    return { ok: false, url: "", error: "Enter a valid relative path (e.g. /contact/) or https:// URL." };
  }
}

export function normalizeIsoTimestamp(raw: string | null | undefined): {
  ok: boolean;
  value: string | null;
} {
  if (raw === null || raw === undefined) return { ok: true, value: null };
  const trimmed = String(raw).trim();
  if (!trimmed) return { ok: true, value: null };
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, value: null };
  }
  return { ok: true, value: parsed.toISOString() };
}

export const announcementPayloadSchema = z.object({
  id: z.string().trim().max(80).optional(),
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(100, "Title max 100 characters."),
  message: z.string().trim().min(4, "Message must be at least 4 characters.").max(320, "Message max 320 characters."),
  category: z.enum(ANNOUNCEMENT_CATEGORIES),
  icon: z.enum(ANNOUNCEMENT_ICONS).default("sparkles"),
  ctaText: z.string().trim().max(36, "CTA text max 36 characters.").optional().default(""),
  ctaUrl: z.string().trim().max(500, "CTA URL max 500 characters.").optional().default(""),
  startAt: z.string().nullable().optional().default(null),
  expiresAt: z.string().nullable().optional().default(null),
  priority: z.coerce.number().int().min(1).max(100).default(50),
  priorityLevel: z.enum(ANNOUNCEMENT_PRIORITY_LEVELS).optional(),
  countdownEnabled: z.boolean().default(false),
  countdownLabel: z.string().trim().max(32, "Countdown label max 32 characters.").optional().default("Ends in"),
  displayDurationSec: z.coerce.number().int().min(3).max(60).default(7),
  scrollingEnabled: z.boolean().default(false),
  scrollSpeed: z.enum(ANNOUNCEMENT_SCROLL_SPEEDS).default("normal"),
  isActive: z.boolean().default(true),
  dismissible: z.boolean().default(true),
});

export type ValidatedAnnouncementInput = z.infer<typeof announcementPayloadSchema>;

export function validateAndNormalizeAnnouncement(raw: unknown):
  | { ok: true; data: ValidatedAnnouncementInput }
  | { ok: false; message: string } {
  const parsed = announcementPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { ok: false, message: firstIssue?.message || "Invalid announcement payload." };
  }

  const val = parsed.data;
  const title = sanitizePlainText(val.title, 100);
  const message = sanitizePlainText(val.message, 320);
  const ctaText = sanitizePlainText(val.ctaText || "", 36);
  const countdownLabel = sanitizePlainText(val.countdownLabel || "Ends in", 32) || "Ends in";

  if (title.length < 2) {
    return { ok: false, message: "Title must contain at least 2 valid characters." };
  }
  if (message.length < 4) {
    return { ok: false, message: "Message must contain at least 4 valid characters." };
  }

  const priorityLevel = derivePriorityLevel(val.priority, val.priorityLevel);
  if (priorityLevel === "Critical" && !CRITICAL_ALLOWED_CATEGORIES.has(val.category)) {
    return {
      ok: false,
      message:
        "Critical priority is reserved for Important Notice or Maintenance alerts and cannot be used for ordinary promotions.",
    };
  }

  const normalizedPriority =
    priorityLevel === "Critical"
      ? 100
      : priorityLevel === "High"
        ? Math.max(75, Math.min(94, val.priority >= 70 ? val.priority : 80))
        : Math.min(69, Math.max(1, val.priority <= 69 ? val.priority : 50));

  const urlCheck = sanitizeSafeCtaUrl(val.ctaUrl);
  if (!urlCheck.ok) {
    return { ok: false, message: urlCheck.error || "Invalid CTA URL." };
  }

  if (ctaText && !urlCheck.url) {
    return { ok: false, message: "Please provide a CTA destination URL when CTA button text is set." };
  }

  const startCheck = normalizeIsoTimestamp(val.startAt);
  if (!startCheck.ok) {
    return { ok: false, message: "Invalid start date/time." };
  }
  const expiresCheck = normalizeIsoTimestamp(val.expiresAt);
  if (!expiresCheck.ok) {
    return { ok: false, message: "Invalid expiration date/time." };
  }

  if (val.countdownEnabled && !expiresCheck.value) {
    return { ok: false, message: "Live countdown timer requires an expiration date and time." };
  }

  if (startCheck.value && expiresCheck.value) {
    if (new Date(expiresCheck.value).getTime() <= new Date(startCheck.value).getTime()) {
      return { ok: false, message: "Expiration date/time must be after the start date/time." };
    }
  }

  return {
    ok: true,
    data: {
      ...val,
      title,
      message,
      ctaText,
      ctaUrl: urlCheck.url,
      startAt: startCheck.value,
      expiresAt: expiresCheck.value,
      priority: normalizedPriority,
      priorityLevel,
      countdownLabel,
    },
  };
}

export function isAnnouncementActiveAt(item: AnnouncementItem, nowMs = Date.now()): boolean {
  if (!item.isActive) return false;
  if (item.startAt) {
    const startMs = new Date(item.startAt).getTime();
    if (!Number.isNaN(startMs) && startMs > nowMs) return false;
  }
  if (item.expiresAt) {
    const expMs = new Date(item.expiresAt).getTime();
    if (!Number.isNaN(expMs) && expMs <= nowMs) return false;
  }
  return true;
}

export type AnnouncementLifecycleStatus = "active" | "scheduled" | "expired" | "disabled";

export function getAnnouncementLifecycleStatus(
  item: AnnouncementItem,
  nowMs = Date.now()
): AnnouncementLifecycleStatus {
  if (!item.isActive) return "disabled";
  if (item.expiresAt) {
    const expMs = new Date(item.expiresAt).getTime();
    if (!Number.isNaN(expMs) && expMs <= nowMs) return "expired";
  }
  if (item.startAt) {
    const startMs = new Date(item.startAt).getTime();
    if (!Number.isNaN(startMs) && startMs > nowMs) return "scheduled";
  }
  return "active";
}

export function sortAnnouncementsForDisplay(items: AnnouncementItem[]): AnnouncementItem[] {
  return [...items].sort((a, b) => {
    if (b.priority !== a.priority) return b.priority - a.priority;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function isExternalCtaUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
