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
  Pause,
  Radio,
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
  pillBg: string;
  pillBorder: string;
  dotColor: string;
  ctaCls: string;
}

const CATEGORY_ACCENTS: Record<AnnouncementCategory, CategoryAccent> = {
  "Special Offer": {
    tagColor: "text-sky-200",
    pillBg: "bg-sky-400/[0.11]",
    pillBorder: "border-sky-400/30",
    dotColor: "bg-emerald-400",
    ctaCls:
      "border-sky-400/35 bg-sky-400/[0.11] text-sky-200 hover:bg-sky-400/[0.22] hover:border-sky-300/60 hover:text-white",
  },
  "Limited-Time Deal": {
    tagColor: "text-cyan-200",
    pillBg: "bg-cyan-400/[0.11]",
    pillBorder: "border-cyan-400/30",
    dotColor: "bg-cyan-400",
    ctaCls:
      "border-cyan-400/35 bg-cyan-400/[0.11] text-cyan-200 hover:bg-cyan-400/[0.22] hover:border-cyan-300/60 hover:text-white",
  },
  "New Service": {
    tagColor: "text-sky-200",
    pillBg: "bg-sky-500/[0.12]",
    pillBorder: "border-sky-400/30",
    dotColor: "bg-emerald-400",
    ctaCls:
      "border-sky-400/35 bg-sky-400/[0.12] text-sky-200 hover:bg-sky-400/[0.24] hover:border-sky-300/60 hover:text-white",
  },
  "Important Notice": {
    tagColor: "text-amber-200",
    pillBg: "bg-amber-400/[0.12]",
    pillBorder: "border-amber-400/35",
    dotColor: "bg-amber-400",
    ctaCls:
      "border-amber-400/40 bg-amber-400/[0.12] text-amber-200 hover:bg-amber-400/[0.24] hover:border-amber-300/60 hover:text-white",
  },
  Maintenance: {
    tagColor: "text-amber-200",
    pillBg: "bg-amber-400/[0.12]",
    pillBorder: "border-amber-400/35",
    dotColor: "bg-amber-400",
    ctaCls:
      "border-amber-400/40 bg-amber-400/[0.12] text-amber-200 hover:bg-amber-400/[0.24] hover:border-amber-300/60 hover:text-white",
  },
  "Company News": {
    tagColor: "text-indigo-200",
    pillBg: "bg-indigo-400/[0.12]",
    pillBorder: "border-indigo-400/30",
    dotColor: "bg-sky-400",
    ctaCls:
      "border-indigo-400/35 bg-indigo-400/[0.12] text-indigo-200 hover:bg-indigo-400/[0.24] hover:border-indigo-300/60 hover:text-white",
  },
  "General Update": {
    tagColor: "text-slate-200",
    pillBg: "bg-white/[0.06]",
    pillBorder: "border-white/[0.16]",
    dotColor: "bg-emerald-400",
    ctaCls:
      "border-sky-400/30 bg-sky-400/[0.09] text-sky-200 hover:bg-sky-400/[0.2] hover:border-sky-300/55 hover:text-white",
  },
  "Custom Announcement": {
    tagColor: "text-sky-200",
    pillBg: "bg-sky-400/[0.11]",
    pillBorder: "border-sky-400/30",
    dotColor: "bg-sky-400",
    ctaCls:
      "border-sky-400/35 bg-sky-400/[0.11] text-sky-200 hover:bg-sky-400/[0.22] hover:border-sky-300/60 hover:text-white",
  },
};

/**
 * Calibrated for calm, effortless readability across 6 repeated items per half:
 * slow ≈ 19.7s/pass, normal ≈ 14.0s/pass, fast ≈ 9.3s/pass.
 */
const BASE_SECONDS_PER_LOOP: Record<AnnouncementScrollSpeed, number> = {
  slow: 118,
  normal: 84,
  fast: 56,
};

