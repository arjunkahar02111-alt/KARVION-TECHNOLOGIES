"use client";

import type { AnnouncementDeviceCategory, AnnouncementEventType } from "@/lib/types";

const SESSION_KEY_STORAGE = "karvion_ann_session_v1";
const ATTRIBUTION_STORAGE = "karvion_ann_attribution_v1";
const ATTRIBUTION_TTL_MS = 24 * 60 * 60 * 1000;

const sentClientKeys = new Set<string>();

export function getOrCreateAnnouncementSessionKey(): string {
  if (typeof window === "undefined") return "ssr-session";
  try {
    let key = sessionStorage.getItem(SESSION_KEY_STORAGE);
    if (!key || key.length < 8) {
      key =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      sessionStorage.setItem(SESSION_KEY_STORAGE, key);
    }
    return key;
  } catch {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function getClientDeviceCategory(): AnnouncementDeviceCategory {
  if (typeof window === "undefined") return "Desktop";
  const w = window.innerWidth;
  if (w < 768) return "Mobile";
  if (w < 1024) return "Tablet";
  return "Desktop";
}

export function trackAnnouncementEvent(
  announcementId: string,
  eventType: AnnouncementEventType,
  conversionRef?: string
) {
  if (typeof window === "undefined" || !announcementId) return;
  const sessionKey = getOrCreateAnnouncementSessionKey();
  const dedupeClientKey =
    eventType === "CONVERSION"
      ? `${announcementId}:CONVERSION:${conversionRef || sessionKey}`
      : `${announcementId}:${eventType}:${sessionKey}`;

  if (sentClientKeys.has(dedupeClientKey)) return;
  sentClientKeys.add(dedupeClientKey);

  const payload = JSON.stringify({
    announcementId,
    eventType,
    sessionKey,
    deviceCategory: getClientDeviceCategory(),
    ...(conversionRef ? { conversionRef } : {}),
  });

  try {
    if (
      (eventType === "CTA_CLICK" || eventType === "CONVERSION") &&
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/announcements/track/", blob)) {
        return;
      }
    }
  } catch {
    // Fallback to fetch below
  }

  void fetch("/api/announcements/track/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {});
}

export function setAnnouncementAttribution(announcementId: string) {
  if (typeof window === "undefined" || !announcementId) return;
  try {
    sessionStorage.setItem(
      ATTRIBUTION_STORAGE,
      JSON.stringify({ announcementId, clickedAt: Date.now() })
    );
  } catch {
    // ignore storage errors
  }
}

export function trackAnnouncementConversionIfAttributed(conversionRef: string) {
  if (typeof window === "undefined" || !conversionRef) return;
  try {
    const raw = sessionStorage.getItem(ATTRIBUTION_STORAGE);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { announcementId?: string; clickedAt?: number };
    if (
      parsed?.announcementId &&
      typeof parsed.clickedAt === "number" &&
      Date.now() - parsed.clickedAt <= ATTRIBUTION_TTL_MS
    ) {
      trackAnnouncementEvent(parsed.announcementId, "CONVERSION", conversionRef);
      sessionStorage.removeItem(ATTRIBUTION_STORAGE);
    }
  } catch {
    // ignore malformed storage
  }
}

export function broadcastAnnouncementUpdate() {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  try {
    const ch = new BroadcastChannel("karvion_announcements_sync");
    ch.postMessage({ type: "refresh", at: Date.now() });
    ch.close();
  } catch {
    // ignore unsupported environments
  }
}
