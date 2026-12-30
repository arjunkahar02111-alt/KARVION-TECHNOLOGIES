"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Calendar,
  Clock,
  Gift,
  Megaphone,
  Rocket,
  ShieldAlert,
  Sparkles,
  Tag,
  Wrench,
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

interface CategoryAccent {
  tagColor: string;
  dotColor: string;
  ctaColor: string;
}

const CATEGORY_ACCENTS: Record<AnnouncementCategory, CategoryAccent> = {
  "Special Offer": {
    tagColor: "text-[#a8c6e5]",
    dotColor: "bg-emerald-400",
    ctaColor: "text-[#89AACC] hover:text-white",
  },
  "Limited-Time Deal": {
    tagColor: "text-cyan-300",
    dotColor: "bg-cyan-400",
    ctaColor: "text-cyan-300 hover:text-white",
  },
  "New Service": {
    tagColor: "text-[#89AACC]",
    dotColor: "bg-emerald-400",
    ctaColor: "text-[#a8c6e5] hover:text-white",
  },
  "Important Notice": {
    tagColor: "text-amber-300",
    dotColor: "bg-amber-400",
    ctaColor: "text-amber-300 hover:text-white",
  },
  Maintenance: {
    tagColor: "text-amber-200",
    dotColor: "bg-amber-400",
    ctaColor: "text-amber-200 hover:text-white",
  },
  "Company News": {
    tagColor: "text-[#89AACC]",
    dotColor: "bg-[#89AACC]",
    ctaColor: "text-[#a8c6e5] hover:text-white",
  },
  "General Update": {
    tagColor: "text-neutral-300",
    dotColor: "bg-emerald-400",
    ctaColor: "text-[#89AACC] hover:text-white",
  },
  "Custom Announcement": {
    tagColor: "text-[#a8c6e5]",
    dotColor: "bg-[#89AACC]",
    ctaColor: "text-[#89AACC] hover:text-white",
  },
};

const BASE_SECONDS_PER_LOOP: Record<AnnouncementScrollSpeed, number> = {
  slow: 46,
  normal: 32,
  fast: 20,
};