function InlineCta({
  ctaText,
  ctaUrl,
  ctaClass,
  isPreview,
  onNavigate,
}: {
  ctaText: string;
  ctaUrl: string;
  ctaClass: string;
  isPreview?: boolean;
  onNavigate?: () => void;
}) {
  const checked = sanitizeSafeCtaUrl(ctaUrl);
  if (!checked.ok || !checked.url) return null;
  const cleanLabel = (ctaText.trim() || "Explore").replace(/\s*[→↗]+$/g, "").trim();
  const external = isExternalCtaUrl(checked.url);
  const cls = `group/cta relative inline-flex items-center gap-1.5 overflow-hidden rounded-full border px-2.5 py-[3px] text-[11px] font-medium tracking-wide whitespace-nowrap transition-all duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400 ${ctaClass}`;

  const inner = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-500 ease-out group-hover/cta:translate-x-full"
      />
      <span className="relative">{cleanLabel}</span>
      <ArrowRight
        className="relative w-3 h-3 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5"
        aria-hidden="true"
      />
    </>
  );

  if (isPreview) {
    return (
      <span className={`${cls} cursor-default`} title={`Preview CTA → ${checked.url}`}>
        {inner}
      </span>
    );
  }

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
  forceMobile = false,
}: {
  initialAnnouncements: AnnouncementItem[];
  previewItems?: AnnouncementItem[];
  forceMobile?: boolean;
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
    46,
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
            className={`inline-flex items-center gap-3 shrink-0 ${forceMobile ? "px-3.5" : "px-4 sm:px-7"}`}
          >
            {/* Frosted Category Capsule */}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-[10px] font-mono-tech uppercase tracking-[0.14em] font-semibold whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${accent.pillBg} ${accent.pillBorder} ${accent.tagColor}`}
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                <span
                  className={`karvion-dot-pulse absolute inline-flex h-full w-full rounded-full ${accent.dotColor}`}
                />
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${accent.dotColor}`} />
              </span>
              {IconComp ? <IconComp className="w-3 h-3 shrink-0 opacity-90" aria-hidden="true" /> : null}
              <span>{isCriticalItem ? `CRITICAL · ${item.category}` : item.category}</span>
            </span>

            {/* Title & Message */}
            <span className={`${forceMobile ? "text-[12px]" : "text-xs sm:text-[13px]"} font-body whitespace-nowrap tracking-[0.005em]`}>
              <strong className="font-tech font-semibold text-white">{item.title}</strong>
              {item.message ? (
                <span className="text-slate-300/90 font-normal ml-2">{item.message}</span>
              ) : null}
            </span>

            {/* Live Server-Synced Countdown */}
            {countdownText ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-[3px] rounded-full bg-[#0b1424]/90 border border-sky-400/25 text-[10px] font-mono-tech text-sky-200 tabular-nums whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <Clock className="w-2.5 h-2.5 text-sky-300 shrink-0" aria-hidden="true" />
                <span className="text-slate-400">{item.countdownLabel}</span>
                <span className="text-white font-semibold">{countdownText}</span>
              </span>
            ) : null}

            {/* Luminous Pill Inline CTA */}
            {hasCta ? (
              <InlineCta
                ctaText={item.ctaText}
                ctaUrl={item.ctaUrl}
                ctaClass={accent.ctaCls}
                isPreview={isPreview}
                onNavigate={() => handleCtaClick(item)}
              />
            ) : null}

            {/* Subtle Geometric Diamond Separator */}
            <span
              aria-hidden="true"
              className="mx-1 h-1 w-1 rotate-45 rounded-[1px] bg-sky-400/35 shrink-0"
            />
          </div>
        );
      })
    );

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={hasCritical ? "critical-ticker" : "standard-ticker"}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Live announcements ticker"
        aria-live="polite"
        className="karvion-ticker-root group/ticker relative w-full overflow-hidden bg-[#05080f]/95 backdrop-blur-xl select-none"
      >
        <style>{`
          @keyframes karvion-marquee {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          @keyframes karvion-beam-ltr {
            0% { transform: translate3d(-100%, 0, 0); opacity: 0; }
            16% { opacity: 0.95; }
            84% { opacity: 0.95; }
            100% { transform: translate3d(460%, 0, 0); opacity: 0; }
          }
          @keyframes karvion-beam-rtl {
            0% { transform: translate3d(460%, 0, 0); opacity: 0; }
            16% { opacity: 0.9; }
            84% { opacity: 0.9; }
            100% { transform: translate3d(-100%, 0, 0); opacity: 0; }
          }
          @keyframes karvion-sheen-pan {
            0% { transform: translate3d(-140%, 0, 0) skewX(-18deg); opacity: 0; }
            20% { opacity: 0.45; }
            48% { transform: translate3d(380%, 0, 0) skewX(-18deg); opacity: 0; }
            100% { transform: translate3d(380%, 0, 0) skewX(-18deg); opacity: 0; }
          }
          @keyframes karvion-dot-ring {
            0% { transform: scale(1); opacity: 0.72; }
            72% { transform: scale(2.45); opacity: 0; }
            100% { transform: scale(2.45); opacity: 0; }
          }
          .karvion-ticker-track {
            display: flex;
            width: max-content;
            animation: karvion-marquee var(--karvion-ticker-duration, 84s) linear infinite;
            will-change: transform;
          }
          .karvion-ticker-root:hover .karvion-ticker-track,
          .karvion-ticker-root:focus-within .karvion-ticker-track {
            animation-play-state: paused;
          }
          .karvion-border-beam-top {
            animation: karvion-beam-ltr 8.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
            will-change: transform, opacity;
          }
          .karvion-border-beam-bottom {
            animation: karvion-beam-rtl 10.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
            will-change: transform, opacity;
          }
          .karvion-ticker-sheen {
            animation: karvion-sheen-pan 11.5s ease-in-out infinite;
            will-change: transform, opacity;
          }
          .karvion-dot-pulse {
            animation: karvion-dot-ring 3.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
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

        {/* Subtle Atmospheric Obsidian Gradient Wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-80 transition-opacity duration-500 group-hover/ticker:opacity-100"
          style={{
            background: hasCritical
              ? "linear-gradient(90deg, rgba(245,158,11,0.09) 0%, rgba(15,23,42,0.12) 48%, rgba(245,158,11,0.08) 100%)"
              : "linear-gradient(90deg, rgba(56,189,248,0.08) 0%, rgba(99,102,241,0.07) 40%, rgba(16,185,129,0.06) 72%, rgba(56,189,248,0.08) 100%)",
          }}
        />

        {/* Ambient Light Sheen Sweep */}
        <span
          aria-hidden="true"
          className="karvion-ticker-sheen pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent"
        />

        {/* Top Specular Animated Hairline Border */}
        <div className="relative w-full h-[1px] bg-white/[0.09] overflow-hidden" aria-hidden="true">
          <div
            className="karvion-border-beam-top h-full w-[26%]"
            style={{
              background: hasCritical
                ? "linear-gradient(90deg, transparent, #f59e0b, #fde68a, #f97316, transparent)"
                : "linear-gradient(90deg, transparent, #38bdf8, #a5b4fc, #34d399, transparent)",
              boxShadow: hasCritical
                ? "0 0 10px rgba(251, 191, 36, 0.45)"
                : "0 0 10px rgba(56, 189, 248, 0.45)",
            }}
          />
        </div>

        {/* Main Ticker Row with Optional Pinned Left Broadcast Rail & Hover Pause Chip */}
        <div className="relative z-10 flex items-center w-full">
          {!forceMobile ? (
            <div
              className={`hidden sm:flex items-center gap-2 pl-4 pr-3.5 py-2 shrink-0 border-r z-20 ${
                hasCritical
                  ? "bg-[#09070a]/95 border-amber-400/20 text-amber-300"
                  : "bg-[#05080f]/95 border-white/[0.09] text-sky-300"
              }`}
              aria-hidden="true"
            >
              <Radio className="w-3 h-3 shrink-0" />
              <span className="text-[10px] font-mono-tech font-semibold uppercase tracking-[0.2em] whitespace-nowrap">
                {hasCritical ? "Critical" : "Live"}
              </span>
            </div>
          ) : null}

          {/* Continuous Edge-to-Edge Horizontal Marquee */}
          <div
            className={`relative flex-1 min-w-0 ${forceMobile ? "py-2" : "py-2.5"} overflow-hidden`}
            style={
              {
                "--karvion-ticker-duration": `${loopDurationSec}s`,
                maskImage:
                  "linear-gradient(to right, transparent, black 3%, black 97%, transparent)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent, black 3%, black 97%, transparent)",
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

          {/* Subtle Hover-Pause Indicator (Desktop Only) */}
          {!forceMobile ? (
            <div
              aria-hidden="true"
              className="hidden sm:flex items-center pr-3.5 pl-6 absolute right-0 inset-y-0 z-20 pointer-events-none opacity-0 group-hover/ticker:opacity-100 transition-opacity duration-300 bg-gradient-to-l from-[#05080f] via-[#05080f]/90 to-transparent"
            >
              <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.14] bg-[#0b1220]/95 px-2 py-0.5 text-[9.5px] font-mono-tech uppercase tracking-[0.14em] text-slate-300">
                <Pause className="w-2.5 h-2.5 text-sky-300" />
                Paused
              </span>
            </div>
          ) : null}
        </div>

        {/* Bottom Specular Animated Hairline Border */}
        <div className="relative w-full h-[1px] bg-white/[0.09] overflow-hidden" aria-hidden="true">
          <div
            className="karvion-border-beam-bottom h-full w-[26%]"
            style={{
              background: hasCritical
                ? "linear-gradient(90deg, transparent, #fde68a, #f59e0b, #fb923c, transparent)"
                : "linear-gradient(90deg, transparent, #34d399, #38bdf8, #818cf8, transparent)",
              boxShadow: hasCritical
                ? "0 0 10px rgba(251, 191, 36, 0.4)"
                : "0 0 10px rgba(52, 211, 153, 0.4)",
            }}
          />
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
