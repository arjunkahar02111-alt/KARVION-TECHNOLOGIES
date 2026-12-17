"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Clock, Loader2, Mail, ShieldAlert, Sparkles, X } from "lucide-react";
import type { PopupAnimationPreset, PopupAspectRatio, PopupCampaign, PopupEventType } from "@/lib/types";

function renderSafeFormattedParagraphs(text: string): React.ReactNode {
  if (!text.trim()) return null;
  const paragraphs = text.split(/\n+/).filter((p) => p.trim().length > 0);
  return paragraphs.map((para, idx) => {
    const tokens = para.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={idx} className="leading-relaxed">
        {tokens.map((tok, tIdx) => {
          if (tok.startsWith("**") && tok.endsWith("**") && tok.length > 4) {
            return (
              <strong key={tIdx} className="font-semibold">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={tIdx}>{tok}</React.Fragment>;
        })}
      </p>
    );
  });
}

function getAspectClass(ratio: PopupAspectRatio): string {
  switch (ratio) {
    case "16:9":
      return "aspect-video";
    case "4:3":
      return "aspect-[4/3]";
    case "3:2":
      return "aspect-[3/2]";
    case "1:1":
      return "aspect-square";
    default:
      return "aspect-[16/10]";
  }
}

function getMotionProps(
  preset: PopupAnimationPreset,
  durationMs: number,
  intensity: "subtle" | "balanced" | "bold",
  reduceMotion: boolean | null
) {
  if (reduceMotion || preset === "none") {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.01 },
    };
  }
  const dist = intensity === "subtle" ? 12 : intensity === "bold" ? 40 : 24;
  const scaleStart = intensity === "subtle" ? 0.96 : intensity === "bold" ? 0.86 : 0.92;
  const duration = Math.max(0.15, Math.min(0.8, durationMs / 1000));
  const ease = [0.22, 1, 0.36, 1] as const;

  switch (preset) {
    case "smooth_fade":
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration, ease },
      };
    case "scale_in":
      return {
        initial: { opacity: 0, scale: scaleStart },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.96 },
        transition: { duration, ease },
      };
    case "slide_up":
      return {
        initial: { opacity: 0, y: dist },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: dist * 0.6 },
        transition: { duration, ease },
      };
    case "slide_side":
      return {
        initial: { opacity: 0, x: dist },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dist * 0.6 },
        transition: { duration, ease },
      };
    case "soft_blur":
      return {
        initial: { opacity: 0, filter: "blur(10px)", scale: 0.98 },
        animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
        exit: { opacity: 0, filter: "blur(6px)" },
        transition: { duration, ease },
      };
    case "3d_entrance":
      return {
        initial: { opacity: 0, rotateX: intensity === "bold" ? 16 : 9, y: dist * 0.5, scale: 0.95 },
        animate: { opacity: 1, rotateX: 0, y: 0, scale: 1 },
        exit: { opacity: 0, scale: 0.95 },
        transition: { duration, ease },
      };
    case "minimal_zoom":
      return {
        initial: { opacity: 0, scale: 1.04 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.98 },
        transition: { duration, ease },
      };
    default:
      return {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0 },
        transition: { duration, ease },
      };
  }
}

