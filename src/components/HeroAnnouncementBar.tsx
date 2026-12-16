"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  Megaphone,
  Rocket,
  ShieldAlert,
  Sparkles,
  Tag,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  setAnnouncementAttribution,
  trackAnnouncementEvent,
} from "@/lib/announcement-tracking";
import {
  derivePriorityLevel,
  formatCountdownRemaining,
  isAnnouncementActiveAt,
  isExternalCtaUrl,
  sanitizeSafeCtaUrl,
  sortAnnouncementsForDisplay,
} from "@/lib/announcements";
import type {
  AnnouncementCategory,
  AnnouncementIcon,
  AnnouncementItem,
  AnnouncementScrollSpeed,
} from "@/lib/types";

const DISMISSED_STORAGE_KEY = "karvion_dismissed_announcements_v1";
const DISMISSED_CRITICAL_SESSION_KEY = "karvion_dismissed_critical_v1";

const ICON_COMPONENTS: Record<AnnouncementIcon, React.ComponentType<{ className?: string }> | null> = {
  sparkles: Sparkles,
  tag: Tag,
  zap: Zap,
  rocket: Rocket,
  megaphone: Megaphone,
  shield: ShieldAlert,
  wrench: Wrench,
  calendar: Calendar,
  gift: Gift,
  bell: Bell,
  none: null,
};

interface CategoryVisualTheme {
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  dotColor: string;
  ringColor: string;
  borderGlow: string;
  surfaceGradient: string;
  ctaStyle: string;
  progressBar: string;
  isProminent: boolean;
}

