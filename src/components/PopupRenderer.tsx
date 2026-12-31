"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Clock, Compass, Loader2, Mail, ShieldAlert, X } from "lucide-react";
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
  const dist = intensity === "subtle" ? 12 : intensity === "bold" ? 36 : 22;
  const scaleStart = intensity === "subtle" ? 0.97 : intensity === "bold" ? 0.89 : 0.94;
  // Calm, luxury entrance curve (~1.38x gentler than raw ms slider, clamped cleanly)
  const duration = Math.max(0.46, Math.min(1.15, (durationMs / 1000) * 1.38));
  const ease = [0.16, 1, 0.3, 1] as const;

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
        initial: { opacity: 0, scale: scaleStart, y: 10 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.97, y: 6 },
        transition: { duration, ease },
      };
    case "slide_up":
      return {
        initial: { opacity: 0, y: dist },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: dist * 0.55 },
        transition: { duration, ease },
      };
    case "slide_side":
      return {
        initial: { opacity: 0, x: dist },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dist * 0.55 },
        transition: { duration, ease },
      };
    case "soft_blur":
      return {
        initial: { opacity: 0, filter: "blur(10px)", scale: 0.97 },
        animate: { opacity: 1, filter: "blur(0px)", scale: 1 },
        exit: { opacity: 0, filter: "blur(6px)", scale: 0.98 },
        transition: { duration, ease },
      };
    case "3d_entrance":
      return {
        initial: { opacity: 0, rotateX: intensity === "bold" ? 13 : 7, y: dist * 0.5, scale: 0.95 },
        animate: { opacity: 1, rotateX: 0, y: 0, scale: 1 },
        exit: { opacity: 0, scale: 0.96, y: 8 },
        transition: { duration, ease },
      };
    case "minimal_zoom":
      return {
        initial: { opacity: 0, scale: 1.035 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.98 },
        transition: { duration, ease },
      };
    default:
      return {
        initial: { opacity: 0, scale: 0.96, y: 8 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.97 },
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
      : "fixed inset-0 z-[75] flex items-center justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]";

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
            boxShadow: `0 10px 28px ${campaign.style.buttonColor}42, inset 0 1px 0 rgba(255,255,255,0.28)`,
          }
        : undefined;
    const className =
      variant === "primary"
        ? "group/pcta relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
        : "inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border border-white/[0.16] bg-white/[0.05] hover:bg-white/[0.11] hover:border-white/[0.28] text-white transition-all duration-200 cursor-pointer";

    const sheen =
      variant === "primary" ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 ease-out group-hover/pcta:translate-x-full"
        />
      ) : null;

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
          {sheen}
          <span className="relative">{label}</span>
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
          {sheen}
          <span className="relative">{label}</span>
          {variant === "primary" ? (
            <ArrowRight className="relative w-3.5 h-3.5 transition-transform duration-200 group-hover/pcta:translate-x-0.5" />
          ) : null}
        </a>
      );
    }

    return (
      <Link href={url} onClick={handleClick} style={baseStyle} className={className}>
        {sheen}
        <span className="relative">{label}</span>
        {variant === "primary" ? (
          <ArrowRight className="relative w-3.5 h-3.5 transition-transform duration-200 group-hover/pcta:translate-x-0.5" />
        ) : null}
      </Link>
    );
  };

  const innerDelayBase = prefersReduced || campaign.animation === "none" ? 0 : 0.12;
  const itemReveal = (order: number) =>
    prefersReduced || campaign.animation === "none"
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.55,
            delay: innerDelayBase + order * 0.08,
            ease: [0.16, 1, 0.3, 1] as const,
          },
        };

  return (
    <AnimatePresence>
      {open ? (
        <div className={wrapperPositionClass} style={{ perspective: 1300 }}>
          <style>{`
            @keyframes karvion-popup-beam {
              0% { transform: translate3d(-110%, 0, 0); opacity: 0; }
              18% { opacity: 0.95; }
              82% { opacity: 0.95; }
              100% { transform: translate3d(420%, 0, 0); opacity: 0; }
            }
            .karvion-popup-beam-track {
              animation: karvion-popup-beam 8.5s cubic-bezier(0.22, 1, 0.36, 1) infinite;
              will-change: transform, opacity;
            }
            @media (prefers-reduced-motion: reduce) {
              .karvion-popup-beam-track {
                animation: none !important;
                opacity: 0;
              }
            }
          `}</style>

          {!isToast && !previewMode ? (
            <motion.div
              key="popup-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0.01 : 0.52, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-0 -z-10 bg-[#03050a]/78 backdrop-blur-xl"
              style={{
                backgroundImage:
                  "radial-gradient(ellipse 60% 50% at 50% 45%, rgba(56,189,248,0.10), transparent 72%)",
              }}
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
            className={`${maxWidthClass} group/popup relative overflow-hidden border border-white/[0.14] ring-1 ring-white/[0.06] shadow-[0_32px_110px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,255,255,0.09)] max-h-[90vh] overflow-y-auto`}
          >
            {/* Background Image Overlay Mode */}
            {showBackgroundMedia ? (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.img
                  src={activeImageUrl}
                  alt={campaign.media.imageAlt || campaign.heading}
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  initial={prefersReduced ? false : { scale: 1.07, opacity: 0.7 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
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

            {/* Top Electric Hairline with Calm Traveling Beam */}
            <div className="relative h-[2px] w-full overflow-hidden bg-white/[0.08]" aria-hidden="true">
              <div
                className="absolute inset-0 opacity-75"
                style={{
                  background: `linear-gradient(90deg, ${campaign.style.buttonColor}, ${campaign.style.accentColor})`,
                }}
              />
              <div
                className="karvion-popup-beam-track h-full w-[30%]"
                style={{
                  background: `linear-gradient(90deg, transparent, rgba(255,255,255,0.85), ${campaign.style.accentColor}, transparent)`,
                  boxShadow: `0 0 12px ${campaign.style.accentColor}`,
                }}
              />
            </div>

            {/* Accessible Frosted Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="group/close absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-[#05080f]/75 backdrop-blur-md border border-white/[0.18] text-slate-300 hover:text-white hover:border-sky-300/60 hover:bg-[#0b1322]/90 flex items-center justify-center transition-all duration-200 cursor-pointer shadow-[0_6px_18px_rgba(0,0,0,0.4)]"
            >
              <X className="w-4 h-4 transition-transform duration-300 group-hover/close:rotate-90" />
            </button>

            <div
              className={`relative z-10 grid ${
                isTwoColumn && showSideOrStackedMedia && !isMobileForced ? "grid-cols-1 md:grid-cols-12" : "grid-cols-1"
              }`}
            >
              {/* Media Block with Soft Ken-Burns Settle & Edge Blend */}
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
                  } group/media relative overflow-hidden bg-[#05080f]`}
                >
                  <div className={`${getAspectClass(campaign.media.aspectRatio)} w-full h-full relative overflow-hidden`}>
                    <motion.img
                      src={activeImageUrl}
                      alt={campaign.media.imageAlt || campaign.heading}
                      width={960}
                      height={640}
                      loading="lazy"
                      decoding="async"
                      initial={prefersReduced ? false : { scale: 1.07, opacity: 0.78 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                      className={`w-full h-full transition-transform duration-700 ease-out group-hover/media:scale-[1.035] ${
                        campaign.media.imageFit === "contain" ? "object-contain p-2" : "object-cover"
                      }`}
                    />
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background:
                          isTwoColumn && !isMobileForced
                            ? mediaFirst
                              ? `linear-gradient(270deg, ${campaign.style.surfaceColor} 0%, rgba(8,13,22,0) 30%)`
                              : `linear-gradient(90deg, ${campaign.style.surfaceColor} 0%, rgba(8,13,22,0) 30%)`
                            : `linear-gradient(0deg, ${campaign.style.surfaceColor} 0%, rgba(8,13,22,0) 26%)`,
                      }}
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

              {/* Content Block with Calm Staggered Reveal */}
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
                } relative flex flex-col justify-center ${campaign.style.textAlign === "center" ? "text-center items-center" : "text-left items-start"}`}
              >
                {campaign.badgeText ? (
                  <motion.span
                    {...itemReveal(0)}
                    style={{
                      borderColor: `${campaign.style.accentColor}50`,
                      color: campaign.style.accentColor,
                      backgroundColor: `${campaign.style.accentColor}16`,
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono-tech uppercase tracking-[0.14em] border shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  >
                    {campaign.layout === "maintenance" ? (
                      <ShieldAlert className="w-3 h-3" />
                    ) : (
                      <Compass className="w-3 h-3" />
                    )}
                    {campaign.badgeText}
                  </motion.span>
                ) : null}

                {countdownText ? (
                  <motion.div
                    {...itemReveal(1)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.08] border border-white/[0.15] text-[11px] font-mono-tech text-sky-200 tabular-nums"
                  >
                    <Clock className="w-3 h-3 text-sky-300" />
                    {countdownText}
                  </motion.div>
                ) : null}

                <motion.div {...itemReveal(1)} className="space-y-1.5 w-full">
                  <div
                    style={{ fontWeight: campaign.style.headingWeight }}
                    className={`${headingSizeClass} font-tech tracking-tight leading-[1.16] pr-6`}
                  >
                    {campaign.heading}
                  </div>
                  {campaign.subtitle ? (
                    <div style={{ color: campaign.style.accentColor }} className="text-xs sm:text-sm font-medium">
                      {campaign.subtitle}
                    </div>
                  ) : null}
                </motion.div>

                {campaign.description ? (
                  <motion.div {...itemReveal(2)} className="text-xs sm:text-sm opacity-90 space-y-2 w-full">
                    {renderSafeFormattedParagraphs(campaign.description)}
                  </motion.div>
                ) : null}

                {campaign.additionalText ? (
                  <motion.div {...itemReveal(2)} className="text-xs opacity-75 space-y-1.5 w-full border-t border-white/10 pt-2.5">
                    {renderSafeFormattedParagraphs(campaign.additionalText)}
                  </motion.div>
                ) : null}

                {campaign.enableNewsletterCapture || campaign.layout === "newsletter" ? (
                  <motion.form {...itemReveal(3)} onSubmit={handleSubscribe} className="w-full space-y-2 pt-1">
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
                          className="flex-1 bg-black/40 border border-white/20 focus:border-sky-400/60 focus:outline-none rounded-full px-4 py-2 text-xs text-white placeholder-slate-400"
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
                  </motion.form>
                ) : (
                  <motion.div
                    {...itemReveal(3)}
                    className={`flex flex-wrap items-center gap-2.5 pt-1 w-full ${
                      campaign.style.textAlign === "center" ? "justify-center" : "justify-start"
                    }`}
                  >
                    {renderCtaLink(campaign.primaryCtaLabel, campaign.primaryCtaUrl, "primary")}
                    {renderCtaLink(campaign.secondaryCtaLabel, campaign.secondaryCtaUrl, "secondary")}
                  </motion.div>
                )}

                {campaign.footerText ? (
                  <motion.div {...itemReveal(4)} className="text-[11px] opacity-60 font-mono-tech pt-1 w-full">
                    {campaign.footerText}
                  </motion.div>
                ) : null}
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