export function PopupRenderer({
  campaign,
  open,
  onClose,
  onEvent,
  previewMode = false,
  forcedViewport,
  animationReplayKey = 0,
}: {
  campaign: PopupCampaign;
  open: boolean;
  onClose: () => void;
  onEvent?: (type: PopupEventType) => void;
  previewMode?: boolean;
  forcedViewport?: "desktop" | "tablet" | "mobile";
  animationReplayKey?: number;
}) {
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [subEmail, setSubEmail] = useState("");
  const [subState, setSubState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [subMsg, setSubMsg] = useState("");
  const [countdownText, setCountdownText] = useState("");

  const isToast = campaign.layout === "minimal_toast";
  const isFullWidth = campaign.layout === "full_width";
  const isTwoColumn =
    campaign.layout === "two_column" ||
    campaign.style.textPosition === "left" ||
    campaign.style.textPosition === "right";

  const isMobileForced = forcedViewport === "mobile";
  const activeImageUrl = useMemo(() => {
    const mobileImg = campaign.media.mobileImageUrl?.trim();
    const desktopImg = campaign.media.desktopImageUrl?.trim();
    if (isMobileForced && mobileImg) return mobileImg;
    if (typeof window !== "undefined" && window.innerWidth < 768 && mobileImg) return mobileImg;
    return desktopImg || mobileImg || "";
  }, [campaign.media.desktopImageUrl, campaign.media.mobileImageUrl, isMobileForced]);

  useEffect(() => {
    if (!campaign.expiresAt || campaign.layout !== "limited_campaign") {
      setCountdownText("");
      return;
    }
    const updateTimer = () => {
      const diff = Date.parse(campaign.expiresAt || "") - Date.now();
      if (!Number.isFinite(diff) || diff <= 0) {
        setCountdownText("Offer Ended");
        return;
      }
      const d = Math.floor(diff / (24 * 3600000));
      const h = Math.floor((diff % (24 * 3600000)) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdownText(d > 0 ? `${d}d ${h}h ${m}m ${s}s` : `${h}h ${m}m ${s}s`);
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [campaign.expiresAt, campaign.layout]);

  // Accessible focus management, scroll locking, and Escape handler on live site
  useEffect(() => {
    if (!open || previewMode) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevOverflow = document.body.style.overflow;
    if (!isToast) {
      document.body.style.overflow = "hidden";
    }

    const focusTimer = setTimeout(() => {
      const firstFocusable = dialogRef.current?.querySelector<HTMLElement>(
        "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
      );
      firstFocusable?.focus();
    }, 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onEvent?.("close");
        onClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current && !isToast) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])"
          )
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      if (!isToast) document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [open, previewMode, isToast, onClose, onEvent]);

  const handleClose = () => {
    onEvent?.("close");
    onClose();
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewMode) {
      setSubState("sent");
      setSubMsg("Preview mode: subscription simulated successfully.");
      return;
    }
    setSubState("loading");
    setSubMsg("");
    try {
      const res = await fetch("/api/newsletter/subscribe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subEmail.trim(), topics: "all" }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setSubState("error");
        setSubMsg(json?.error?.message || "Unable to subscribe.");
      } else {
        setSubState("sent");
        setSubMsg(json?.data?.message || "Check your inbox to confirm your subscription!");
        setSubEmail("");
        onEvent?.("conversion");
      }
    } catch {
      setSubState("error");
      setSubMsg("Network error.");
    }
  };

  const headingSizeClass =
    campaign.style.headingSize === "xl"
      ? "text-2xl sm:text-3xl"
      : campaign.style.headingSize === "md"
        ? "text-lg sm:text-xl"
        : "text-xl sm:text-2xl";

  const motionSpec = getMotionProps(
    campaign.animation,
    campaign.animationDurationMs,
    campaign.animationIntensity,
    prefersReduced
  );

  const showBackgroundMedia = Boolean(activeImageUrl) && campaign.media.imagePosition === "background";
  const showSideOrStackedMedia = Boolean(activeImageUrl) && !showBackgroundMedia;
  const mediaFirst =
    campaign.media.imagePosition === "top" ||
    campaign.media.imagePosition === "left" ||
    campaign.style.textPosition === "bottom" ||
    campaign.style.textPosition === "right";

  const maxWidthClass = isToast
    ? "w-full max-w-sm"
    : isFullWidth
      ? "w-full max-w-4xl"
      : isTwoColumn && !isMobileForced
        ? "w-full max-w-3xl"
        : "w-full max-w-xl";

  const wrapperPositionClass = previewMode
    ? isToast
      ? "flex items-end justify-end p-4 min-h-full"
      : "flex items-center justify-center p-4 min-h-full"
    : isToast
      ? "fixed bottom-4 right-4 left-4 sm:left-auto z-[70] pointer-events-auto"
      : "fixed inset-0 z-[75] flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-black/75 backdrop-blur-md";

  const renderCtaLink = (
    label: string,
    url: string,
    variant: "primary" | "secondary"
  ) => {
    if (!label.trim()) return null;
    const isExternal = url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:");
    const eventType: PopupEventType = variant === "primary" ? "cta_primary" : "cta_secondary";
    const baseStyle =
      variant === "primary"
        ? {
            backgroundColor: campaign.style.buttonColor,
            color: campaign.style.buttonTextColor,
          }
        : undefined;
    const className =
      variant === "primary"
        ? "inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        : "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border border-white/20 bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer";

    const handleClick = (e: React.MouseEvent) => {
      onEvent?.(eventType);
      if (previewMode) {
        e.preventDefault();
        return;
      }
      if (!url.trim()) {
        e.preventDefault();
        onClose();
        return;
      }
      onClose();
    };

    if (!url.trim()) {
      return (
        <button type="button" onClick={handleClick} style={baseStyle} className={className}>
          {label}
        </button>
      );
    }

    if (isExternal) {
      return (
        <a
          href={url}
          target={url.startsWith("mailto:") ? undefined : "_blank"}
          rel={url.startsWith("mailto:") ? undefined : "noopener noreferrer"}
          onClick={handleClick}
          style={baseStyle}
          className={className}
        >
          {label}
          {variant === "primary" ? <ArrowRight className="w-3.5 h-3.5" /> : null}
        </a>
      );
    }

    return (
      <Link href={url} onClick={handleClick} style={baseStyle} className={className}>
        {label}
        {variant === "primary" ? <ArrowRight className="w-3.5 h-3.5" /> : null}
      </Link>
    );
  };

  return (
    <AnimatePresence>
      {open ? (
        <div className={wrapperPositionClass} style={{ perspective: 1200 }}>
          {!isToast && !previewMode ? (
            <div
              className="fixed inset-0 -z-10"
              aria-hidden="true"
              onClick={handleClose}
            />
          ) : null}

          <motion.div
            key={`${campaign.id}-${animationReplayKey}`}
            ref={dialogRef}
            role="dialog"
            aria-modal={!isToast && !previewMode}
            aria-label={campaign.heading || campaign.name}
            initial={motionSpec.initial}
            animate={motionSpec.animate}
            exit={motionSpec.exit}
            transition={motionSpec.transition}
            style={{
              backgroundColor: campaign.style.bgColor,
              color: campaign.style.textColor,
              borderRadius: `${campaign.style.borderRadiusPx}px`,
            }}
            className={`${maxWidthClass} relative overflow-hidden border border-white/15 shadow-[0_24px_90px_rgba(0,0,0,0.75)] max-h-[90vh] overflow-y-auto`}
          >
            {/* Background Image Overlay Mode */}
            {showBackgroundMedia ? (
              <div className="absolute inset-0 pointer-events-none">
                <img
                  src={activeImageUrl}
                  alt={campaign.media.imageAlt || campaign.heading}
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full ${campaign.media.imageFit === "contain" ? "object-contain" : "object-cover"}`}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(8,13,22,${Math.min(
                      0.95,
                      campaign.media.overlayOpacity / 100
                    )}) 0%, ${campaign.style.bgColor} 95%)`,
                  }}
                />
              </div>
            ) : null}

            {/* Top Electric Glow Accent */}
            <div
              className="h-1 w-full"
              style={{
                background: `linear-gradient(90deg, ${campaign.style.buttonColor}, ${campaign.style.accentColor})`,
              }}
            />

            {/* Accessible Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/55 border border-white/15 text-neutral-300 hover:text-white hover:border-white/40 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div
              className={`relative z-10 grid ${
                isTwoColumn && showSideOrStackedMedia && !isMobileForced ? "grid-cols-1 md:grid-cols-12" : "grid-cols-1"
              }`}
            >
              {/* Media Block */}
              {showSideOrStackedMedia ? (
                <div
                  className={`${
                    isTwoColumn && !isMobileForced
                      ? mediaFirst
                        ? "md:col-span-5 md:order-1"
                        : "md:col-span-5 md:order-2"
                      : mediaFirst
                        ? "order-1"
                        : "order-2"
                  } relative overflow-hidden bg-black/40`}
                >
                  <div className={`${getAspectClass(campaign.media.aspectRatio)} w-full h-full relative`}>
                    <img
                      src={activeImageUrl}
                      alt={campaign.media.imageAlt || campaign.heading}
                      width={960}
                      height={640}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full ${
                        campaign.media.imageFit === "contain" ? "object-contain p-2" : "object-cover"
                      }`}
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        backgroundColor: `rgba(8,13,22,${(campaign.media.overlayOpacity || 0) / 220})`,
                      }}
                    />
                  </div>
                </div>
              ) : null}

              {/* Content Block */}
              <div
                style={{
                  padding: `${isToast ? Math.min(20, campaign.style.paddingPx) : campaign.style.paddingPx}px`,
                  gap: `${campaign.style.sectionGapPx}px`,
                  backgroundColor: showBackgroundMedia ? "transparent" : campaign.style.surfaceColor,
                }}
                className={`${
                  isTwoColumn && showSideOrStackedMedia && !isMobileForced
                    ? mediaFirst
                      ? "md:col-span-7 md:order-2"
                      : "md:col-span-7 md:order-1"
                    : mediaFirst
                      ? "order-2"
                      : "order-1"
                } flex flex-col justify-center ${campaign.style.textAlign === "center" ? "text-center items-center" : "text-left items-start"}`}
              >
                {campaign.badgeText ? (
                  <span
                    style={{
                      borderColor: `${campaign.style.accentColor}55`,
                      color: campaign.style.accentColor,
                      backgroundColor: `${campaign.style.accentColor}16`,
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono-tech uppercase tracking-wider border"
                  >
                    {campaign.layout === "maintenance" ? (
                      <ShieldAlert className="w-3 h-3" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    {campaign.badgeText}
                  </span>
                ) : null}

                {countdownText ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono-tech text-[#00C8FF]">
                    <Clock className="w-3 h-3" />
                    {countdownText}
                  </div>
                ) : null}

                <div className="space-y-1.5 w-full">
                  <div
                    style={{ fontWeight: campaign.style.headingWeight }}
                    className={`${headingSizeClass} font-display tracking-tight leading-tight pr-6`}
                  >
                    {campaign.heading}
                  </div>
                  {campaign.subtitle ? (
                    <div style={{ color: campaign.style.accentColor }} className="text-xs sm:text-sm font-medium">
                      {campaign.subtitle}
                    </div>
                  ) : null}
                </div>

                {campaign.description ? (
                  <div className="text-xs sm:text-sm opacity-90 space-y-2 w-full">
                    {renderSafeFormattedParagraphs(campaign.description)}
                  </div>
                ) : null}

                {campaign.additionalText ? (
                  <div className="text-xs opacity-75 space-y-1.5 w-full border-t border-white/10 pt-2.5">
                    {renderSafeFormattedParagraphs(campaign.additionalText)}
                  </div>
                ) : null}

                {campaign.enableNewsletterCapture || campaign.layout === "newsletter" ? (
                  <form onSubmit={handleSubscribe} className="w-full space-y-2 pt-1">
                    {subState === "sent" ? (
                      <div className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-xl px-3.5 py-2.5">
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{subMsg}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="email"
                          required
                          aria-label="Email address"
                          value={subEmail}
                          onChange={(e) => setSubEmail(e.target.value)}
                          placeholder="Enter email for instant updates..."
                          className="flex-1 bg-black/40 border border-white/20 focus:border-[#00C8FF] rounded-full px-4 py-2 text-xs text-white placeholder-neutral-400"
                        />
                        <button
                          type="submit"
                          disabled={subState === "loading"}
                          style={{
                            backgroundColor: campaign.style.buttonColor,
                            color: campaign.style.buttonTextColor,
                          }}
                          className="px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {subState === "loading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                          {campaign.primaryCtaLabel || "Subscribe"}
                        </button>
                      </div>
                    )}
                    {subState === "error" && subMsg ? (
                      <div className="text-[11px] text-red-400">{subMsg}</div>
                    ) : null}
                  </form>
                ) : (
                  <div
                    className={`flex flex-wrap items-center gap-2.5 pt-1 w-full ${
                      campaign.style.textAlign === "center" ? "justify-center" : "justify-start"
                    }`}
                  >
                    {renderCtaLink(campaign.primaryCtaLabel, campaign.primaryCtaUrl, "primary")}
                    {renderCtaLink(campaign.secondaryCtaLabel, campaign.secondaryCtaUrl, "secondary")}
                  </div>
                )}

                {campaign.footerText ? (
                  <div className="text-[11px] opacity-60 font-mono-tech pt-1 w-full">
                    {campaign.footerText}
                  </div>
                ) : null}
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