function InlineCta({
  ctaText,
  ctaUrl,
  colorClass,
  onNavigate,
}: {
  ctaText: string;
  ctaUrl: string;
  colorClass: string;
  onNavigate?: () => void;
}) {
  const checked = sanitizeSafeCtaUrl(ctaUrl);
  if (!checked.ok || !checked.url) return null;
  const cleanLabel = (ctaText.trim() || "Explore").replace(/\s*[→↗]+$/g, "").trim();
  const external = isExternalCtaUrl(checked.url);
  const cls = `group/cta inline-flex items-center gap-1 text-xs font-medium tracking-wide transition-colors duration-200 py-0.5 px-1 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#89AACC] ${colorClass}`;

  const inner = (
    <>
      <span className="underline decoration-white/20 underline-offset-4 group-hover/cta:decoration-[#89AACC]/80 transition-colors">
        {cleanLabel}
      </span>
      <ArrowRight
        className="w-3 h-3 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5"
        aria-hidden="true"
      />
    </>
  );

  if (external) {
    return (
      <a href={checked.url} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={checked.url} onClick={onNavigate} className={cls}>
      {inner}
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
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [nowMs, setNowMs] = useState<number>(0);
  const [hasSyncedServer, setHasSyncedServer] = useState(isPreview);
  const trackedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  useEffect(() => {
    if (isPreview && previewItems) {
      setAnnouncements(sortAnnouncementsForDisplay(previewItems));
    }
  }, [isPreview, previewItems]);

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
        setHasSyncedServer(true);
      }
    } catch {
      // Fail silently on transient network errors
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
              setHasSyncedServer(true);
            }
          } catch {
            // ignore malformed event data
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

  // Filter active announcements + enforce Critical override
  const visibleAnnouncements = useMemo(() => {
    if (isPreview) return announcements;
    const activeItems = announcements.filter((item) => isAnnouncementActiveAt(item, nowMs));
    const criticalOnes = activeItems.filter(
      (item) => derivePriorityLevel(item.priority, item.priorityLevel) === "Critical"
    );
    return criticalOnes.length > 0 ? criticalOnes : activeItems;
  }, [announcements, isPreview, nowMs]);

  const hasAnyCountdown = useMemo(
    () => visibleAnnouncements.some((item) => item.countdownEnabled && Boolean(item.expiresAt)),
    [visibleAnnouncements]
  );

  // Authoritative server-synced ticker clock
  useEffect(() => {
    if (visibleAnnouncements.length === 0) return;
    const intervalMs = hasAnyCountdown ? 1000 : 2500;
    const id = window.setInterval(() => {
      setNowMs(Date.now() + clockOffsetMs);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [clockOffsetMs, hasAnyCountdown, visibleAnnouncements.length]);

  // Deduplicated impression tracking for active displayed announcements after server sync
  useEffect(() => {
    if (isPreview || !hasSyncedServer || visibleAnnouncements.length === 0) return;
    for (const item of visibleAnnouncements) {
      if (!trackedIdsRef.current.has(item.id)) {
        trackedIdsRef.current.add(item.id);
        trackAnnouncementEvent(item.id, "IMPRESSION");
      }
    }
  }, [hasSyncedServer, isPreview, visibleAnnouncements]);

  const handleCtaClick = (item: AnnouncementItem) => {
    if (isPreview) return;
    trackAnnouncementEvent(item.id, "CTA_CLICK");
    setAnnouncementAttribution(item.id);
  };

  if (visibleAnnouncements.length === 0) {
    return null;
  }

  const primary = visibleAnnouncements[0];
  const hasCritical = visibleAnnouncements.some(
    (item) => derivePriorityLevel(item.priority, item.priorityLevel) === "Critical"
  );

  // Repeat item group inside each half so ultra-wide screens have zero empty gaps
  const repeatsPerHalf = Math.max(2, Math.ceil(6 / visibleAnnouncements.length));
  const speedBase = BASE_SECONDS_PER_LOOP[primary.scrollSpeed || "normal"];
  const loopDurationSec = Math.max(
    18,
    Math.round(speedBase * (Math.max(2, visibleAnnouncements.length * repeatsPerHalf) / 6))
  );

  const renderItemGroup = (halfIndex: number) =>
    Array.from({ length: repeatsPerHalf }).map((_, repIdx) =>
      visibleAnnouncements.map((item) => {
        const accent = CATEGORY_ACCENTS[item.category] || CATEGORY_ACCENTS["General Update"];
        const IconComp = ICON_COMPONENTS[item.icon];
        const tier = derivePriorityLevel(item.priority, item.priorityLevel);
        const isCriticalItem = tier === "Critical";
        const hasCta = Boolean(item.ctaUrl && sanitizeSafeCtaUrl(item.ctaUrl).url);
        const expiresMs = item.expiresAt ? new Date(item.expiresAt).getTime() : NaN;
        const remainingMs =
          item.countdownEnabled && Number.isFinite(expiresMs) ? expiresMs - nowMs : 0;
        const countdownText =
          item.countdownEnabled && remainingMs > 0 ? formatCountdownRemaining(remainingMs) : "";

        return (
          <div
            key={`${halfIndex}-${repIdx}-${item.id}`}
            className="inline-flex items-center gap-3 shrink-0 px-4 sm:px-6"
          >
            {/* Status pulse dot */}
            <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
              <span
                className={`karvion-dot-pulse absolute inline-flex h-full w-full rounded-full ${accent.dotColor}`}
              />
              <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${accent.dotColor}`} />
            </span>

            {/* Optional Icon + Category Label */}
            <span
              className={`inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-[0.18em] font-semibold whitespace-nowrap ${accent.tagColor}`}
            >
              {IconComp ? <IconComp className="w-3 h-3 shrink-0" aria-hidden="true" /> : null}
              <span>{isCriticalItem ? `CRITICAL · ${item.category}` : item.category}</span>
            </span>

            <span className="text-white/30 text-xs" aria-hidden="true">
              —
            </span>

            {/* Title & Message */}
            <span className="text-xs sm:text-[13px] font-body whitespace-nowrap">
              <strong className="font-medium text-white">{item.title}</strong>
              {item.message ? (
                <span className="text-neutral-300 font-light ml-2">{item.message}</span>
              ) : null}
            </span>

            {/* Live Server-Synced Countdown */}
            {countdownText ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-[10px] font-mono-tech text-[#a8c6e5] tabular-nums whitespace-nowrap">
                <Clock className="w-2.5 h-2.5 text-[#89AACC] shrink-0" aria-hidden="true" />
                <span className="text-neutral-400">{item.countdownLabel}</span>
                <span className="text-white font-medium">{countdownText}</span>
              </span>
            ) : null}

            {/* Small Optional Inline CTA */}
            {hasCta ? (
              <InlineCta
                ctaText={item.ctaText}
                ctaUrl={item.ctaUrl}
                colorClass={accent.ctaColor}
                onNavigate={() => handleCtaClick(item)}
              />
            ) : null}

            {/* Subtle Separator */}
            <span className="text-[10px] font-mono-tech text-neutral-400 pl-3" aria-hidden="true">
              ·
            </span>
          </div>
        );
      })
    );

  return (
    <AnimatePresence>
      <motion.section
        key={hasCritical ? "critical-ticker" : "standard-ticker"}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Live announcements ticker"
        aria-live="polite"
        className="karvion-ticker-root relative w-full overflow-hidden bg-[#0a0a0a]/90 backdrop-blur-xl select-none"
      >
        <style>{`
          @keyframes karvion-marquee {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          @keyframes karvion-beam-ltr {
            0% { transform: translateX(-100%); opacity: 0; }
            15% { opacity: 1; }
            85% { opacity: 1; }
            100% { transform: translateX(460%); opacity: 0; }
          }
          @keyframes karvion-beam-rtl {
            0% { transform: translateX(460%); opacity: 0; }
            15% { opacity: 1; }
            85% { opacity: 1; }
            100% { transform: translateX(-100%); opacity: 0; }
          }
          @keyframes karvion-sheen-pan {
            0% { transform: translateX(-120%) skewX(-18deg); opacity: 0; }
            25% { opacity: 0.55; }
            55% { transform: translateX(340%) skewX(-18deg); opacity: 0; }
            100% { transform: translateX(340%) skewX(-18deg); opacity: 0; }
          }
          @keyframes karvion-dot-ring {
            0% { transform: scale(1); opacity: 0.75; }
            75% { transform: scale(2.4); opacity: 0; }
            100% { transform: scale(2.4); opacity: 0; }
          }
          .karvion-ticker-track {
            display: flex;
            width: max-content;
            animation: karvion-marquee var(--karvion-ticker-duration, 32s) linear infinite;
            will-change: transform;
          }
          .karvion-ticker-root:hover .karvion-ticker-track,
          .karvion-ticker-root:focus-within .karvion-ticker-track {
            animation-play-state: paused;
          }
          .karvion-border-beam-top {
            animation: karvion-beam-ltr 4.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
            will-change: transform, opacity;
          }
          .karvion-border-beam-bottom {
            animation: karvion-beam-rtl 5.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
            will-change: transform, opacity;
          }
          .karvion-ticker-sheen {
            animation: karvion-sheen-pan 6.5s ease-in-out infinite;
            will-change: transform, opacity;
          }
          .karvion-dot-pulse {
            animation: karvion-dot-ring 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
            will-change: transform, opacity;
          }
          @media (prefers-reduced-motion: reduce) {
            .karvion-ticker-track,
            .karvion-border-beam-top,
            .karvion-border-beam-bottom,
            .karvion-ticker-sheen,
            .karvion-dot-pulse {
              animation: none !important;
            }
            .karvion-ticker-track {
              width: 100%;
              flex-wrap: wrap;
              justify-content: center;
              row-gap: 0.35rem;
            }
            .karvion-ticker-dup {
              display: none !important;
            }
          }
        `}</style>

        {/* Subtle Top & Bottom Obsidian Gradient Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: hasCritical
              ? "linear-gradient(90deg, rgba(245,158,11,0.06) 0%, rgba(137,170,204,0.08) 50%, rgba(245,158,11,0.06) 100%)"
              : "linear-gradient(90deg, rgba(78,133,191,0.06) 0%, rgba(137,170,204,0.09) 35%, rgba(52,211,153,0.06) 70%, rgba(78,133,191,0.06) 100%)",
          }}
        />

        {/* Ambient Light Sheen Sweep */}
        <span
          aria-hidden="true"
          className="karvion-ticker-sheen pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"
        />

        {/* Top Animated Hairline Border */}
        <div className="relative w-full h-[1px] bg-white/10 overflow-hidden" aria-hidden="true">
          <div
            className="karvion-border-beam-top h-full w-[28%]"
            style={{
              background: hasCritical
                ? "linear-gradient(90deg, transparent, #fbbf24, #89aacc, #fbbf24, transparent)"
                : "linear-gradient(90deg, transparent, #4e85bf, #89aacc, #34d399, transparent)",
              boxShadow: hasCritical
                ? "0 0 8px rgba(251, 191, 36, 0.35)"
                : "0 0 8px rgba(137, 170, 204, 0.38)",
            }}
          />
        </div>

        {/* Continuous Edge-to-Edge Horizontal Marquee */}
        <div
          className="relative z-10 w-full py-2 overflow-hidden"
          style={
            {
              "--karvion-ticker-duration": `${loopDurationSec}s`,
              maskImage:
                "linear-gradient(to right, transparent, black 2.5%, black 97.5%, transparent)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent, black 2.5%, black 97.5%, transparent)",
            } as React.CSSProperties
          }
        >
          <div className="karvion-ticker-track items-center">
            <div className="flex items-center shrink-0">{renderItemGroup(0)}</div>
            <div className="karvion-ticker-dup flex items-center shrink-0" aria-hidden="true">
              {renderItemGroup(1)}
            </div>
          </div>
        </div>

        {/* Bottom Animated Hairline Border */}
        <div className="relative w-full h-[1px] bg-white/10 overflow-hidden" aria-hidden="true">
          <div
            className="karvion-border-beam-bottom h-full w-[28%]"
            style={{
              background: hasCritical
                ? "linear-gradient(90deg, transparent, #89aacc, #fbbf24, #89aacc, transparent)"
                : "linear-gradient(90deg, transparent, #34d399, #06b6d4, #89aacc, transparent)",
              boxShadow: hasCritical
                ? "0 0 8px rgba(251, 191, 36, 0.3)"
                : "0 0 8px rgba(52, 211, 153, 0.3)",
            }}
          />
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