const CATEGORY_THEMES: Record<AnnouncementCategory, CategoryVisualTheme> = {
  "Special Offer": {
    badgeBg: "bg-gradient-to-r from-[#087CFF]/25 to-[#00C8FF]/20",
    badgeText: "text-[#00C8FF]",
    badgeBorder: "border-[#00C8FF]/40",
    dotColor: "bg-[#00C8FF]",
    ringColor: "bg-[#00C8FF]/55",
    borderGlow: "border-[#087CFF]/45 shadow-[0_8px_30px_-8px_rgba(8,124,255,0.42)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.92) 0%, rgba(11,20,36,0.94) 55%, rgba(8,124,255,0.14) 100%)",
    ctaStyle:
      "bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] hover:brightness-110 shadow-[0_0_18px_rgba(0,200,255,0.35)]",
    progressBar: "from-[#087CFF] to-[#00C8FF]",
    isProminent: false,
  },
  "Limited-Time Deal": {
    badgeBg: "bg-gradient-to-r from-[#087CFF]/30 to-[#00C8FF]/25",
    badgeText: "text-white",
    badgeBorder: "border-[#00C8FF]/55",
    dotColor: "bg-[#00C8FF]",
    ringColor: "bg-[#087CFF]/65",
    borderGlow: "border-[#00C8FF]/55 shadow-[0_8px_32px_-8px_rgba(0,200,255,0.45)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.94) 0%, rgba(11,20,36,0.95) 50%, rgba(0,200,255,0.16) 100%)",
    ctaStyle:
      "bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] hover:brightness-110 shadow-[0_0_20px_rgba(0,200,255,0.4)]",
    progressBar: "from-[#00C8FF] to-[#087CFF]",
    isProminent: true,
  },
  "New Service": {
    badgeBg: "bg-[#00C8FF]/15",
    badgeText: "text-[#00C8FF]",
    badgeBorder: "border-[#00C8FF]/35",
    dotColor: "bg-[#00C8FF]",
    ringColor: "bg-[#00C8FF]/50",
    borderGlow: "border-[#00C8FF]/40 shadow-[0_8px_28px_-10px_rgba(0,200,255,0.32)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.92) 0%, rgba(11,20,36,0.94) 60%, rgba(0,200,255,0.11) 100%)",
    ctaStyle: "bg-[#00C8FF] text-[#080D16] hover:bg-white",
    progressBar: "from-[#00C8FF] to-[#087CFF]",
    isProminent: false,
  },
  "Important Notice": {
    badgeBg: "bg-amber-400/15",
    badgeText: "text-amber-300",
    badgeBorder: "border-amber-400/45",
    dotColor: "bg-amber-400",
    ringColor: "bg-amber-400/55",
    borderGlow: "border-amber-400/50 shadow-[0_8px_32px_-8px_rgba(245,158,11,0.32)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.95) 0%, rgba(11,20,36,0.95) 55%, rgba(245,158,11,0.12) 100%)",
    ctaStyle: "bg-amber-400 text-[#080D16] hover:bg-amber-300",
    progressBar: "from-amber-400 to-[#00C8FF]",
    isProminent: true,
  },
  Maintenance: {
    badgeBg: "bg-amber-400/15",
    badgeText: "text-amber-200",
    badgeBorder: "border-amber-400/40",
    dotColor: "bg-amber-400",
    ringColor: "bg-amber-400/50",
    borderGlow: "border-amber-400/45 shadow-[0_8px_28px_-8px_rgba(245,158,11,0.28)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.95) 0%, rgba(11,20,36,0.95) 55%, rgba(245,158,11,0.10) 100%)",
    ctaStyle: "bg-white text-[#080D16] hover:bg-[#C8D1DC]",
    progressBar: "from-amber-400 to-[#087CFF]",
    isProminent: true,
  },
  "Company News": {
    badgeBg: "bg-[#087CFF]/20",
    badgeText: "text-[#C8D1DC]",
    badgeBorder: "border-[#087CFF]/35",
    dotColor: "bg-[#087CFF]",
    ringColor: "bg-[#087CFF]/50",
    borderGlow: "border-[#087CFF]/40 shadow-[0_8px_28px_-10px_rgba(8,124,255,0.34)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.92) 0%, rgba(11,20,36,0.94) 60%, rgba(8,124,255,0.12) 100%)",
    ctaStyle: "bg-[#087CFF] text-white hover:bg-[#00C8FF] hover:text-[#080D16]",
    progressBar: "from-[#087CFF] to-[#00C8FF]",
    isProminent: false,
  },
  "General Update": {
    badgeBg: "bg-white/[0.06]",
    badgeText: "text-[#C8D1DC]",
    badgeBorder: "border-[#C8D1DC]/25",
    dotColor: "bg-[#00C8FF]",
    ringColor: "bg-[#00C8FF]/45",
    borderGlow: "border-[#087CFF]/35 shadow-[0_8px_26px_-10px_rgba(8,124,255,0.28)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.92) 0%, rgba(11,20,36,0.94) 65%, rgba(8,124,255,0.09) 100%)",
    ctaStyle: "bg-white/10 text-white border border-white/20 hover:bg-[#087CFF] hover:border-[#087CFF]",
    progressBar: "from-[#087CFF] to-[#C8D1DC]",
    isProminent: false,
  },
  "Custom Announcement": {
    badgeBg: "bg-gradient-to-r from-[#087CFF]/20 to-[#00C8FF]/15",
    badgeText: "text-[#C8D1DC]",
    badgeBorder: "border-[#087CFF]/40",
    dotColor: "bg-[#00C8FF]",
    ringColor: "bg-[#087CFF]/50",
    borderGlow: "border-[#087CFF]/40 shadow-[0_8px_28px_-10px_rgba(8,124,255,0.34)]",
    surfaceGradient:
      "linear-gradient(120deg, rgba(8,13,22,0.92) 0%, rgba(11,20,36,0.94) 55%, rgba(0,200,255,0.12) 100%)",
    ctaStyle: "bg-gradient-to-r from-[#087CFF] to-[#00C8FF] text-[#080D16] hover:brightness-110",
    progressBar: "from-[#087CFF] to-[#00C8FF]",
    isProminent: false,
  },
};

const TICKER_SPEED_SECONDS: Record<AnnouncementScrollSpeed, string> = {
  slow: "28s",
  normal: "18s",
  fast: "11s",
};

function loadStorageMap(storage: Storage | undefined, key: string): Record<string, string> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, string>;
  } catch {
    return {};
  }
}

