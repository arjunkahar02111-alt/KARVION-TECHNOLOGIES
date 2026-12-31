"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Bell,
  Calendar,
  Clock,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Gauge,
  Gift,
  Lock,
  Mail,
  Megaphone,
  Monitor,
  Pause,
  Play,
  Plus,
  Rocket,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Tag,
  Trash2,
  Wrench,
  Zap,
} from "lucide-react";
import { AdminAnnouncementAnalytics } from "@/components/AdminAnnouncementAnalytics";
import { HeroAnnouncementBar } from "@/components/HeroAnnouncementBar";
import { formatIstDateTime } from "@/components/crm/crm-utils";
import { broadcastAnnouncementUpdate } from "@/lib/announcement-tracking";
import {
  ANNOUNCEMENT_CATEGORIES,
  ANNOUNCEMENT_ICONS,
  ANNOUNCEMENT_PRIORITY_LEVELS,
  ANNOUNCEMENT_SCROLL_SPEEDS,
  CRITICAL_ALLOWED_CATEGORIES,
  derivePriorityLevel,
  getAnnouncementLifecycleStatus,
  sanitizeSafeCtaUrl,
  type AnnouncementLifecycleStatus,
} from "@/lib/announcements";
import type {
  AnnouncementCategory,
  AnnouncementIcon,
  AnnouncementItem,
  AnnouncementPriorityLevel,
  AnnouncementScrollSpeed,
} from "@/lib/types";

interface AnnouncementFormState {
  id: string;
  title: string;
  message: string;
  category: AnnouncementCategory;
  icon: AnnouncementIcon;
  ctaText: string;
  ctaUrl: string;
  startLocal: string;
  expiresLocal: string;
  priority: number;
  priorityLevel: AnnouncementPriorityLevel;
  countdownEnabled: boolean;
  countdownLabel: string;
  displayDurationSec: number;
  scrollingEnabled: boolean;
  scrollSpeed: AnnouncementScrollSpeed;
  isActive: boolean;
  dismissible: boolean;
  notifySubscribers: boolean;
}

const DEFAULT_FORM: AnnouncementFormState = {
  id: "",
  title: "",
  message: "",
  category: "Special Offer",
  icon: "sparkles",
  ctaText: "Explore",
  ctaUrl: "/contact/",
  startLocal: "",
  expiresLocal: "",
  priority: 75,
  priorityLevel: "High",
  countdownEnabled: false,
  countdownLabel: "Ends in",
  displayDurationSec: 7,
  scrollingEnabled: true,
  scrollSpeed: "normal",
  isActive: true,
  dismissible: false,
  notifySubscribers: true,
};

const CTA_LABEL_PRESETS = ["Explore", "Discover More", "Get Started", "Contact Us", "Explore Offer"];

