"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  Calendar,
  Clock,
  Gift,
  Megaphone,
  Rocket,
  ShieldAlert,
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
  sparkles: Bell,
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
    tagColor: "text-[#93c5fd]",
    dotColor: "bg-emerald-400",
    ctaColor: "text-[#93c5fd] hover:text-white",
  },
  "Limited-Time Deal": {
    tagColor: "text-sky-300",
    dotColor: "bg-sky-400",
    ctaColor: "text-sky-300 hover:text-white",
  },
  "New Service": {
    tagColor: "text-[#93c5fd]",
    dotColor: "bg-emerald-400",
    ctaColor: "text-[#93c5fd] hover:text-white",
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
    tagColor: "text-[#93c5fd]",
    dotColor: "bg-[#93c5fd]",
    ctaColor: "text-[#93c5fd] hover:text-white",
  },
  "General Update": {
    tagColor: "text-neutral-300",
    dotColor: "bg-emerald-400",
    ctaColor: "text-[#93c5fd] hover:text-white",
  },
  "Custom Announcement": {
    tagColor: "text-[#93c5fd]",
    dotColor: "bg-[#93c5fd]",
    ctaColor: "text-[#93c5fd] hover:text-white",
  },
};

const BASE_SECONDS_PER_LOOP: Record<AnnouncementScrollSpeed, number> = {
  slow: 46,
  normal: 34,
  fast: 22,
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
  const cleanLabel = (ctaText.trim() || "Learn more").replace(/\s*[→↗]+$/g, "").trim();
  const external = isExternalCtaUrl(checked.url);
  const cls = `inline-flex items-center gap-1 text-xs font-medium transition-colors py-0.5 px-1 rounded focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#60a5fa] ${colorClass}`;

  const inner = (
    <>
      <span className="underline decoration-white/25 underline-offset-4">{cleanLabel}</span>
      <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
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
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [hasSyncedServer, setHasSyncedServer] = useState(isPreview);
  const trackedIdsRef = useRef<Set<string>>(new Set());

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

  useEffect(() => {
    if (visibleAnnouncements.length === 0) return;
    const intervalMs = hasAnyCountdown ? 1000 : 2500;
    const id = window.setInterval(() => {
      setNowMs(Date.now() + clockOffsetMs);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [clockOffsetMs, hasAnyCountdown, visibleAnnouncements.length]);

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
  const singleMode = visibleAnnouncements.length === 1;
  const repeatsPerHalf = Math.max(2, Math.ceil(6 / visibleAnnouncements.length));
  const speedBase = BASE_SECONDS_PER_LOOP[primary.scrollSpeed || "normal"];
  const loopDurationSec = Math.max(
    18,
    Math.round(speedBase * (Math.max(2, visibleAnnouncements.length * repeatsPerHalf) / 6))
  );

  const renderSingleItem = (item: AnnouncementItem, keyPrefix = "") => {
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
        key={`${keyPrefix}${item.id}`}
        className="inline-flex items-center gap-3 shrink-0 px-4 sm:px-6"
      >
        <span className={`w-1.5 h-1.5 rounded-full ${accent.dotColor} shrink-0`} aria-hidden="true" />
        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider whitespace-nowrap ${accent.tagColor}`}
        >
          {IconComp ? <IconComp className="w-3 h-3 shrink-0" aria-hidden="true" /> : null}
          <span>{isCriticalItem ? `Important · ${item.category}` : item.category}</span>
        </span>
        <span className="text-white/25 text-xs" aria-hidden="true">·</span>
        <span className="text-xs font-body whitespace-nowrap">
          <strong className="font-medium text-white">{item.title}</strong>
          {item.message ? <span className="text-neutral-300 ml-2">{item.message}</span> : null}
        </span>
        {countdownText ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/[0.05] border border-white/10 text-[10px] font-mono-tech text-neutral-200 tabular-nums whitespace-nowrap">
            <Clock className="w-2.5 h-2.5 text-[#93c5fd] shrink-0" aria-hidden="true" />
            <span className="text-neutral-400">{item.countdownLabel}</span>
            <span className="text-white font-medium">{countdownText}</span>
          </span>
        ) : null}
        {hasCta ? (
          <InlineCta
            ctaText={item.ctaText}
            ctaUrl={item.ctaUrl}
            colorClass={accent.ctaColor}
            onNavigate={() => handleCtaClick(item)}
          />
        ) : null}
      </div>
    );
  };

  if (singleMode) {
    return (
      <section
        aria-label="Site announcement"
        aria-live="polite"
        className="w-full bg-[#111318] border-y border-white/10 py-2 px-4 text-center overflow-x-auto"
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-center">
          {renderSingleItem(primary, "single-")}
        </div>
      </section>
    );
  }

  const renderItemGroup = (halfIndex: number) =>
    Array.from({ length: repeatsPerHalf }).map((_, repIdx) =>
      visibleAnnouncements.map((item) => (
        <React.Fragment key={`${halfIndex}-${repIdx}-${item.id}`}>
          {renderSingleItem(item, `${halfIndex}-${repIdx}-`)}
          <span className="text-neutral-600 px-2" aria-hidden="true">|</span>
        </React.Fragment>
      ))
    );

  return (
    <section
      aria-label="Live announcements"
      aria-live="polite"
      className="karvion-ticker-root relative w-full overflow-hidden bg-[#111318] border-y border-white/10 select-none"
    >
      <style>{`
        @keyframes karvion-marquee {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .karvion-ticker-track {
          display: flex;
          width: max-content;
          animation: karvion-marquee var(--karvion-ticker-duration, 34s) linear infinite;
        }
        .karvion-ticker-root:hover .karvion-ticker-track,
        .karvion-ticker-root:focus-within .karvion-ticker-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .karvion-ticker-track {
            animation: none !important;
            width: 100%;
            flex-wrap: wrap;
            justify-content: center;
          }
          .karvion-ticker-dup {
            display: none !important;
          }
        }
      `}</style>
      <div
        className="w-full py-2 overflow-hidden"
        style={{ "--karvion-ticker-duration": `${loopDurationSec}s` } as React.CSSProperties}
      >
        <div className="karvion-ticker-track items-center">
          <div className="flex items-center shrink-0">{renderItemGroup(0)}</div>
          <div className="karvion-ticker-dup flex items-center shrink-0" aria-hidden="true">
            {renderItemGroup(1)}
          </div>
        </div>
      </div>
    </section>
  );
}