function saveStorageMap(storage: Storage | undefined, key: string, map: Record<string, string>) {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

function CtaButton({
  ctaText,
  ctaUrl,
  ctaStyle,
  compact = false,
  onNavigate,
}: {
  ctaText: string;
  ctaUrl: string;
  ctaStyle: string;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const checked = sanitizeSafeCtaUrl(ctaUrl);
  if (!checked.ok || !checked.url) return null;
  const label = ctaText.trim() || "Learn More";
  const external = isExternalCtaUrl(checked.url);
  const className = `inline-flex items-center justify-center gap-1 rounded-full font-semibold transition-all duration-200 shrink-0 cursor-pointer ${
    compact ? "px-3 py-1 text-[11px] min-h-[28px]" : "px-4 py-1.5 text-xs min-h-[34px]"
  } ${ctaStyle}`;

  if (external) {
    return (
      <a
        href={checked.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onNavigate}
        className={className}
      >
        <span>{label}</span>
        <ArrowUpRight className="w-3 h-3 shrink-0" />
      </a>
    );
  }

  return (
    <Link href={checked.url} onClick={onNavigate} className={className}>
      <span>{label}</span>
      <ArrowUpRight className="w-3 h-3 shrink-0" />
    </Link>
  );
}

export function HeroAnnouncementBar({
  initialAnnouncements,
  previewItems,
}: {
  initialAnnouncements: AnnouncementItem[];
  previewItems?: AnnouncementItem[];
}) {
  const isPreview = Array.isArray(previewItems);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() =>
    sortAnnouncementsForDisplay(isPreview ? previewItems : initialAnnouncements)
  );
  const [dismissedMap, setDismissedMap] = useState<Record<string, string>>({});
  const [dismissedCriticalMap, setDismissedCriticalMap] = useState<Record<string, string>>({});
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isPreview && previewItems) {
      setAnnouncements(sortAnnouncementsForDisplay(previewItems));
      setActiveIdx(0);
    }
  }, [isPreview, previewItems]);

  useEffect(() => {
    if (isPreview || typeof window === "undefined") return;
    setDismissedMap(loadStorageMap(window.localStorage, DISMISSED_STORAGE_KEY));
    setDismissedCriticalMap(loadStorageMap(window.sessionStorage, DISMISSED_CRITICAL_SESSION_KEY));
  }, [isPreview]);

  const applyServerTime = useCallback((serverTimeIso?: string) => {
    if (!serverTimeIso) return;
    const serverMs = new Date(serverTimeIso).getTime();
    if (!Number.isNaN(serverMs)) {
      const offset = serverMs - Date.now();
      setClockOffsetMs(offset);
      setNowMs(Date.now() + offset);
    }
  }, []);

  const fetchLatest = useCallback(async () => {
    if (isPreview) return;
    try {
      const res = await fetch("/api/announcements/", {
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return;
      const json = (await res.json()) as {
        ok?: boolean;
        data?: AnnouncementItem[];
        serverTime?: string;
      };
      if (json?.ok && Array.isArray(json.data)) {
        setAnnouncements(sortAnnouncementsForDisplay(json.data));
        applyServerTime(json.serverTime);
      }
    } catch {
      // Fail silently on transient network outage
    }
  }, [applyServerTime, isPreview]);

  // Real-time SSE + BroadcastChannel cross-tab sync + adaptive polling fallback
  useEffect(() => {
    if (isPreview || typeof window === "undefined") return;

    let es: EventSource | null = null;
    let fallbackPollTimer: number | null = null;
    let sseHealthy = false;
    let bc: BroadcastChannel | null = null;

    const startFallbackPolling = () => {
      if (fallbackPollTimer !== null) return;
      fallbackPollTimer = window.setInterval(() => {
        if (document.visibilityState === "visible") {
          void fetchLatest();
        }
      }, 20000);
    };

    const stopFallbackPolling = () => {
      if (fallbackPollTimer !== null) {
        window.clearInterval(fallbackPollTimer);
        fallbackPollTimer = null;
      }
    };

    const connectStream = () => {
      if (es) {
        es.close();
        es = null;
      }
      if (typeof EventSource === "undefined") {
        startFallbackPolling();
        return;
      }

      try {
        es = new EventSource("/api/announcements/stream/");
        es.addEventListener("open", () => {
          sseHealthy = true;
          stopFallbackPolling();
        });
        es.addEventListener("announcements", (evt) => {
          sseHealthy = true;
          stopFallbackPolling();
          try {
            const parsed = JSON.parse((evt as MessageEvent).data) as {
              ok?: boolean;
              data?: AnnouncementItem[];
              serverTime?: string;
            };
            if (parsed?.ok && Array.isArray(parsed.data)) {
              setAnnouncements(sortAnnouncementsForDisplay(parsed.data));
              applyServerTime(parsed.serverTime);
            }
          } catch {
            // ignore malformed chunk
          }
        });
        es.addEventListener("error", () => {
          sseHealthy = false;
          startFallbackPolling();
        });
      } catch {
        startFallbackPolling();
      }
    };

    void fetchLatest();
    connectStream();

    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel("karvion_announcements_sync");
        bc.addEventListener("message", () => {
          void fetchLatest();
        });
      } catch {
        bc = null;
      }
    }

    const onVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void fetchLatest();
        if (!sseHealthy && (!es || es.readyState === EventSource.CLOSED)) {
          connectStream();
        }
      }
    };

    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("focus", onVisibilityOrFocus);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("focus", onVisibilityOrFocus);
      stopFallbackPolling();
      es?.close();
      bc?.close();
    };
  }, [applyServerTime, fetchLatest, isPreview]);

  // Filter active + apply controlled dismissal + Critical override
  const visibleAnnouncements = useMemo(() => {
    if (isPreview) return announcements;
    const activeNonDismissed = announcements.filter((item) => {
      if (!isAnnouncementActiveAt(item, nowMs)) return false;
      const tier = derivePriorityLevel(item.priority, item.priorityLevel);
      if (tier === "Critical") {
        if (item.dismissible && dismissedCriticalMap[item.id] === item.updatedAt) {
          return false;
        }
        return true;
      }
      if (item.dismissible && dismissedMap[item.id] === item.updatedAt) {
        return false;
      }
      return true;
    });

    const criticalOnes = activeNonDismissed.filter(
      (item) => derivePriorityLevel(item.priority, item.priorityLevel) === "Critical"
    );
    return criticalOnes.length > 0 ? criticalOnes : activeNonDismissed;
  }, [announcements, dismissedCriticalMap, dismissedMap, isPreview, nowMs]);

  const hasAnyCountdown = useMemo(
    () => visibleAnnouncements.some((item) => item.countdownEnabled && Boolean(item.expiresAt)),
    [visibleAnnouncements]
  );

  // Authoritative server-synced ticker (1s for live countdown accuracy, 2s otherwise)
  useEffect(() => {
    const intervalMs = hasAnyCountdown ? 1000 : 2000;
    const id = window.setInterval(() => {
      setNowMs(Date.now() + clockOffsetMs);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [clockOffsetMs, hasAnyCountdown]);

  const safeIdx = visibleAnnouncements.length > 0 ? activeIdx % visibleAnnouncements.length : 0;
  const current = visibleAnnouncements[safeIdx] || null;

  // Privacy-conscious impression tracking (deduplicated per session on both client & server)
  useEffect(() => {
    if (isPreview || !current) return;
    trackAnnouncementEvent(current.id, "IMPRESSION");
  }, [current, isPreview]);

  // Auto-rotate between multiple active announcements
  useEffect(() => {
    if (visibleAnnouncements.length <= 1 || paused || expanded || !current) return;
    const durationMs = Math.max(3, Math.min(60, current.displayDurationSec || 7)) * 1000;
    const timer = window.setTimeout(() => {
      setActiveIdx((idx) => (idx + 1) % visibleAnnouncements.length);
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [visibleAnnouncements.length, safeIdx, paused, expanded, current]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expanded]);

  const handleDismiss = (item: AnnouncementItem) => {
    if (isPreview || !item.dismissible) return;
    const tier = derivePriorityLevel(item.priority, item.priorityLevel);
    if (tier === "Critical") {
      const nextCrit = { ...dismissedCriticalMap, [item.id]: item.updatedAt };
      setDismissedCriticalMap(nextCrit);
      saveStorageMap(window.sessionStorage, DISMISSED_CRITICAL_SESSION_KEY, nextCrit);
    } else {
      const next = { ...dismissedMap, [item.id]: item.updatedAt };
      setDismissedMap(next);
      saveStorageMap(window.localStorage, DISMISSED_STORAGE_KEY, next);
    }
    trackAnnouncementEvent(item.id, "DISMISS");
    setExpanded(false);
  };

  const handleCtaClick = (item: AnnouncementItem) => {
    if (isPreview) return;
    trackAnnouncementEvent(item.id, "CTA_CLICK");
    setAnnouncementAttribution(item.id);
  };

  if (!current) {
    return null;
  }

  const theme = CATEGORY_THEMES[current.category] || CATEGORY_THEMES["General Update"];
  const IconComp = ICON_COMPONENTS[current.icon];
  const hasCta = Boolean(current.ctaUrl && sanitizeSafeCtaUrl(current.ctaUrl).url);
  const tickerDuration = TICKER_SPEED_SECONDS[current.scrollSpeed || "normal"];
  const tier = derivePriorityLevel(current.priority, current.priorityLevel);
  const isCritical = tier === "Critical";
  const isHighPriority = tier === "High" || isCritical || theme.isProminent;

  const expiresMs = current.expiresAt ? new Date(current.expiresAt).getTime() : NaN;
  const remainingMs =
    current.countdownEnabled && Number.isFinite(expiresMs) ? expiresMs - nowMs : 0;
  const countdownText =
    current.countdownEnabled && remainingMs > 0 ? formatCountdownRemaining(remainingMs) : "";

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Live announcements and promotions"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      className="w-full max-w-2xl mb-6 pointer-events-auto relative z-20"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: -12, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.985 }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className={`group relative rounded-2xl sm:rounded-full border backdrop-blur-xl overflow-hidden transition-colors duration-300 ${
            isCritical
              ? "border-amber-400/70 shadow-[0_10px_36px_-8px_rgba(245,158,11,0.38)]"
              : theme.borderGlow
          }`}
          style={{ background: theme.surfaceGradient }}
        >
          {/* Subtle animated light-streak shimmer */}
          <span
            aria-hidden="true"
            className="announcement-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.11] to-transparent"
          />

          {/* Top hairline highlight */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent ${
              isCritical ? "via-amber-300/70" : "via-[#00C8FF]/55"
            } to-transparent`}
          />

          <div className="relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-3 py-2 sm:px-3.5 sm:py-1.5">
            {/* Left indicator + Category Pill */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span
                  className={`announcement-dot-ring absolute inline-flex h-full w-full rounded-full ${theme.ringColor}`}
                />
                <span className={`relative inline-flex rounded-full h-2 w-2 ${theme.dotColor}`} />
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono-tech uppercase tracking-[0.14em] whitespace-nowrap ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
              >
                {IconComp ? <IconComp className="w-3 h-3 shrink-0" aria-hidden="true" /> : null}
                <span>{isCritical ? `Critical · ${current.category}` : current.category}</span>
              </span>
            </div>

            {/* Center Announcement Text */}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              aria-label={`${current.title}. Click to ${expanded ? "collapse" : "expand"} details`}
              className="flex-1 min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#00C8FF] rounded-lg px-1 py-0.5"
            >
              {current.scrollingEnabled ? (
                <div
                  className="announcement-ticker-container overflow-hidden whitespace-nowrap w-full"
                  style={
                    {
                      "--ticker-duration": tickerDuration,
                      maskImage:
                        "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
                      WebkitMaskImage:
                        "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
                    } as React.CSSProperties
                  }
                >
                  <div className="announcement-ticker-track items-center gap-8 text-xs">
                    {[0, 1].map((dup) => (
                      <span key={dup} className="inline-flex items-center gap-2.5 pr-8">
                        <span className="font-semibold text-white">{current.title}</span>
                        <span className="text-[#00C8FF]" aria-hidden="true">
                          •
                        </span>
                        <span className="text-[#C8D1DC]">{current.message}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap sm:flex-nowrap items-baseline gap-x-2 gap-y-0.5 text-xs leading-snug">
                  <span
                    className={`font-semibold truncate max-w-full ${
                      isHighPriority ? "text-white" : "text-white/95"
                    }`}
                  >
                    {current.title}
                  </span>
                  <span className="hidden md:inline text-[#C8D1DC] truncate">{current.message}</span>
                </div>
              )}
            </button>

            {/* Live Countdown + Right Controls */}
            <div className="flex items-center gap-1.5 shrink-0 ml-auto flex-wrap justify-end">
              {countdownText ? (
                <span
                  aria-label={`${current.countdownLabel} ${countdownText}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#080D16]/85 border border-[#00C8FF]/35 text-[10px] font-mono-tech text-[#00C8FF] tabular-nums whitespace-nowrap"
                >
                  <Clock className="w-2.5 h-2.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline text-[#C8D1DC]">{current.countdownLabel}</span>
                  <span className="font-semibold text-white">{countdownText}</span>
                </span>
              ) : null}

              {hasCta ? (
                <CtaButton
                  ctaText={current.ctaText}
                  ctaUrl={current.ctaUrl}
                  ctaStyle={theme.ctaStyle}
                  compact
                  onNavigate={() => handleCtaClick(current)}
                />
              ) : null}

              {visibleAnnouncements.length > 1 ? (
                <div className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-white/[0.05] border border-white/10 px-1 py-0.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIdx(
                        (idx) => (idx - 1 + visibleAnnouncements.length) % visibleAnnouncements.length
                      )
                    }
                    aria-label="Previous announcement"
                    className="p-0.5 text-[#C8D1DC] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                  <span className="text-[10px] font-mono-tech text-[#C8D1DC] tabular-nums px-1">
                    {safeIdx + 1}/{visibleAnnouncements.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIdx((idx) => (idx + 1) % visibleAnnouncements.length)}
                    aria-label="Next announcement"
                    className="p-0.5 text-[#C8D1DC] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                aria-label={expanded ? "Collapse announcement details" : "Expand announcement details"}
                className="p-1.5 rounded-full text-[#C8D1DC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    expanded ? "rotate-180 text-[#00C8FF]" : ""
                  }`}
                />
              </button>

              {current.dismissible && !isPreview ? (
                <button
                  type="button"
                  onClick={() => handleDismiss(current)}
                  aria-label="Dismiss announcement"
                  title={isCritical ? "Dismiss for this session" : "Dismiss"}
                  className="p-1.5 rounded-full text-[#C8D1DC] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Multi-announcement progress indicator along bottom edge */}
          {visibleAnnouncements.length > 1 && !paused && !expanded ? (
            <div className="h-[2px] w-full bg-white/[0.04] overflow-hidden" aria-hidden="true">
              <motion.div
                key={`${current.id}-${safeIdx}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: Math.max(3, Math.min(60, current.displayDurationSec || 7)),
                  ease: "linear",
                }}
                className={`h-full w-full origin-left bg-gradient-to-r ${theme.progressBar}`}
              />
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      {/* Expandable Full Details Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={`mt-2 rounded-2xl border p-4 backdrop-blur-2xl shadow-2xl ${theme.borderGlow}`}
            style={{ background: "rgba(8, 13, 22, 0.96)" }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-mono-tech uppercase tracking-[0.14em] ${theme.badgeBg} ${theme.badgeText} ${theme.badgeBorder}`}
                  >
                    {IconComp ? <IconComp className="w-3 h-3" aria-hidden="true" /> : null}
                    {current.category}
                  </span>
                  {tier !== "Normal" ? (
                    <span
                      className={`text-[10px] font-mono-tech uppercase tracking-wider ${
                        isCritical ? "text-amber-300" : "text-[#00C8FF]"
                      }`}
                    >
                      {tier} Priority
                    </span>
                  ) : null}
                  {countdownText ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5 border border-[#00C8FF]/30 text-[10px] font-mono-tech text-[#00C8FF] tabular-nums">
                      <Clock className="w-2.5 h-2.5" aria-hidden="true" />
                      {current.countdownLabel} {countdownText}
                    </span>
                  ) : null}
                </div>
                <h2 className="text-sm sm:text-base font-semibold text-white leading-snug">
                  {current.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#C8D1DC] leading-relaxed">
                  {current.message}
                </p>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {hasCta ? (
                  <CtaButton
                    ctaText={current.ctaText}
                    ctaUrl={current.ctaUrl}
                    ctaStyle={theme.ctaStyle}
                    onNavigate={() => handleCtaClick(current)}
                  />
                ) : null}
                {visibleAnnouncements.length > 1 ? (
                  <div className="inline-flex items-center gap-1">
                    {visibleAnnouncements.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-label={`View announcement ${idx + 1}: ${item.title}`}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === safeIdx
                            ? "w-5 bg-[#00C8FF]"
                            : "w-2 bg-white/25 hover:bg-white/45"
                        }`}
                      />
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                {current.dismissible && !isPreview ? (
                  <button
                    type="button"
                    onClick={() => handleDismiss(current)}
                    className="px-3 py-1.5 rounded-full text-[11px] font-mono-tech text-[#C8D1DC] hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                  >
                    {isCritical ? "Dismiss for Session" : "Dismiss"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  className="px-3 py-1.5 rounded-full text-[11px] font-mono-tech text-[#00C8FF] hover:text-white bg-[#087CFF]/15 hover:bg-[#087CFF]/25 border border-[#087CFF]/35 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
