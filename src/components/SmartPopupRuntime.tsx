"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PopupRenderer } from "@/components/PopupRenderer";
import {
  detectClientDeviceCategory,
  isPopupActiveAt,
  matchesPathPattern,
} from "@/lib/popups";
import type { PopupCampaign, PopupEventType } from "@/lib/types";

const VISITOR_COUNT_KEY = "karvion_visit_count";
const SESSION_FLAG_KEY = "karvion_popup_session_seen";

function isSearchOrAuditBot(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return true;
  if (navigator.webdriver) return true;
  const ua = navigator.userAgent || "";
  return /Googlebot|AdsBot|Mediapartners-Google|Chrome-Lighthouse|Bingbot|Slurp|DuckDuckBot|Baiduspider|YandexBot|Screaming Frog/i.test(
    ua
  );
}

function getOrCreateClientSessionId(): string {
  try {
    const existing = sessionStorage.getItem("karvion_popup_sid");
    if (existing) return existing;
    const next = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem("karvion_popup_sid", next);
    return next;
  } catch {
    return "anon";
  }
}

function hasExceededFrequency(popup: PopupCampaign): boolean {
  try {
    if (popup.targeting.frequencyMode === "always") return false;
    if (popup.targeting.frequencyMode === "once_session") {
      return sessionStorage.getItem(`${SESSION_FLAG_KEY}:${popup.id}`) === "1";
    }
    const raw = localStorage.getItem(`karvion_popup_last:${popup.id}`);
    if (!raw) return false;
    const lastMs = Number(raw);
    if (!Number.isFinite(lastMs)) return false;
    const cooldownMs = Math.max(1, popup.targeting.frequencyDays) * 24 * 60 * 60 * 1000;
    return Date.now() - lastMs < cooldownMs;
  } catch {
    return false;
  }
}

function markPopupShown(popup: PopupCampaign) {
  try {
    sessionStorage.setItem(`${SESSION_FLAG_KEY}:${popup.id}`, "1");
    localStorage.setItem(`karvion_popup_last:${popup.id}`, String(Date.now()));
  } catch {
    // ignore private storage blocks
  }
}

export function SmartPopupRuntime() {
  const pathname = usePathname() || "/";
  const [campaigns, setCampaigns] = useState<PopupCampaign[]>([]);
  const [activePopup, setActivePopup] = useState<PopupCampaign | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isReturningVisitor, setIsReturningVisitor] = useState(false);
  const impressionTrackedRef = useRef<Set<string>>(new Set());

  // Identify first-time vs returning visitor cleanly via first-party localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const seenSession = sessionStorage.getItem("karvion_visit_counted");
      const current = Number(localStorage.getItem(VISITOR_COUNT_KEY) || "0");
      if (!seenSession) {
        localStorage.setItem(VISITOR_COUNT_KEY, String(current + 1));
        sessionStorage.setItem("karvion_visit_counted", "1");
      }
      setIsReturningVisitor(current >= 1);
    } catch {
      setIsReturningVisitor(false);
    }
  }, []);

  // Non-blocking async fetch of published popup campaigns
  useEffect(() => {
    if (isSearchOrAuditBot()) return;
    let active = true;
    const controller = new AbortController();
    fetch("/api/popups/", { cache: "no-store", signal: controller.signal })
      .then((res) => res.json())
      .then((json) => {
        if (!active || !json?.ok || !Array.isArray(json.data)) return;
        setCampaigns(json.data as PopupCampaign[]);
      })
      .catch(() => {
        // Non-fatal: popup service outage never disrupts website usability
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const sendEvent = useCallback(
    (popupId: string, eventType: PopupEventType) => {
      const devRaw = detectClientDeviceCategory();
      const deviceCategory =
        devRaw === "mobile" ? "Mobile" : devRaw === "tablet" ? "Tablet" : "Desktop";
      fetch("/api/popups/events/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          popupId,
          eventType,
          deviceCategory,
          pagePath: pathname,
          sessionId: getOrCreateClientSessionId(),
        }),
        keepalive: true,
      }).catch(() => {});
    },
    [pathname]
  );

  const openPopup = useCallback(
    (popup: PopupCampaign) => {
      setActivePopup(popup);
      setIsOpen(true);
      markPopupShown(popup);
      if (!impressionTrackedRef.current.has(popup.id)) {
        impressionTrackedRef.current.add(popup.id);
        sendEvent(popup.id, "impression");
      }
    },
    [sendEvent]
  );

  // Evaluate priority, targeting rules, and schedule triggers whenever route or campaigns change
  useEffect(() => {
    if (isSearchOrAuditBot() || campaigns.length === 0 || isOpen) return;

    const device = detectClientDeviceCategory();
    const now = Date.now();
    const eligible = campaigns
      .filter((p) => {
        if (!isPopupActiveAt(p, now)) return false;
        if (!p.targeting.devices.includes(device)) return false;
        if (p.targeting.visitorType === "first_time" && isReturningVisitor) return false;
        if (p.targeting.visitorType === "returning" && !isReturningVisitor) return false;
        if (p.targeting.excludePatterns.length > 0 && matchesPathPattern(pathname, p.targeting.excludePatterns)) {
          return false;
        }
        if (!matchesPathPattern(pathname, p.targeting.pagePatterns)) return false;
        if (hasExceededFrequency(p)) return false;
        return true;
      })
      .sort((a, b) => b.priority - a.priority);

    const candidate = eligible[0];
    if (!candidate) return;

    const cleanups: Array<() => void> = [];
    let triggered = false;
    const triggerOnce = () => {
      if (triggered) return;
      triggered = true;
      openPopup(candidate);
    };

    const sectionEl = candidate.targeting.sectionSelector
      ? document.querySelector(candidate.targeting.sectionSelector)
      : null;

    if (candidate.targeting.sectionSelector && !sectionEl) {
      return;
    }

    if (sectionEl) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            triggerOnce();
            observer.disconnect();
          }
        },
        { threshold: 0.2 }
      );
      observer.observe(sectionEl);
      cleanups.push(() => observer.disconnect());
    } else if (candidate.targeting.triggerType === "immediate") {
      // Gentle grace delay so hero paint settles smoothly before the popup glides in
      const timer = setTimeout(triggerOnce, 1200);
      cleanups.push(() => clearTimeout(timer));
    } else if (candidate.targeting.triggerType === "delay") {
      const delayMs = Math.max(0, candidate.targeting.delaySeconds) * 1000;
      const timer = setTimeout(triggerOnce, delayMs);
      cleanups.push(() => clearTimeout(timer));
    } else if (candidate.targeting.triggerType === "scroll") {
      const onScroll = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) return;
        const pct = (window.scrollY / docHeight) * 100;
        if (pct >= candidate.targeting.scrollPercent) {
          triggerOnce();
        }
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      cleanups.push(() => window.removeEventListener("scroll", onScroll));
    } else if (candidate.targeting.triggerType === "interaction") {
      const onInteract = () => triggerOnce();
      window.addEventListener("pointerdown", onInteract, { once: true, passive: true });
      window.addEventListener("keydown", onInteract, { once: true });
      cleanups.push(() => {
        window.removeEventListener("pointerdown", onInteract);
        window.removeEventListener("keydown", onInteract);
      });
    }

    return () => {
      for (const fn of cleanups) fn();
    };
  }, [campaigns, pathname, isReturningVisitor, isOpen, openPopup]);

  if (!activePopup) return null;

  return (
    <PopupRenderer
      campaign={activePopup}
      open={isOpen}
      onClose={() => setIsOpen(false)}
      onEvent={(evType) => sendEvent(activePopup.id, evType)}
    />
  );
}