const ICON_PREVIEW_MAP: Record<AnnouncementIcon, React.ComponentType<{ className?: string }> | null> = {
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

function isoToLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function localInputToIso(val: string): string | null {
  if (!val.trim()) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

function lifecycleBadge(status: AnnouncementLifecycleStatus) {
  switch (status) {
    case "active":
      return {
        label: "Live Now",
        cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
      };
    case "scheduled":
      return {
        label: "Scheduled",
        cls: "bg-sky-500/15 text-sky-300 border-sky-500/35",
      };
    case "expired":
      return {
        label: "Expired",
        cls: "bg-amber-500/15 text-amber-300 border-amber-500/35",
      };
    default:
      return {
        label: "Disabled",
        cls: "bg-white/10 text-neutral-400 border-white/15",
      };
  }
}

export function AdminAnnouncementsPanel({
  announcements,
  onChanged,
  onNotify,
}: {
  announcements: AnnouncementItem[];
  onChanged: (next: AnnouncementItem[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [subView, setSubView] = useState<"campaigns" | "analytics">("campaigns");
  const [form, setForm] = useState<AnnouncementFormState>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | AnnouncementLifecycleStatus>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");

  const nowMs = Date.now();

  const counts = useMemo(() => {
    const res = { all: announcements.length, active: 0, scheduled: 0, expired: 0, disabled: 0 };
    for (const a of announcements) {
      res[getAnnouncementLifecycleStatus(a, nowMs)] += 1;
    }
    return res;
  }, [announcements, nowMs]);

  const filteredList = useMemo(() => {
    if (filterStatus === "all") return announcements;
    return announcements.filter((a) => getAnnouncementLifecycleStatus(a, nowMs) === filterStatus);
  }, [announcements, filterStatus, nowMs]);

  const isCriticalEligible = CRITICAL_ALLOWED_CATEGORIES.has(form.category);

  const previewAnnouncement: AnnouncementItem = useMemo(
    () => ({
      id: form.id || "preview-item",
      title: form.title.trim() || "New Release: Managed Cloud & AI Automation",
      message:
        form.message.trim() ||
        "Launch your custom software, security audit, or hardened VPS cluster with priority engineering.",
      category: form.category,
      icon: form.icon,
      ctaText: form.ctaText.trim(),
      ctaUrl: form.ctaUrl.trim(),
      startAt: localInputToIso(form.startLocal),
      expiresAt: localInputToIso(form.expiresLocal),
      priority: Number(form.priority) || 50,
      priorityLevel: form.priorityLevel,
      countdownEnabled: form.countdownEnabled,
      countdownLabel: form.countdownLabel.trim() || "Ends in",
      displayDurationSec: Number(form.displayDurationSec) || 7,
      scrollingEnabled: form.scrollingEnabled,
      scrollSpeed: form.scrollSpeed,
      isActive: form.isActive,
      dismissible: form.dismissible,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [form]
  );

  const urlValidation = useMemo(() => sanitizeSafeCtaUrl(form.ctaUrl), [form.ctaUrl]);

  const resetForm = () => {
    setForm(DEFAULT_FORM);
    setErrorMsg("");
  };

  const loadForEdit = (item: AnnouncementItem) => {
    const level = derivePriorityLevel(item.priority, item.priorityLevel);
    setForm({
      id: item.id,
      title: item.title,
      message: item.message,
      category: item.category,
      icon: item.icon,
      ctaText: item.ctaText,
      ctaUrl: item.ctaUrl,
      startLocal: isoToLocalInput(item.startAt),
      expiresLocal: isoToLocalInput(item.expiresAt),
      priority: item.priority,
      priorityLevel: level,
      countdownEnabled: Boolean(item.countdownEnabled),
      countdownLabel: item.countdownLabel || "Ends in",
      displayDurationSec: item.displayDurationSec,
      scrollingEnabled: item.scrollingEnabled,
      scrollSpeed: item.scrollSpeed,
      isActive: item.isActive,
      dismissible: item.dismissible,
      notifySubscribers: false,
    });
    setSubView("campaigns");
    setErrorMsg("");
  };

  const duplicateAnnouncement = (item: AnnouncementItem) => {
    const level = derivePriorityLevel(item.priority, item.priorityLevel);
    setForm({
      id: "",
      title: `${item.title} (Copy)`.slice(0, 100),
      message: item.message,
      category: item.category,
      icon: item.icon,
      ctaText: item.ctaText,
      ctaUrl: item.ctaUrl,
      startLocal: "",
      expiresLocal: isoToLocalInput(item.expiresAt),
      priority: item.priority,
      priorityLevel: level,
      countdownEnabled: Boolean(item.countdownEnabled),
      countdownLabel: item.countdownLabel || "Ends in",
      displayDurationSec: item.displayDurationSec,
      scrollingEnabled: item.scrollingEnabled,
      scrollSpeed: item.scrollSpeed,
      isActive: false,
      dismissible: item.dismissible,
      notifySubscribers: false,
    });
    setSubView("campaigns");
    setErrorMsg("");
  };

  const applyExpiryPreset = (hours: number | null) => {
    if (hours === null) {
      setForm((f) => ({ ...f, expiresLocal: "", countdownEnabled: false }));
      return;
    }
    const baseMs = form.startLocal ? new Date(form.startLocal).getTime() : Date.now();
    const safeBase = Number.isNaN(baseMs) ? Date.now() : baseMs;
    const target = new Date(safeBase + hours * 3600 * 1000);
    setForm((f) => ({ ...f, expiresLocal: isoToLocalInput(target.toISOString()) }));
  };

  const handleCategoryChange = (nextCategory: AnnouncementCategory) => {
    setForm((prev) => {
      const nextAllowCritical = CRITICAL_ALLOWED_CATEGORIES.has(nextCategory);
      if (prev.priorityLevel === "Critical" && !nextAllowCritical) {
        return {
          ...prev,
          category: nextCategory,
          priorityLevel: "High",
          priority: 80,
          dismissible: true,
        };
      }
      return { ...prev, category: nextCategory };
    });
  };

  const handlePriorityLevelChange = (level: AnnouncementPriorityLevel) => {
    if (level === "Critical" && !isCriticalEligible) return;
    setForm((prev) => ({
      ...prev,
      priorityLevel: level,
      priority: level === "Critical" ? 100 : level === "High" ? 80 : 50,
      dismissible: level === "Critical" ? false : prev.dismissible,
    }));
  };

  const refreshFromServer = async () => {
    const res = await fetch("/api/admin/announcements/", { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { ok?: boolean; data?: AnnouncementItem[] };
      if (json?.ok && Array.isArray(json.data)) {
        onChanged(json.data);
      }
    }
    broadcastAnnouncementUpdate();
  };

  const handleSave = async (e: React.FormEvent, publishImmediately?: boolean) => {
    e.preventDefault();
    setErrorMsg("");
    if (!urlValidation.ok) {
      setErrorMsg(urlValidation.error || "Invalid CTA URL.");
      return;
    }
    if (form.countdownEnabled && !form.expiresLocal.trim()) {
      setErrorMsg("Live countdown timer requires an expiration date and time.");
      return;
    }

    const payload = {
      ...(form.id ? { id: form.id } : {}),
      title: form.title,
      message: form.message,
      category: form.category,
      icon: form.icon,
      ctaText: form.ctaText,
      ctaUrl: form.ctaUrl,
      startAt: localInputToIso(form.startLocal),
      expiresAt: localInputToIso(form.expiresLocal),
      priority: Number(form.priority),
      priorityLevel: form.priorityLevel,
      countdownEnabled: form.countdownEnabled,
      countdownLabel: form.countdownLabel.trim() || "Ends in",
      displayDurationSec: Number(form.displayDurationSec),
      scrollingEnabled: form.scrollingEnabled,
      scrollSpeed: form.scrollSpeed,
      isActive: typeof publishImmediately === "boolean" ? publishImmediately : form.isActive,
      dismissible: form.dismissible,
      notifySubscribers: form.notifySubscribers,
    };

    setSaving(true);
    try {
      const isEditing = Boolean(form.id);
      const res = await fetch("/api/admin/announcements/", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        data?: AnnouncementItem;
        error?: { message?: string };
      } | null;

      if (!res.ok || !json?.ok) {
        setErrorMsg(json?.error?.message || "Failed to save announcement.");
        return;
      }

      await refreshFromServer();
      onNotify(
        isEditing
          ? "Announcement updated & synced live"
          : payload.isActive
            ? "Announcement published live"
            : "Announcement draft saved"
      );
      resetForm();
    } catch {
      setErrorMsg("Network error while saving announcement.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (item: AnnouncementItem) => {
    const res = await fetch("/api/admin/announcements/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, action: "toggleActive", isActive: !item.isActive }),
    });
    if (res.ok) {
      await refreshFromServer();
      onNotify(!item.isActive ? "Announcement enabled live" : "Announcement paused");
    }
  };

  const handlePriorityStep = async (item: AnnouncementItem, delta: number) => {
    const maxAllowed = CRITICAL_ALLOWED_CATEGORIES.has(item.category) ? 100 : 94;
    const nextPriority = Math.max(1, Math.min(maxAllowed, item.priority + delta));
    if (nextPriority === item.priority) return;
    const res = await fetch("/api/admin/announcements/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, action: "setPriority", priority: nextPriority }),
    });
    if (res.ok) {
      await refreshFromServer();
      onNotify(`Priority set to ${nextPriority}`);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/announcements/?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (form.id === id) resetForm();
      setConfirmDeleteId(null);
      await refreshFromServer();
      onNotify("Announcement deleted");
    }
  };

  return (
    <div className="space-y-8">
      {/* Sub-navigation between Campaign Manager & Campaign Analytics */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#090e18]/90 border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        <button
          type="button"
          onClick={() => setSubView("campaigns")}
          className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            subView === "campaigns" ? "text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          {subView === "campaigns" ? (
            <motion.span
              layoutId="ann-subtab-pill"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-xl bg-sky-400/[0.16] border border-sky-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            />
          ) : null}
          <Megaphone className={`relative w-3.5 h-3.5 ${subView === "campaigns" ? "text-sky-300" : "text-slate-400"}`} />
          <span className="relative">Campaign Manager ({announcements.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setSubView("analytics")}
          className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
            subView === "analytics" ? "text-white font-semibold" : "text-slate-400 hover:text-white"
          }`}
        >
          {subView === "analytics" ? (
            <motion.span
              layoutId="ann-subtab-pill"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-xl bg-sky-400/[0.16] border border-sky-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
            />
          ) : null}
          <BarChart3 className={`relative w-3.5 h-3.5 ${subView === "analytics" ? "text-sky-300" : "text-slate-400"}`} />
          <span className="relative">Campaign Analytics &amp; Conversions</span>
        </button>
      </div>

      {subView === "analytics" ? (
        <AdminAnnouncementAnalytics />
      ) : (
        <>
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Live Now", count: counts.active, cls: "text-emerald-300" },
              { label: "Scheduled", count: counts.scheduled, cls: "text-sky-300" },
              { label: "Expired", count: counts.expired, cls: "text-amber-300" },
              { label: "Disabled", count: counts.disabled, cls: "text-neutral-400" },
            ].map((kpi) => (
              <div key={kpi.label} className="liquid-glass rounded-2xl p-4 border border-white/10">
                <div className="text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400">
                  {kpi.label}
                </div>
                <div className={`text-2xl font-semibold tabular-nums mt-1 ${kpi.cls}`}>
                  {kpi.count}
                </div>
              </div>
            ))}
          </div>

          {/* Live Homepage Hero Preview Studio */}
          <div className="relative rounded-3xl p-5 sm:p-6 bg-[#0b101b]/90 border border-sky-400/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_50px_rgba(2,6,18,0.55)] overflow-hidden space-y-5">
            <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[180px] rounded-full bg-sky-500/[0.07] blur-3xl"
            />

            {/* Studio Header & Controls */}
            <div className="relative flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-tech text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-sky-400/15 border border-sky-400/30 text-sky-300">
                      <Eye className="w-3.5 h-3.5" />
                    </span>
                    Live Homepage Hero Preview
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-emerald-300">
                    <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                    </span>
                    Live Stage
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Real-time studio preview of priority tier, live countdown, calm ticker pace, and CTA button.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {showPreview ? (
                  <>
                    {/* Viewport Toggle */}
                    <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-[#06080d] border border-white/[0.09]">
                      {(
                        [
                          { id: "desktop", label: "Desktop", Icon: Monitor },
                          { id: "mobile", label: "Mobile", Icon: Smartphone },
                        ] as const
                      ).map(({ id, label, Icon }) => {
                        const active = previewViewport === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setPreviewViewport(id)}
                            className={`relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-tech transition-colors cursor-pointer ${
                              active ? "text-white font-semibold" : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {active ? (
                              <motion.span
                                layoutId="ann-preview-viewport"
                                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-full bg-sky-400/20 border border-sky-400/35"
                              />
                            ) : null}
                            <Icon className="relative w-3 h-3" />
                            <span className="relative">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Quick Ticker Speed Control */}
                    <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-[#06080d] border border-white/[0.09]" title="Preview & set ticker scroll speed">
                      <Gauge className="w-3 h-3 text-sky-300 ml-2 mr-1 shrink-0" aria-hidden="true" />
                      {ANNOUNCEMENT_SCROLL_SPEEDS.map((sp) => {
                        const active = form.scrollSpeed === sp;
                        return (
                          <button
                            key={sp}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, scrollSpeed: sp }))}
                            className={`relative px-2.5 py-1 rounded-full text-[10.5px] font-mono-tech capitalize transition-colors cursor-pointer ${
                              active ? "text-white font-semibold" : "text-slate-400 hover:text-white"
                            }`}
                          >
                            {active ? (
                              <motion.span
                                layoutId="ann-preview-speed"
                                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                                className="absolute inset-0 rounded-full bg-indigo-400/20 border border-indigo-400/35"
                              />
                            ) : null}
                            <span className="relative">{sp}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : null}

                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="interactive-press inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-xs font-mono-tech text-slate-200 hover:text-white cursor-pointer transition-colors"
                >
                  {showPreview ? <EyeOff className="w-3.5 h-3.5 text-sky-300" /> : <Eye className="w-3.5 h-3.5 text-sky-300" />}
                  {showPreview ? "Hide Preview" : "Show Preview"}
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {showPreview ? (
                <motion.div
                  key="hero-preview-stage"
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden space-y-3"
                >
                  {/* Realistic Obsidian Browser / Device Frame */}
                  <div
                    className={`transition-all duration-300 ease-out overflow-hidden bg-[#05080f] shadow-[0_24px_60px_rgba(0,0,0,0.65)] ${
                      previewViewport === "mobile"
                        ? "max-w-[375px] mx-auto rounded-[28px] border-[3px] border-white/[0.16]"
                        : "w-full rounded-2xl border border-white/[0.11]"
                    }`}
                  >
                    {/* Browser Chrome Bar */}
                    <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-[#090e18] border-b border-white/[0.08]">
                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/60" />
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/60" />
                      </div>
                      <div className="flex items-center justify-center gap-1.5 flex-1 min-w-0 max-w-[340px] mx-auto px-3 py-1 rounded-full bg-[#05080f] border border-white/[0.07] text-[10.5px] font-mono-tech text-slate-400 truncate">
                        <Lock className="w-2.5 h-2.5 text-emerald-400/80 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {previewViewport === "mobile" ? "karviontechnologies.in" : "https://www.karviontechnologies.in/"}
                        </span>
                      </div>
                      <span className="hidden sm:inline-flex items-center gap-1 text-[9.5px] font-mono-tech text-slate-400 shrink-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" aria-hidden="true" />
                        {previewViewport === "mobile" ? "375px" : "100%"}
                      </span>
                    </div>

                    {/* Mini Simulated Site Navbar */}
                    <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 bg-[#060911]/95 border-b border-white/[0.06]" aria-hidden="true">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-sky-400/30 to-indigo-500/30 border border-sky-400/40 text-[9px] font-tech font-bold text-white">
                          K
                        </span>
                        <span className="font-tech text-[11px] font-bold tracking-[0.14em] text-white/90">
                          KARVION
                        </span>
                      </div>
                      {previewViewport === "desktop" ? (
                        <div className="hidden md:flex items-center gap-4 text-[10.5px] text-slate-400/80">
                          <span>Services</span>
                          <span>Solutions</span>
                          <span>Work</span>
                          <span>Blog</span>
                        </div>
                      ) : null}
                      <span className="px-2.5 py-1 rounded-full bg-sky-400/15 border border-sky-400/35 text-[9.5px] font-mono-tech text-sky-200 whitespace-nowrap">
                        Start Project
                      </span>
                    </div>

                    {/* Real Live Hero Announcement Bar */}
                    <HeroAnnouncementBar
                      initialAnnouncements={[]}
                      previewItems={[previewAnnouncement]}
                      forceMobile={previewViewport === "mobile"}
                    />

                    {/* Atmospheric Simulated Hero Canvas */}
                    <div
                      className={`relative overflow-hidden ${previewViewport === "mobile" ? "px-4 py-7 text-center" : "px-6 sm:px-8 py-8 sm:py-9"}`}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          backgroundImage:
                            "radial-gradient(ellipse 65% 80% at 22% 10%, rgba(56,189,248,0.12), transparent 65%), radial-gradient(ellipse 55% 70% at 85% 90%, rgba(99,102,241,0.10), transparent 65%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
                          backgroundSize: "100% 100%, 100% 100%, 28px 28px, 28px 28px",
                        }}
                      />
                      <div className={`relative z-10 max-w-xl ${previewViewport === "mobile" ? "mx-auto" : ""} space-y-2.5`}>
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.1] text-[9.5px] font-mono-tech uppercase tracking-[0.16em] text-sky-300/90`}>
                          <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                          Engineering Studio · India &amp; Global
                        </div>
                        <div
                          className={`font-tech font-bold tracking-tight leading-[1.12] bg-gradient-to-r from-white via-slate-100 to-sky-200/80 bg-clip-text text-transparent select-none ${
                            previewViewport === "mobile" ? "text-lg" : "text-xl sm:text-2xl"
                          }`}
                        >
                          Custom Software, AI &amp; Security built to scale.
                        </div>
                        <p className="text-[11.5px] text-slate-400/90 leading-relaxed select-none">
                          Full-stack platforms, LLM automation, and authorized penetration testing engineered for reliability.
                        </p>
                        <div className={`flex flex-wrap items-center gap-2 pt-1 ${previewViewport === "mobile" ? "justify-center" : ""}`} aria-hidden="true">
                          <span className="px-3 py-1 rounded-full bg-sky-400/90 text-[#05080f] text-[10px] font-semibold">
                            Launch a Project
                          </span>
                          <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/[0.14] text-slate-300 text-[10px]">
                            Explore Services
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Live Preview Telemetry Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[10.5px] font-mono-tech text-slate-400">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full border ${
                          form.priorityLevel === "Critical"
                            ? "bg-amber-500/15 border-amber-400/35 text-amber-300"
                            : form.priorityLevel === "High"
                              ? "bg-sky-400/15 border-sky-400/30 text-sky-200"
                              : "bg-white/[0.05] border-white/[0.12] text-slate-300"
                        }`}
                      >
                        {form.priorityLevel} ({form.priority})
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.09] text-slate-300">
                        Pace: {form.scrollSpeed === "slow" ? "Slow (~20s/pass)" : form.scrollSpeed === "fast" ? "Fast (~9s/pass)" : "Normal (~14s/pass)"}
                      </span>
                      {form.countdownEnabled && form.expiresLocal ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-400/25 text-emerald-300 inline-flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" aria-hidden="true" /> Countdown Live
                        </span>
                      ) : null}
                    </div>
                    <span className="text-slate-400/90">Hover bar to pause &amp; inspect</span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Create / Edit Announcement Form */}
          <form
            onSubmit={(e) => handleSave(e)}
            className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#89AACC]" />
                  {form.id ? "Edit Announcement Campaign" : "Create Smart Announcement Campaign"}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Publishes instantaneously across active visitor sessions via SSE + BroadcastChannel.
                </p>
              </div>
              {form.id ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
                >
                  Cancel Editing
                </button>
              ) : null}
            </div>

            {errorMsg ? (
              <div className="rounded-xl bg-red-500/15 border border-red-500/35 px-4 py-2.5 text-xs text-red-200">
                {errorMsg}
              </div>
            ) : null}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ann-title" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  Announcement Title * <span className="text-neutral-500">({form.title.length}/100)</span>
                </label>
                <input
                  id="ann-title"
                  type="text"
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Limited-Time Audit Offer — 20% Off Security Reviews"
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ann-category" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                    Category
                  </label>
                  <select
                    id="ann-category"
                    value={form.category}
                    onChange={(e) => handleCategoryChange(e.target.value as AnnouncementCategory)}
                    className="w-full bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {ANNOUNCEMENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ann-icon" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                    Icon
                  </label>
                  <select
                    id="ann-icon"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value as AnnouncementIcon })}
                    className="w-full bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {ANNOUNCEMENT_ICONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="ann-message" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                Announcement Message * <span className="text-neutral-500">({form.message.length}/320)</span>
              </label>
              <textarea
                id="ann-message"
                required
                rows={2}
                maxLength={320}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Concise promotional or operational update shown to visitors..."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
              />
            </div>

            {/* Priority Tier Management */}
            <div className="rounded-2xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-white">Intelligent Priority Tier</div>
                  <p className="text-[11px] text-neutral-400">
                    Critical temporarily overrides Normal &amp; High announcements and is restricted to Important Notice or Maintenance.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {ANNOUNCEMENT_PRIORITY_LEVELS.map((level) => {
                  const disabled = level === "Critical" && !isCriticalEligible;
                  const selected = form.priorityLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      disabled={disabled}
                      onClick={() => handlePriorityLevelChange(level)}
                      className={`text-left rounded-xl p-3 border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        selected
                          ? level === "Critical"
                            ? "bg-amber-500/15 border-amber-400/55 text-white"
                            : "bg-[#4E85BF]/20 border-[#89AACC]/55 text-white"
                          : "bg-white/[0.03] border-white/10 text-neutral-300 hover:border-white/25"
                      }`}
                    >
                      <div className="text-xs font-semibold">{level}</div>
                      <div className="text-[10px] text-neutral-400 mt-0.5">
                        {level === "Normal"
                          ? "Standard rotating campaign"
                          : level === "High"
                            ? "Prominent glow & higher rank"
                            : "Overrides other announcements"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA Configuration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="ann-cta-text" className="text-[11px] font-mono-tech text-neutral-400">
                    CTA Button Text
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    {CTA_LABEL_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, ctaText: preset }))}
                        className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 text-[10px] font-mono-tech text-neutral-300 cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="ann-cta-text"
                  type="text"
                  maxLength={36}
                  value={form.ctaText}
                  onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                  placeholder="Explore Now, Contact Us, Get Started..."
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label htmlFor="ann-cta-url" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  CTA Destination URL
                </label>
                <input
                  id="ann-cta-url"
                  type="text"
                  maxLength={500}
                  value={form.ctaUrl}
                  onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                  placeholder="/contact/ or https://www.karviontechnologies.in/pricing/"
                  className={`w-full bg-white/5 border rounded-xl px-3.5 py-2 text-xs text-white ${
                    urlValidation.ok ? "border-white/15" : "border-red-400/60"
                  }`}
                />
                {!urlValidation.ok ? (
                  <p className="text-[11px] text-red-300 mt-1">{urlValidation.error}</p>
                ) : null}
              </div>
            </div>

            {/* Scheduling, Expiration & Live Countdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ann-start" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  Start Date &amp; Time <span className="text-neutral-500">(optional, local time)</span>
                </label>
                <input
                  id="ann-start"
                  type="datetime-local"
                  value={form.startLocal}
                  onChange={(e) => setForm({ ...form, startLocal: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label htmlFor="ann-expires" className="text-[11px] font-mono-tech text-neutral-400">
                    Expiration Date &amp; Time <span className="text-neutral-500">(auto-hides)</span>
                  </label>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono-tech">
                    {[
                      { label: "+24h", h: 24 },
                      { label: "+3d", h: 72 },
                      { label: "+7d", h: 168 },
                      { label: "Clear", h: null },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => applyExpiryPreset(preset.h)}
                        className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/15 text-neutral-300 cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  id="ann-expires"
                  type="datetime-local"
                  value={form.expiresLocal}
                  onChange={(e) => setForm({ ...form, expiresLocal: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
            </div>

            {/* Live Countdown Configuration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <label className="inline-flex items-center gap-2.5 text-xs text-neutral-200 cursor-pointer py-2">
                <input
                  type="checkbox"
                  checked={form.countdownEnabled}
                  onChange={(e) => setForm({ ...form, countdownEnabled: e.target.checked })}
                  className="accent-[#89AACC]"
                />
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#89AACC]" />
                  Show Live Countdown Timer (requires expiration time)
                </span>
              </label>

              <div>
                <label htmlFor="ann-cd-label" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  Countdown Label
                </label>
                <input
                  id="ann-cd-label"
                  type="text"
                  maxLength={32}
                  disabled={!form.countdownEnabled}
                  value={form.countdownLabel}
                  onChange={(e) => setForm({ ...form, countdownLabel: e.target.value })}
                  placeholder="Ends in"
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white disabled:opacity-50"
                />
              </div>
            </div>

            {/* Display, Priority Score & Ticker Behavior */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="ann-priority" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  Fine Priority Rank: <span className="text-white font-semibold">{form.priority}</span>
                </label>
                <input
                  id="ann-priority"
                  type="range"
                  min={form.priorityLevel === "Critical" ? 95 : form.priorityLevel === "High" ? 70 : 1}
                  max={form.priorityLevel === "Critical" ? 100 : form.priorityLevel === "High" ? 94 : 69}
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                  className="w-full accent-[#89AACC] cursor-pointer"
                />
              </div>

              <div>
                <label htmlFor="ann-duration" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  Rotation Duration (seconds)
                </label>
                <input
                  id="ann-duration"
                  type="number"
                  min={3}
                  max={60}
                  value={form.displayDurationSec}
                  onChange={(e) => setForm({ ...form, displayDurationSec: Number(e.target.value) || 7 })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label htmlFor="ann-speed" className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                  Scrolling Speed
                </label>
                <select
                  id="ann-speed"
                  value={form.scrollSpeed}
                  onChange={(e) =>
                    setForm({ ...form, scrollSpeed: e.target.value as AnnouncementScrollSpeed })
                  }
                  className="w-full bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  {ANNOUNCEMENT_SCROLL_SPEEDS.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp === "slow"
                        ? "Slow — Calm & Readable"
                        : sp === "fast"
                          ? "Fast — Energetic"
                          : "Normal — Balanced"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap items-center gap-6 text-xs text-neutral-200 pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="accent-[#89AACC]"
                />
                <span>Active (visible within schedule)</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.notifySubscribers}
                  onChange={(e) => setForm({ ...form, notifySubscribers: e.target.checked })}
                  className="accent-[#89AACC]"
                />
                <span>Email confirmed subscribers on publish</span>
              </label>

              <span className="text-[11px] font-mono-tech text-[#89AACC]">
                Continuous moving ticker &amp; luminous border active · Visitor cross/dismiss disabled
              </span>
            </div>

            {/* Submit Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#4E85BF] to-[#89AACC] text-[#0A0A0A] font-semibold text-xs cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                {saving ? "Publishing..." : form.id ? "Save & Sync Live" : "Publish Instantly"}
              </button>

              {!form.id && form.isActive ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={(e) => handleSave(e, false)}
                  className="px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer disabled:opacity-50"
                >
                  Save as Disabled Draft
                </button>
              ) : null}
            </div>
          </form>

          {/* Existing Announcements Manager */}
          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">
                Manage Announcements ({filteredList.length})
              </h2>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: "all", label: `All (${counts.all})` },
                    { id: "active", label: `Live (${counts.active})` },
                    { id: "scheduled", label: `Scheduled (${counts.scheduled})` },
                    { id: "expired", label: `Expired (${counts.expired})` },
                    { id: "disabled", label: `Disabled (${counts.disabled})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterStatus(f.id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-mono-tech border transition-colors cursor-pointer ${
                      filterStatus === f.id
                        ? "bg-[#4E85BF]/20 text-white border-[#89AACC]/50"
                        : "bg-white/[0.03] text-neutral-400 border-white/10 hover:text-white"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredList.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-xs text-neutral-400">
                No announcements match this filter. When no announcements are live, the homepage indicator stays cleanly hidden.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredList.map((item) => {
                  const lifecycle = getAnnouncementLifecycleStatus(item, nowMs);
                  const badge = lifecycleBadge(lifecycle);
                  const IconComp = ICON_PREVIEW_MAP[item.icon];
                  const tier = derivePriorityLevel(item.priority, item.priorityLevel);

                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-white/[0.025] border border-white/10 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono-tech uppercase ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono-tech uppercase ${
                              tier === "Critical"
                                ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                                : tier === "High"
                                  ? "bg-[#4E85BF]/20 text-[#89AACC] border-[#89AACC]/40"
                                  : "bg-white/5 text-neutral-300 border-white/15"
                            }`}
                          >
                            {tier} ({item.priority})
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-[#C8D1DC]">
                            {IconComp ? <IconComp className="w-3 h-3 text-[#89AACC]" /> : null}
                            {item.category}
                          </span>
                          {item.countdownEnabled && item.expiresAt ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-[#89AACC]">
                              <Clock className="w-3 h-3" /> Countdown
                            </span>
                          ) : null}
                          <span className="text-[11px] font-mono-tech text-neutral-500">
                            {item.displayDurationSec}s
                            {item.scrollingEnabled ? ` · Ticker (${item.scrollSpeed})` : ""}
                          </span>
                        </div>

                        <div className="text-sm font-semibold text-white">{item.title}</div>
                        <p className="text-xs text-neutral-300 leading-relaxed">{item.message}</p>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-tech text-neutral-400 pt-0.5">
                          {item.ctaUrl ? (
                            <span>
                              CTA: <strong className="text-white">{item.ctaText || "Learn More"}</strong> →{" "}
                              <span className="text-[#89AACC]">{item.ctaUrl}</span>
                            </span>
                          ) : null}
                          {item.startAt ? <span>Starts: {formatIstDateTime(item.startAt)}</span> : null}
                          {item.expiresAt ? (
                            <span>Expires: {formatIstDateTime(item.expiresAt)}</span>
                          ) : (
                            <span>No expiration</span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePriorityStep(item, 10)}
                          title="Increase priority by 10"
                          aria-label={`Increase priority for ${item.title}`}
                          className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handlePriorityStep(item, -10)}
                          title="Decrease priority by 10"
                          aria-label={`Decrease priority for ${item.title}`}
                          className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleQuickToggle(item)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs cursor-pointer ${
                            item.isActive
                              ? "bg-amber-500/15 border-amber-500/35 text-amber-200 hover:bg-amber-500/25"
                              : "bg-emerald-500/15 border-emerald-500/35 text-emerald-200 hover:bg-emerald-500/25"
                          }`}
                        >
                          {item.isActive ? (
                            <>
                              <Pause className="w-3.5 h-3.5" /> Disable
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" /> Enable
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/newsletter/", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                action: "broadcastAnnouncement",
                                id: item.id,
                                force: true,
                              }),
                            });
                            const json = await res.json().catch(() => null);
                            if (res.ok && json?.ok) {
                              onNotify(`Dispatched update email to ${json.data?.sentCount ?? 0} subscribers.`);
                            } else {
                              onNotify(json?.error?.message || "Failed to email announcement.");
                            }
                          }}
                          title="Send this update to confirmed email subscribers"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#89AACC]/15 border border-[#89AACC]/35 text-xs text-white hover:bg-[#89AACC]/25 cursor-pointer"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#89AACC]" /> Email Alert
                        </button>

                        <button
                          type="button"
                          onClick={() => loadForEdit(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]/50 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => duplicateAnnouncement(item)}
                          title="Duplicate as draft"
                          className="p-2 rounded-xl bg-white/5 border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        {confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="px-3 py-1.5 rounded-xl bg-red-500 text-white font-semibold text-xs cursor-pointer"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-xl bg-white/5 text-neutral-300 text-xs cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 hover:bg-red-500/20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
