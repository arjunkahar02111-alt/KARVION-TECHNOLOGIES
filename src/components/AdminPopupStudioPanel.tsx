"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  BarChart3,
  Check,
  Copy,
  Edit3,
  Expand,
  Eye,
  ImagePlus,
  Laptop,
  Layers,
  Loader2,
  Monitor,
  Palette,
  Pause,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Sliders,
  Smartphone,
  Sparkles,
  Tablet,
  Target,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import { AdminPopupAiAssistant } from "@/components/AdminPopupAiAssistant";
import { PopupImageCropModal } from "@/components/PopupImageCropModal";
import { PopupRenderer } from "@/components/PopupRenderer";
import {
  createDefaultPopupCampaign,
  getPopupRuntimeStatus,
  KARVION_COLOR_PRESETS,
  POPUP_ANIMATION_OPTIONS,
  POPUP_CTA_PRESETS,
  POPUP_LAYOUT_OPTIONS,
} from "@/lib/popups";
import type {
  PopupAnalyticsSummary,
  PopupAnimationPreset,
  PopupAspectRatio,
  PopupCampaign,
  PopupDeviceTarget,
  PopupEventType,
  PopupLayoutTemplate,
  PopupMediaAsset,
  PopupStatus,
} from "@/lib/types";

type EditorTab = "content" | "media" | "style" | "targeting";
type PreviewViewport = "desktop" | "tablet" | "mobile";

const STUDIO_STARTERS: Array<{
  label: string;
  build: () => PopupCampaign;
}> = [
  {
    label: "Welcome Popup",
    build: () =>
      createDefaultPopupCampaign({
        name: "Welcome to KARVION TECHNOLOGIES",
        layout: "welcome",
        badgeText: "WELCOME TO KARVION",
        heading: "Welcome to KARVION TECHNOLOGIES",
        subtitle: "Software, AI Systems, APIs & Hardened Infrastructure",
        description:
          "Partner with our engineering team to build secure full-stack platforms, authorized pentest engagements, or custom AI workflows.",
        primaryCtaLabel: "Explore Services",
        primaryCtaUrl: "/services/",
        secondaryCtaLabel: "Contact Us",
        secondaryCtaUrl: "/contact/",
        targeting: {
          visitorType: "first_time",
          devices: ["desktop", "mobile", "tablet"],
          pagePatterns: ["/"],
          excludePatterns: ["/admin/*", "/portal/*", "/kv-console-94x7/*"],
          sectionSelector: "",
          triggerType: "delay",
          delaySeconds: 4,
          scrollPercent: 30,
          frequencyMode: "once_session",
          frequencyDays: 7,
        },
      }),
  },
  {
    label: "AI Product Launch",
    build: () =>
      createDefaultPopupCampaign({
        name: "Discover Our Latest AI Products",
        layout: "product_launch",
        badgeText: "PRODUCT SPOTLIGHT",
        heading: "Discover Karvion AI Studio & RAG Gateways",
        subtitle: "Multi-Tenant LLM Governance & Private Knowledge Search",
        description:
          "Deploy document-grounded assistants with prompt-injection guards, deterministic token budgets, and full audit telemetry.",
        primaryCtaLabel: "Explore Products",
        primaryCtaUrl: "/products/karvion-ai-studio/",
        secondaryCtaLabel: "Read AI Guide",
        secondaryCtaUrl: "/blog/production-llm-gateways-prompt-injection-defense-and-token-budgeting/",
        media: {
          desktopImageUrl: "/images/blog/llm-gateway-security-cover.jpg",
          mobileImageUrl: "",
          imageAlt: "Karvion AI Gateway Prism Visual",
          aspectRatio: "16:9",
          imagePosition: "top",
          imageFit: "cover",
          overlayOpacity: 25,
        },
      }),
  },
  {
    label: "Cybersecurity Offer",
    build: () =>
      createDefaultPopupCampaign({
        name: "New Cybersecurity Services Available",
        layout: "special_offer",
        badgeText: "SECURITY AUDITING",
        heading: "Book an Authorized Web & API Penetration Test",
        subtitle: "OWASP Top 10, AuthZ/IDOR Verification & Remediation Playbooks",
        description:
          "Receive manual vulnerability validation, executive risk summaries, and actionable developer fix guides before launch.",
        primaryCtaLabel: "Request Security Scope",
        primaryCtaUrl: "/services/penetration-testing/",
        secondaryCtaLabel: "Learn More",
        secondaryCtaUrl: "/security-center/",
        media: {
          desktopImageUrl: "/images/blog/security-architecture-cover.jpg",
          mobileImageUrl: "",
          imageAlt: "Karvion Cybersecurity Defense Visual",
          aspectRatio: "16:9",
          imagePosition: "right",
          imageFit: "cover",
          overlayOpacity: 30,
        },
      }),
  },
  {
    label: "Newsletter Card",
    build: () =>
      createDefaultPopupCampaign({
        name: "Engineering Digest Opt-In",
        layout: "newsletter",
        badgeText: "INSTANT ALERTS",
        heading: "Get Instant Blog & Platform Release Alerts",
        subtitle: "Delivered cleanly to your inbox—no fluff or noise.",
        description:
          "Receive new technical guides, security advisories, and cloud infrastructure updates the moment they go live.",
        enableNewsletterCapture: true,
        primaryCtaLabel: "Subscribe Now",
        primaryCtaUrl: "",
        secondaryCtaLabel: "",
        secondaryCtaUrl: "",
        media: {
          desktopImageUrl: "/images/blog/api-automation-cover.jpg",
          mobileImageUrl: "",
          imageAlt: "Karvion Engineering Digest Visual",
          aspectRatio: "16:9",
          imagePosition: "top",
          imageFit: "cover",
          overlayOpacity: 25,
        },
      }),
  },
  {
    label: "Minimal Toast",
    build: () =>
      createDefaultPopupCampaign({
        name: "Cloud & VPS Infrastructure Notice",
        layout: "minimal_toast",
        badgeText: "MANAGED CLOUD",
        heading: "Hardened NVMe VPS Clusters Ready",
        subtitle: "Docker, Nginx TLS 1.3 & Off-Site Restic Backups",
        description: "Launch pre-hardened Ubuntu servers managed by Karvion DevOps engineers.",
        primaryCtaLabel: "Explore VPS & Cloud",
        primaryCtaUrl: "/vps-cloud/",
        secondaryCtaLabel: "",
        secondaryCtaUrl: "",
        media: {
          desktopImageUrl: "/images/blog/cloud-vps-cluster-cover.jpg",
          mobileImageUrl: "",
          imageAlt: "Karvion Cloud Infrastructure Cluster",
          aspectRatio: "16:9",
          imagePosition: "top",
          imageFit: "cover",
          overlayOpacity: 25,
        },
      }),
  },
];

function formatLayoutLabel(layout: string): string {
  return layout
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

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
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function AdminPopupStudioPanel({
  onStatusMessage,
}: {
  onStatusMessage: (msg: string) => void;
}) {
  const [campaigns, setCampaigns] = useState<PopupCampaign[]>([]);
  const [analytics, setAnalytics] = useState<PopupAnalyticsSummary | null>(null);
  const [uploadedMedia, setUploadedMedia] = useState<PopupMediaAsset[]>([]);
  const [projectAssets, setProjectAssets] = useState<Array<{ url: string; name: string; folder: string }>>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingBatch, setUploadingBatch] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editorTab, setEditorTab] = useState<EditorTab>("content");
  const [draft, setDraft] = useState<PopupCampaign>(() => createDefaultPopupCampaign());

  const [statusFilter, setStatusFilter] = useState<"ALL" | PopupStatus>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewViewport, setPreviewViewport] = useState<PreviewViewport>("desktop");
  const [fullScreenPreview, setFullScreenPreview] = useState(false);
  const [animationReplayKey, setAnimationReplayKey] = useState(0);
  const [lastPreviewEvent, setLastPreviewEvent] = useState<string>("");

  const [cropTargetSlot, setCropTargetSlot] = useState<"desktop" | "mobile">("desktop");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [mediaSlotPicker, setMediaSlotPicker] = useState<"desktop" | "mobile">("desktop");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [popRes, medRes] = await Promise.all([
        fetch("/api/admin/popups/", { cache: "no-store" }),
        fetch("/api/admin/popup-media/", { cache: "no-store" }),
      ]);
      const popJson = await popRes.json().catch(() => null);
      const medJson = await medRes.json().catch(() => null);
      if (popRes.ok && popJson?.ok) {
        setCampaigns(popJson.data.campaigns || []);
        setAnalytics(popJson.data.analytics || null);
      }
      if (medRes.ok && medJson?.ok) {
        setUploadedMedia(medJson.data.uploaded || []);
        setProjectAssets(medJson.data.projectAssets || []);
      }
    } catch {
      onStatusMessage("Failed to load Smart Popup Studio data.");
    } finally {
      setLoading(false);
    }
  }, [onStatusMessage]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const metricsMap = useMemo(() => {
    const m = new Map<string, PopupAnalyticsSummary["byCampaign"][number]>();
    for (const row of analytics?.byCampaign || []) m.set(row.popupId, row);
    return m;
  }, [analytics]);

  const filteredCampaigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.heading.toLowerCase().includes(q) ||
        c.layout.toLowerCase().includes(q)
      );
    });
  }, [campaigns, statusFilter, searchQuery]);

  const handleSaveCampaign = async (overrideStatus?: PopupStatus) => {
    setSaving(true);
    try {
      const payload: PopupCampaign = {
        ...draft,
        status: overrideStatus || draft.status,
      };
      const isExisting = Boolean(payload.id && campaigns.some((c) => c.id === payload.id));
      const res = await fetch("/api/admin/popups/", {
        method: isExisting ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        onStatusMessage(json?.error?.message || "Failed to save popup campaign.");
        return;
      }
      onStatusMessage(`Popup campaign "${json.data.name}" saved (${json.data.status}).`);
      setDraft(json.data);
      setEditorOpen(false);
      await loadAll();
    } catch {
      onStatusMessage("Network error while saving campaign.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusTransition = async (campaign: PopupCampaign, nextStatus: PopupStatus) => {
    const res = await fetch("/api/admin/popups/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: campaign.id, status: nextStatus }),
    });
    if (res.ok) {
      onStatusMessage(`Campaign "${campaign.name}" updated to ${nextStatus}.`);
      await loadAll();
    }
  };

  const handleDuplicate = async (campaign: PopupCampaign) => {
    const res = await fetch("/api/admin/popups/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", id: campaign.id }),
    });
    if (res.ok) {
      onStatusMessage(`Duplicated "${campaign.name}" as Draft.`);
      await loadAll();
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    const res = await fetch(`/api/admin/popups/?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setConfirmDeleteId(null);
      if (draft.id === id) setEditorOpen(false);
      onStatusMessage("Popup campaign deleted.");
      await loadAll();
    }
  };

  const handleFilesSelected = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (list.length === 0) {
      onStatusMessage("Please select valid PNG, JPG, WebP, or GIF image files.");
      return;
    }
    if (list.length === 1) {
      // Single file opens the interactive Crop & WebP optimizer Studio immediately!
      setCropTargetSlot(mediaSlotPicker);
      setCropFile(list[0]);
      return;
    }

    // Multiple files upload cleanly as a batch
    setUploadingBatch(true);
    try {
      const formData = new FormData();
      for (const f of list.slice(0, 8)) {
        formData.append("files", f, f.name);
      }
      const res = await fetch("/api/admin/popup-media/", {
        method: "POST",
        body: formData,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        onStatusMessage(json?.error?.message || "Multi-image upload failed.");
        return;
      }
      onStatusMessage(`Uploaded ${json.data.assets?.length || 1} image asset(s) to persistent media storage.`);
      if (json.data.asset?.url) {
        setDraft((prev) => ({
          ...prev,
          media: {
            ...prev.media,
            [mediaSlotPicker === "mobile" ? "mobileImageUrl" : "desktopImageUrl"]: json.data.asset.url,
          },
        }));
      }
      await loadAll();
    } finally {
      setUploadingBatch(false);
    }
  };

  const handleDeleteMedia = async (assetId: string, assetUrl: string) => {
    const res = await fetch(`/api/admin/popup-media/?id=${encodeURIComponent(assetId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setDraft((prev) => ({
        ...prev,
        media: {
          ...prev.media,
          desktopImageUrl: prev.media.desktopImageUrl === assetUrl ? "" : prev.media.desktopImageUrl,
          mobileImageUrl: prev.media.mobileImageUrl === assetUrl ? "" : prev.media.mobileImageUrl,
        },
      }));
      onStatusMessage("Media asset removed.");
      await loadAll();
    }
  };

  const toggleDeviceTarget = (dev: PopupDeviceTarget) => {
    setDraft((prev) => {
      const exists = prev.targeting.devices.includes(dev);
      const next = exists
        ? prev.targeting.devices.filter((d) => d !== dev)
        : [...prev.targeting.devices, dev];
      return {
        ...prev,
        targeting: {
          ...prev.targeting,
          devices: next.length > 0 ? next : [dev],
        },
      };
    });
  };

  return (
    <div className="space-y-8">
      {/* Header & Starter Blueprints */}
      <div className="relative rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-5 overflow-hidden">
        <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[10.5px] font-tech font-semibold uppercase tracking-[0.18em] text-sky-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              KARVION SMART POPUP STUDIO
            </div>
            <h2 className="font-tech text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
              Custom Popups, Persistent Image Manager &amp; Targeting Engine
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Upload &amp; crop custom images, customize typography and animations, target first-time or returning visitors, and publish safely.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAll()}
              className="interactive-press px-3.5 py-2 rounded-full bg-white/[0.05] border border-white/[0.12] hover:border-sky-400/45 text-xs text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-sky-300 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(createDefaultPopupCampaign());
                setEditorTab("content");
                setEditorOpen(true);
              }}
              className="interactive-press px-5 py-2 rounded-full accent-gradient text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-[0_6px_22px_rgba(56,189,248,0.28)]"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Blank Popup
            </button>
          </div>
        </div>

        {/* Starter Blueprint Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/[0.08]">
          <span className="text-[10.5px] font-mono-tech uppercase tracking-[0.14em] text-slate-400 mr-1">
            Quick Templates:
          </span>
          {STUDIO_STARTERS.map((starter) => (
            <motion.button
              key={starter.label}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                setDraft(starter.build());
                setEditorTab("content");
                setEditorOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#090e18] border border-white/[0.11] hover:border-sky-400/50 hover:bg-sky-400/[0.08] text-xs text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            >
              <Sparkles className="w-3 h-3 text-sky-300" />
              {starter.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* KPI Metrics & Animated Obsidian Trend Chart */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: "Active Campaigns", value: analytics?.activeCampaigns ?? 0, tone: "text-sky-300" },
          { label: "Total Impressions", value: analytics?.totalImpressions ?? 0, tone: "text-white" },
          { label: "Unique Visitors", value: analytics?.uniqueVisitors ?? 0, tone: "text-slate-200" },
          { label: "CTA Clicks", value: analytics?.totalClicks ?? 0, tone: "text-emerald-300" },
          { label: "Overall CTR", value: `${analytics?.overallCtrPct ?? 0}%`, tone: "text-indigo-300" },
        ].map((kpi) => (
          <motion.div
            key={kpi.label}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="kinetic-card rounded-2xl p-4 sm:p-5 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-colors"
          >
            <div className="text-[10.5px] font-mono-tech uppercase tracking-wider text-slate-400">{kpi.label}</div>
            <div className={`font-tech text-2xl sm:text-3xl font-bold tabular-nums mt-1.5 ${kpi.tone}`}>{kpi.value}</div>
          </motion.div>
        ))}
      </div>

      {/* KARVION AI Campaign & Design Assistant */}
      <AdminPopupAiAssistant
        draft={draft}
        onStatusMessage={onStatusMessage}
        onApplyPatch={(patch, openBuilder) => {
          setDraft((prev) => ({
            ...prev,
            ...patch,
            style: patch.style ? { ...prev.style, ...patch.style } : prev.style,
            media: patch.media ? { ...prev.media, ...patch.media } : prev.media,
            targeting: patch.targeting ? { ...prev.targeting, ...patch.targeting } : prev.targeting,
          }));
          if (openBuilder) setEditorOpen(true);
        }}
      />

      {analytics && analytics.dailyTrend.length > 0 ? (
        <div className="relative rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-4 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 font-tech text-sm font-bold tracking-tight text-white">
              <BarChart3 className="w-4 h-4 text-sky-300" />
              30-Day Popup Performance Trend
            </span>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono-tech">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-sky-500/50 to-sky-300" aria-hidden="true" />
                Impressions
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm bg-gradient-to-t from-emerald-500/60 to-emerald-300" aria-hidden="true" />
                Clicks
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-slate-300 tabular-nums">
                Conversions: {analytics.totalConversions}
              </span>
            </div>
          </div>
          <div className="relative rounded-2xl bg-[#060911] border border-white/[0.07] p-4">
            <div className="pointer-events-none absolute inset-x-4 top-4 bottom-8 flex flex-col justify-between" aria-hidden="true">
              <div className="border-t border-dashed border-white/[0.06]" />
              <div className="border-t border-dashed border-white/[0.06]" />
              <div className="border-t border-white/[0.08]" />
            </div>
            <div className="relative flex items-end gap-2.5 h-28 pt-2 overflow-x-auto">
              {(() => {
                const slice = analytics.dailyTrend.slice(-14);
                const maxVal = Math.max(1, ...slice.map((d) => d.impressions));
                return slice.map((d, idx) => {
                  const impH = Math.max(8, Math.round((d.impressions / maxVal) * 80));
                  const clkH = Math.max(d.clicks > 0 ? 8 : 0, Math.round((d.clicks / maxVal) * 80));
                  return (
                    <div
                      key={d.date}
                      className="group/bar flex flex-col items-center gap-1.5 min-w-[40px] flex-1"
                      title={`${d.date}: ${d.impressions} impressions, ${d.clicks} clicks`}
                    >
                      <div className="flex items-end gap-1 h-[84px]">
                        <motion.div
                          initial={{ scaleY: 0, opacity: 0.4 }}
                          animate={{ scaleY: 1, opacity: 1 }}
                          transition={{ duration: 0.7, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                          style={{ height: `${impH}px`, transformOrigin: "bottom" }}
                          className="w-3 rounded-t-md bg-gradient-to-t from-sky-500/45 to-sky-300 group-hover/bar:from-sky-400/70 group-hover/bar:to-white transition-colors"
                        />
                        {clkH > 0 ? (
                          <motion.div
                            initial={{ scaleY: 0, opacity: 0.4 }}
                            animate={{ scaleY: 1, opacity: 1 }}
                            transition={{ duration: 0.7, delay: 0.08 + idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                            style={{ height: `${clkH}px`, transformOrigin: "bottom" }}
                            className="w-3 rounded-t-md bg-gradient-to-t from-emerald-500/60 to-emerald-300"
                          />
                        ) : null}
                      </div>
                      <span className="text-[10px] font-mono-tech text-slate-400 tabular-nums">{d.date.slice(5)}</span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      ) : null}

      {/* Visual Builder + Live Preview Split Workspace */}
      <AnimatePresence initial={false}>
      {editorOpen ? (
        <motion.div
          key="popup-builder-workspace"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="relative rounded-3xl border border-sky-400/25 bg-[#090e18] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)]"
        >
          <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
          <div className="px-6 py-4 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-[#0b101b]/95">
            <div className="flex items-center gap-2.5">
              <span className="font-tech text-sm sm:text-[15px] font-bold tracking-tight text-white">
                {campaigns.some((c) => c.id === draft.id) ? `Editing: ${draft.name}` : "New Popup Campaign"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech bg-sky-400/15 text-sky-200 border border-sky-400/35">
                {draft.status}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveCampaign("Draft")}
                className="interactive-press px-4 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.14] text-xs text-slate-200 hover:text-white cursor-pointer disabled:opacity-50"
              >
                Save Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveCampaign("Published")}
                className="interactive-press px-4 py-1.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-[0_6px_20px_rgba(56,189,248,0.28)]"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Publish Live
              </button>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close popup builder"
                className="p-1.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-slate-400 hover:text-white hover:border-white/20 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12">
            {/* LEFT: Studio Inspector Controls */}
            <div className="xl:col-span-6 p-6 border-b xl:border-b-0 xl:border-r border-white/10 space-y-5 max-h-[820px] overflow-y-auto">
              {/* Sub-navigation */}
              <div className="flex flex-wrap gap-1.5 pb-3 border-b border-white/10">
                {[
                  { id: "content" as const, label: "1. Layout & Copy", icon: Edit3 },
                  { id: "media" as const, label: "2. Media & Uploader", icon: ImagePlus },
                  { id: "style" as const, label: "3. Style & Colors", icon: Palette },
                  { id: "targeting" as const, label: "4. Targeting & Motion", icon: Target },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setEditorTab(t.id)}
                      className={`px-3 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5 border cursor-pointer ${
                        editorTab === t.id
                          ? "bg-[#4E85BF]/20 text-white border-[#89AACC]/60"
                          : "bg-white/5 text-neutral-400 border-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: LAYOUT & MESSAGE EDITOR */}
              {editorTab === "content" && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-tech text-neutral-400 mb-1">Campaign Name (Internal)</label>
                      <input
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        placeholder="e.g. Q4 Product Launch Welcome"
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-neutral-400 mb-1">Popup Layout Template</label>
                      <select
                        aria-label="Popup layout template"
                        value={draft.layout}
                        onChange={(e) => {
                          const nextLayout = e.target.value as PopupLayoutTemplate;
                          setDraft({
                            ...draft,
                            layout: nextLayout,
                            enableNewsletterCapture: nextLayout === "newsletter" ? true : draft.enableNewsletterCapture,
                          });
                        }}
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                      >
                        {POPUP_LAYOUT_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono-tech text-neutral-400 mb-1">Badge / Eyebrow Label</label>
                      <input
                        value={draft.badgeText}
                        onChange={(e) => setDraft({ ...draft, badgeText: e.target.value })}
                        placeholder="KARVION STUDIO"
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block font-mono-tech text-neutral-400 mb-1">Campaign Tracking ID</label>
                      <input
                        value={draft.trackingId}
                        onChange={(e) => setDraft({ ...draft, trackingId: e.target.value })}
                        placeholder="hero-promo-2026"
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono-tech text-neutral-400 mb-1">Main Heading</label>
                    <input
                      value={draft.heading}
                      onChange={(e) => setDraft({ ...draft, heading: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-tech text-neutral-400 mb-1">Subtitle</label>
                    <input
                      value={draft.subtitle}
                      onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-tech text-neutral-400 mb-1">
                      Description <span className="text-neutral-500">(supports **bold** &amp; blank lines safely)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="block font-mono-tech text-neutral-400 mb-1">Additional Details (Optional)</label>
                    <textarea
                      rows={2}
                      value={draft.additionalText}
                      onChange={(e) => setDraft({ ...draft, additionalText: e.target.value })}
                      placeholder="Optional secondary highlights or eligibility note..."
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <label className="inline-flex items-center gap-2 text-neutral-200 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={draft.enableNewsletterCapture}
                      onChange={(e) => setDraft({ ...draft, enableNewsletterCapture: e.target.checked })}
                      className="accent-[#89AACC]"
                    />
                    Include Interactive Email Subscription Form (connects to Karvion instant alerts)
                  </label>

                  {/* Primary & Secondary CTA Presets */}
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-mono-tech text-neutral-400">CTA Presets:</span>
                      {POPUP_CTA_PRESETS.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() =>
                            setDraft({ ...draft, primaryCtaLabel: p.label, primaryCtaUrl: p.url })
                          }
                          className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-neutral-300 hover:text-white cursor-pointer"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={draft.primaryCtaLabel}
                        onChange={(e) => setDraft({ ...draft, primaryCtaLabel: e.target.value })}
                        placeholder="Primary Button Label"
                        className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                      <input
                        value={draft.primaryCtaUrl}
                        onChange={(e) => setDraft({ ...draft, primaryCtaUrl: e.target.value })}
                        placeholder="Primary URL (/products/ or https://...)"
                        className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                      <input
                        value={draft.secondaryCtaLabel}
                        onChange={(e) => setDraft({ ...draft, secondaryCtaLabel: e.target.value })}
                        placeholder="Secondary Button Label (optional)"
                        className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                      <input
                        value={draft.secondaryCtaUrl}
                        onChange={(e) => setDraft({ ...draft, secondaryCtaUrl: e.target.value })}
                        placeholder="Secondary URL (empty = close)"
                        className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono-tech text-neutral-400 mb-1">Footer Note</label>
                    <input
                      value={draft.footerText}
                      onChange={(e) => setDraft({ ...draft, footerText: e.target.value })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: CUSTOM IMAGE UPLOAD & ASSET LIBRARY */}
              {editorTab === "media" && (
                <div className="space-y-5 text-xs">
                  {/* Target Slot Selector */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-neutral-300">Assign Image To Slot:</span>
                    <div className="flex items-center gap-2">
                      {(["desktop", "mobile"] as const).map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setMediaSlotPicker(slot)}
                          className={`px-3 py-1 rounded-full font-mono-tech border cursor-pointer ${
                            mediaSlotPicker === slot
                              ? "bg-[#4E85BF]/20 text-white border-[#89AACC]"
                              : "bg-white/5 text-neutral-400 border-white/10"
                          }`}
                        >
                          {slot === "desktop" ? "Desktop / Default Image" : "Mobile Variant (Optional)"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Drag & Drop Upload Box */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer.files?.length) {
                        void handleFilesSelected(e.dataTransfer.files);
                      }
                    }}
                    className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                      dragActive ? "border-[#89AACC] bg-[#89AACC]/10" : "border-white/15 bg-white/[0.02]"
                    }`}
                  >
                    <UploadCloud className="w-7 h-7 text-[#89AACC] mx-auto mb-2" />
                    <div className="font-medium text-white">
                      Drag &amp; drop images here, or browse from your computer
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Supports PNG, JPG, WebP, and GIF (up to 3.5 MB). Single upload opens interactive Crop &amp; WebP optimizer; multi-select uploads batch directly.
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) {
                          void handleFilesSelected(e.target.files);
                          e.target.value = "";
                        }
                      }}
                    />
                    <button
                      type="button"
                      disabled={uploadingBatch}
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-3 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/15 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {uploadingBatch ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ImagePlus className="w-3.5 h-3.5 text-[#89AACC]" />}
                      Browse &amp; Upload Images
                    </button>
                  </div>

                  {/* Active Slot Preview & Positioning */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono-tech text-neutral-400">Desktop Image URL</span>
                        {draft.media.desktopImageUrl ? (
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, media: { ...draft.media, desktopImageUrl: "" } })}
                            className="text-[11px] text-red-400 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        ) : null}
                      </div>
                      <input
                        value={draft.media.desktopImageUrl}
                        onChange={(e) => setDraft({ ...draft, media: { ...draft.media, desktopImageUrl: e.target.value } })}
                        placeholder="/api/media/... or /images/..."
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono-tech text-neutral-400">Mobile Image URL (Optional)</span>
                        {draft.media.mobileImageUrl ? (
                          <button
                            type="button"
                            onClick={() => setDraft({ ...draft, media: { ...draft.media, mobileImageUrl: "" } })}
                            className="text-[11px] text-red-400 hover:underline cursor-pointer"
                          >
                            Clear
                          </button>
                        ) : null}
                      </div>
                      <input
                        value={draft.media.mobileImageUrl}
                        onChange={(e) => setDraft({ ...draft, media: { ...draft.media, mobileImageUrl: e.target.value } })}
                        placeholder="Optional mobile override..."
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Aspect Ratio</label>
                      <select
                        aria-label="Image aspect ratio"
                        value={draft.media.aspectRatio}
                        onChange={(e) =>
                          setDraft({ ...draft, media: { ...draft.media, aspectRatio: e.target.value as PopupAspectRatio } })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="16:9">16:9 Widescreen</option>
                        <option value="4:3">4:3 Standard</option>
                        <option value="3:2">3:2 Editorial</option>
                        <option value="1:1">1:1 Square</option>
                        <option value="auto">Auto</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Position</label>
                      <select
                        aria-label="Image position"
                        value={draft.media.imagePosition}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            media: { ...draft.media, imagePosition: e.target.value as PopupCampaign["media"]["imagePosition"] },
                          })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="top">Top Hero</option>
                        <option value="left">Left Column</option>
                        <option value="right">Right Column</option>
                        <option value="center">Bottom / Center</option>
                        <option value="background">Full Background</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Fit</label>
                      <select
                        aria-label="Image fit"
                        value={draft.media.imageFit}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            media: { ...draft.media, imageFit: e.target.value as "cover" | "contain" },
                          })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="cover">Cover (Fill)</option>
                        <option value="contain">Contain (Full)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                        Overlay ({draft.media.overlayOpacity}%)
                      </label>
                      <input
                        type="range"
                        min={0}
                        max={85}
                        value={draft.media.overlayOpacity}
                        onChange={(e) =>
                          setDraft({ ...draft, media: { ...draft.media, overlayOpacity: Number(e.target.value) } })
                        }
                        className="w-full accent-[#89AACC] mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono-tech text-neutral-400 mb-1">Image Alt Text (Accessibility)</label>
                    <input
                      value={draft.media.imageAlt}
                      onChange={(e) => setDraft({ ...draft, media: { ...draft.media, imageAlt: e.target.value } })}
                      placeholder="Describe the popup visual clearly..."
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  {/* Persistent Uploaded Library */}
                  <div className="space-y-2">
                    <div className="font-mono-tech text-[#89AACC] uppercase tracking-wider text-[11px]">
                      Your Uploaded Popup Images ({uploadedMedia.length})
                    </div>
                    {uploadedMedia.length === 0 ? (
                      <div className="text-neutral-500 text-[11px]">
                        No custom uploads yet. Upload above or choose from existing project visuals below.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                        {uploadedMedia.map((asset) => {
                          const selected =
                            draft.media[mediaSlotPicker === "mobile" ? "mobileImageUrl" : "desktopImageUrl"] === asset.url;
                          return (
                            <div
                              key={asset.id}
                              className={`group relative rounded-xl overflow-hidden border bg-black/50 ${
                                selected ? "border-[#89AACC] ring-1 ring-[#89AACC]" : "border-white/10"
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    media: {
                                      ...draft.media,
                                      [mediaSlotPicker === "mobile" ? "mobileImageUrl" : "desktopImageUrl"]: asset.url,
                                    },
                                  })
                                }
                                className="w-full aspect-video block cursor-pointer"
                                title={`Use ${asset.fileName}`}
                              >
                                <img src={asset.url} alt={asset.fileName} className="w-full h-full object-cover" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteMedia(asset.id, asset.url)}
                                aria-label={`Delete ${asset.fileName}`}
                                className="absolute top-1 right-1 p-1 rounded-full bg-black/75 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Built-in Project Images Picker */}
                  <div className="space-y-2">
                    <div className="font-mono-tech text-[#89AACC] uppercase tracking-wider text-[11px]">
                      Existing Project Image Assets ({projectAssets.length})
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto pr-1">
                      {projectAssets.map((asset) => {
                        const selected =
                          draft.media[mediaSlotPicker === "mobile" ? "mobileImageUrl" : "desktopImageUrl"] === asset.url;
                        return (
                          <button
                            key={asset.url}
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                media: {
                                  ...draft.media,
                                  [mediaSlotPicker === "mobile" ? "mobileImageUrl" : "desktopImageUrl"]: asset.url,
                                },
                              })
                            }
                            className={`rounded-xl overflow-hidden border bg-[#14161B] text-left cursor-pointer ${
                              selected ? "border-[#89AACC]" : "border-white/10 hover:border-white/30"
                            }`}
                          >
                            <div className="aspect-video bg-black/40">
                              <img src={asset.url} alt={asset.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="px-2 py-1 text-[10px] font-mono-tech text-neutral-300 truncate">
                              {asset.name}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: VISUAL STYLE & TYPOGRAPHY VARIABLES */}
              {editorTab === "style" && (
                <div className="space-y-4 text-xs">
                  <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-white/10">
                    <span className="font-mono-tech text-neutral-400">Brand Themes:</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          style: {
                            ...draft.style,
                            bgColor: KARVION_COLOR_PRESETS.midnightBlack,
                            surfaceColor: KARVION_COLOR_PRESETS.deepNavy,
                            textColor: KARVION_COLOR_PRESETS.pureWhite,
                            accentColor: KARVION_COLOR_PRESETS.cyan,
                            buttonColor: KARVION_COLOR_PRESETS.electricBlue,
                            buttonTextColor: KARVION_COLOR_PRESETS.pureWhite,
                          },
                        })
                      }
                      className="px-3 py-1 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/50 text-white cursor-pointer"
                    >
                      Karvion Electric Cyan
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          style: {
                            ...draft.style,
                            bgColor: "#0A0A0A",
                            surfaceColor: "#111622",
                            textColor: "#FFFFFF",
                            accentColor: "#89AACC",
                            buttonColor: "#C8D1DC",
                            buttonTextColor: "#0A0A0A",
                          },
                        })
                      }
                      className="px-3 py-1 rounded-full bg-white/5 border border-white/15 text-neutral-200 cursor-pointer"
                    >
                      Metallic Silver Obsidian
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { key: "bgColor", label: "Modal Background" },
                        { key: "surfaceColor", label: "Content Surface" },
                        { key: "textColor", label: "Primary Text" },
                        { key: "accentColor", label: "Accent / Badge" },
                        { key: "buttonColor", label: "Primary Button" },
                        { key: "buttonTextColor", label: "Button Label" },
                      ] as const
                    ).map((item) => (
                      <label key={item.key} className="block space-y-1">
                        <span className="font-mono-tech text-[11px] text-neutral-400">{item.label}</span>
                        <div className="flex items-center gap-2 bg-white/5 border border-white/15 rounded-xl px-2.5 py-1.5">
                          <input
                            type="color"
                            value={draft.style[item.key]}
                            onChange={(e) =>
                              setDraft({ ...draft, style: { ...draft.style, [item.key]: e.target.value } })
                            }
                            className="w-6 h-6 rounded bg-transparent cursor-pointer"
                          />
                          <span className="font-mono-tech text-[11px] text-white">{draft.style[item.key]}</span>
                        </div>
                      </label>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Heading Size</label>
                      <select
                        aria-label="Heading size"
                        value={draft.style.headingSize}
                        onChange={(e) =>
                          setDraft({ ...draft, style: { ...draft.style, headingSize: e.target.value as "md" | "lg" | "xl" } })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="md">Medium</option>
                        <option value="lg">Large</option>
                        <option value="xl">Extra Large</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Weight</label>
                      <select
                        aria-label="Heading weight"
                        value={draft.style.headingWeight}
                        onChange={(e) =>
                          setDraft({ ...draft, style: { ...draft.style, headingWeight: e.target.value as "600" | "700" | "800" } })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="600">Semibold (600)</option>
                        <option value="700">Bold (700)</option>
                        <option value="800">Extra Bold (800)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Text Align</label>
                      <select
                        aria-label="Text alignment"
                        value={draft.style.textAlign}
                        onChange={(e) =>
                          setDraft({ ...draft, style: { ...draft.style, textAlign: e.target.value as "left" | "center" } })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Text Placement</label>
                      <select
                        aria-label="Text placement"
                        value={draft.style.textPosition}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            style: { ...draft.style, textPosition: e.target.value as PopupCampaign["style"]["textPosition"] },
                          })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-2.5 py-2 text-white"
                      >
                        <option value="left">Left Column</option>
                        <option value="right">Right Column</option>
                        <option value="top">Above Media</option>
                        <option value="bottom">Below Media</option>
                        <option value="overlay">Overlay on Media</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div>
                      <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">
                        Radius ({draft.style.borderRadiusPx}px)
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={36}
                        value={draft.style.borderRadiusPx}
                        onChange={(e) =>
                          setDraft({ ...draft, style: { ...draft.style, borderRadiusPx: Number(e.target.value) } })
                        }
                        className="w-full accent-[#89AACC]"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">
                        Padding ({draft.style.paddingPx}px)
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={44}
                        value={draft.style.paddingPx}
                        onChange={(e) =>
                          setDraft({ ...draft, style: { ...draft.style, paddingPx: Number(e.target.value) } })
                        }
                        className="w-full accent-[#89AACC]"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-mono-tech text-neutral-400 mb-1">
                        Spacing ({draft.style.sectionGapPx}px)
                      </div>
                      <input
                        type="range"
                        min={8}
                        max={28}
                        value={draft.style.sectionGapPx}
                        onChange={(e) =>
                          setDraft({ ...draft, style: { ...draft.style, sectionGapPx: Number(e.target.value) } })
                        }
                        className="w-full accent-[#89AACC]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SMART DISPLAY RULES, SCHEDULE & ANIMATIONS */}
              {editorTab === "targeting" && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Visitor Audience</label>
                      <select
                        aria-label="Visitor audience"
                        value={draft.targeting.visitorType}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            targeting: { ...draft.targeting, visitorType: e.target.value as PopupCampaign["targeting"]["visitorType"] },
                          })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="all">All Visitors</option>
                        <option value="first_time">First-Time Visitors Only</option>
                        <option value="returning">Returning Visitors Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Trigger Mode</label>
                      <select
                        aria-label="Display trigger"
                        value={draft.targeting.triggerType}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            targeting: { ...draft.targeting, triggerType: e.target.value as PopupCampaign["targeting"]["triggerType"] },
                          })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="delay">Time Delay</option>
                        <option value="scroll">Scroll Percentage</option>
                        <option value="interaction">First User Interaction</option>
                        <option value="immediate">Immediate (350ms)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                        {draft.targeting.triggerType === "scroll" ? "Scroll Threshold (%)" : "Delay (Seconds)"}
                      </label>
                      {draft.targeting.triggerType === "scroll" ? (
                        <input
                          type="number"
                          min={5}
                          max={95}
                          value={draft.targeting.scrollPercent}
                          onChange={(e) =>
                            setDraft({ ...draft, targeting: { ...draft.targeting, scrollPercent: Number(e.target.value) } })
                          }
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                        />
                      ) : (
                        <input
                          type="number"
                          min={0}
                          max={120}
                          value={draft.targeting.delaySeconds}
                          onChange={(e) =>
                            setDraft({ ...draft, targeting: { ...draft.targeting, delaySeconds: Number(e.target.value) } })
                          }
                          className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                        />
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-mono-tech text-neutral-400 mb-1.5">Target Devices</div>
                    <div className="flex flex-wrap gap-3">
                      {(["desktop", "tablet", "mobile"] as PopupDeviceTarget[]).map((dev) => (
                        <label key={dev} className="inline-flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={draft.targeting.devices.includes(dev)}
                            onChange={() => toggleDeviceTarget(dev)}
                            className="accent-[#89AACC]"
                          />
                          <span className="capitalize">{dev}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                        Include Pages (comma-separated, * = all)
                      </label>
                      <input
                        value={draft.targeting.pagePatterns.join(", ")}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            targeting: {
                              ...draft.targeting,
                              pagePatterns: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                            },
                          })
                        }
                        placeholder="*, /services/*, /blog/*"
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                        Target Section Selector (optional CSS selector)
                      </label>
                      <input
                        value={draft.targeting.sectionSelector}
                        onChange={(e) =>
                          setDraft({ ...draft, targeting: { ...draft.targeting, sectionSelector: e.target.value } })
                        }
                        placeholder="e.g. #pricing or #services"
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Frequency Cap</label>
                      <select
                        aria-label="Frequency cap"
                        value={draft.targeting.frequencyMode}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            targeting: {
                              ...draft.targeting,
                              frequencyMode: e.target.value as PopupCampaign["targeting"]["frequencyMode"],
                            },
                          })
                        }
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="once_session">Once Per Session</option>
                        <option value="once_days">Once Every N Days</option>
                        <option value="always">Every Matching Visit</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Cooldown Days</label>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        disabled={draft.targeting.frequencyMode !== "once_days"}
                        value={draft.targeting.frequencyDays}
                        onChange={(e) =>
                          setDraft({ ...draft, targeting: { ...draft.targeting, frequencyDays: Number(e.target.value) } })
                        }
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white disabled:opacity-45"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Priority (1-100)</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={draft.priority}
                        onChange={(e) => setDraft({ ...draft, priority: Number(e.target.value) })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  {/* Schedule Start / End */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Campaign Start (optional)</label>
                      <input
                        type="datetime-local"
                        value={isoToLocalInput(draft.startAt)}
                        onChange={(e) => setDraft({ ...draft, startAt: localInputToIso(e.target.value) })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Campaign End (optional)</label>
                      <input
                        type="datetime-local"
                        value={isoToLocalInput(draft.expiresAt)}
                        onChange={(e) => setDraft({ ...draft, expiresAt: localInputToIso(e.target.value) })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                      />
                    </div>
                  </div>

                  {/* Animation Engine Settings */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Animation Preset</label>
                      <select
                        aria-label="Animation preset"
                        value={draft.animation}
                        onChange={(e) => {
                          setDraft({ ...draft, animation: e.target.value as PopupAnimationPreset });
                          setAnimationReplayKey((k) => k + 1);
                        }}
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                      >
                        {POPUP_ANIMATION_OPTIONS.map((anim) => (
                          <option key={anim.id} value={anim.id}>
                            {anim.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-slate-400 mb-1">
                        Entrance Pace ({Math.round(draft.animationDurationMs * 1.38)}ms effective ·{" "}
                        {draft.animationDurationMs >= 750
                          ? "Slow Luxury"
                          : draft.animationDurationMs >= 450
                            ? "Balanced"
                            : "Crisp"}
                        )
                      </label>
                      <input
                        type="range"
                        min={250}
                        max={1000}
                        step={25}
                        value={draft.animationDurationMs}
                        onChange={(e) => setDraft({ ...draft, animationDurationMs: Number(e.target.value) })}
                        className="w-full accent-sky-400 mt-2 cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Intensity</label>
                      <select
                        aria-label="Animation intensity"
                        value={draft.animationIntensity}
                        onChange={(e) => {
                          setDraft({
                            ...draft,
                            animationIntensity: e.target.value as PopupCampaign["animationIntensity"],
                          });
                          setAnimationReplayKey((k) => k + 1);
                        }}
                        className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="subtle">Subtle</option>
                        <option value="balanced">Balanced</option>
                        <option value="bold">Bold</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Real-Time Responsive Preview Canvas */}
            <div className="xl:col-span-6 p-6 bg-[#050810] flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-tech text-xs font-semibold text-sky-300 uppercase tracking-[0.12em]">
                  <Eye className="w-4 h-4" />
                  Live Interactive Preview
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-[#090e18] border border-white/[0.09]">
                    {[
                      { id: "desktop" as const, icon: Monitor, label: "Desktop" },
                      { id: "tablet" as const, icon: Tablet, label: "Tablet" },
                      { id: "mobile" as const, icon: Smartphone, label: "Mobile" },
                    ].map((vp) => {
                      const Icon = vp.icon;
                      const active = previewViewport === vp.id;
                      return (
                        <button
                          key={vp.id}
                          type="button"
                          onClick={() => setPreviewViewport(vp.id)}
                          className={`relative px-2.5 py-1 rounded-full text-[11px] font-mono-tech inline-flex items-center gap-1 cursor-pointer transition-colors ${
                            active ? "text-white font-semibold" : "text-slate-400 hover:text-white"
                          }`}
                        >
                          {active ? (
                            <motion.span
                              layoutId="popup-builder-viewport"
                              transition={{ type: "spring", stiffness: 420, damping: 34 }}
                              className="absolute inset-0 rounded-full bg-sky-400/20 border border-sky-400/35"
                            />
                          ) : null}
                          <Icon className="relative w-3 h-3" />
                          <span className="relative">{vp.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnimationReplayKey((k) => k + 1)}
                    className="interactive-press px-3 py-1.5 rounded-full text-[11px] bg-white/[0.05] border border-white/[0.14] text-slate-200 hover:text-white hover:border-sky-400/45 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3 h-3 text-sky-300" />
                    Replay
                  </button>
                  <button
                    type="button"
                    onClick={() => setFullScreenPreview(true)}
                    className="interactive-press px-3 py-1.5 rounded-full text-[11px] bg-white/[0.05] border border-white/[0.14] text-slate-200 hover:text-white hover:border-sky-400/45 inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Expand className="w-3 h-3 text-sky-300" />
                    Fullscreen
                  </button>
                </div>
              </div>

              <div className="flex-1 rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(8,124,255,0.12),_#060911_70%)] p-3 flex items-center justify-center overflow-auto min-h-[460px]">
                <div
                  className={`transition-all duration-200 w-full ${
                    previewViewport === "mobile"
                      ? "max-w-[385px] border-2 border-white/15 rounded-3xl p-2 bg-[#0A0A0A]"
                      : previewViewport === "tablet"
                        ? "max-w-[660px] border border-white/15 rounded-2xl p-2 bg-[#0A0A0A]"
                        : "max-w-full"
                  }`}
                >
                  <PopupRenderer
                    campaign={draft}
                    open={true}
                    previewMode={true}
                    forcedViewport={previewViewport}
                    animationReplayKey={animationReplayKey}
                    onClose={() => setLastPreviewEvent("Close action triggered in preview")}
                    onEvent={(ev: PopupEventType) =>
                      setLastPreviewEvent(`Preview event fired: ${ev} (${new Date().toLocaleTimeString()})`)
                    }
                  />
                </div>
              </div>

              {lastPreviewEvent ? (
                <div className="text-[11px] font-mono-tech text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
                  {lastPreviewEvent}
                </div>
              ) : (
                <div className="text-[11px] font-mono-tech text-slate-400 flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-sky-300" />
                  Changes update in real time. Click CTA buttons or close above to test interactions.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : null}
      </AnimatePresence>

      {/* Fullscreen Live Overlay Preview */}
      {fullScreenPreview ? (
        <div className="fixed inset-0 z-[85]">
          <PopupRenderer
            campaign={draft}
            open={true}
            previewMode={false}
            animationReplayKey={animationReplayKey}
            onClose={() => setFullScreenPreview(false)}
            onEvent={(ev) => setLastPreviewEvent(`Fullscreen event: ${ev}`)}
          />
        </div>
      ) : null}

      {/* Campaigns Directory */}
      <div className="relative rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-4 overflow-hidden">
        <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-tech text-lg font-bold tracking-tight text-white">
            Popup Campaigns ({filteredCampaigns.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-0.5 p-1 rounded-full bg-[#06080d] border border-white/[0.08]">
              {(["ALL", "Published", "Scheduled", "Paused", "Draft", "Archived"] as const).map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`relative px-3 py-1 rounded-full text-[10.5px] font-mono-tech transition-colors cursor-pointer ${
                      active ? "text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="popup-status-filter-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-sky-400/20 border border-sky-400/35"
                      />
                    ) : null}
                    <span className="relative">{st}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="search"
              placeholder="Search campaigns..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-surface rounded-full px-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/55"
            />
          </div>
        </div>

        {filteredCampaigns.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-8 text-center text-xs text-slate-400">
            No popup campaigns match your filter. Use a Quick Template or click &ldquo;Create Blank Popup&rdquo; above.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCampaigns.map((c) => {
              const m = metricsMap.get(c.id);
              const runtime = getPopupRuntimeStatus(c);
              return (
                <motion.div
                  key={c.id}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl bg-[#090e18]/90 border border-white/[0.08] hover:border-sky-400/35 p-4 flex flex-wrap items-center justify-between gap-4 transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
                >
                  <div className="flex items-start gap-3.5 min-w-0 flex-1">
                    {c.media.desktopImageUrl ? (
                      <div className="w-16 h-12 rounded-xl overflow-hidden border border-white/[0.15] shrink-0 bg-[#05080f]">
                        <img
                          src={c.media.desktopImageUrl}
                          alt={c.media.imageAlt || c.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-16 h-12 rounded-xl bg-sky-400/[0.08] border border-sky-400/20 flex items-center justify-center shrink-0">
                        <Laptop className="w-5 h-5 text-sky-300" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-tech text-sm font-bold text-white truncate">{c.name}</span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech border ${
                            runtime === "live"
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                              : runtime === "scheduled"
                                ? "bg-sky-400/15 text-sky-200 border-sky-400/30"
                                : "bg-white/[0.05] text-slate-400 border-white/[0.12]"
                          }`}
                        >
                          {runtime === "live" ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                          ) : null}
                          {c.status}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-sky-400/[0.08] border border-sky-400/20 text-[10px] font-mono-tech text-sky-200">
                          {formatLayoutLabel(c.layout)} · P{c.priority}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono-tech text-slate-400 mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 tabular-nums">
                        <span>Audience: <strong className="text-slate-200 font-medium capitalize">{c.targeting.visitorType.replace("_", " ")}</strong></span>
                        <span>Devices: <strong className="text-slate-200 font-medium capitalize">{c.targeting.devices.join(" / ")}</strong></span>
                        <span>Impressions: <strong className="text-white">{m?.impressions ?? 0}</strong></span>
                        <span>Unique: <strong className="text-white">{m?.uniqueVisitors ?? 0}</strong></span>
                        <span>Clicks: <strong className="text-emerald-300">{m?.totalClicks ?? 0}</strong> ({m?.ctrPct ?? 0}% CTR)</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {c.status === "Published" ? (
                      <button
                        type="button"
                        onClick={() => void handleStatusTransition(c, "Paused")}
                        className="interactive-press px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-200 hover:bg-amber-500/25 text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleStatusTransition(c, "Published")}
                        className="interactive-press px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 hover:bg-emerald-500/25 text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Play className="w-3.5 h-3.5" /> Publish
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(c);
                        setEditorTab("content");
                        setEditorOpen(true);
                      }}
                      className="interactive-press px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.14] text-xs text-white hover:border-sky-400/50 hover:bg-sky-400/10 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-sky-300" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(c)}
                      title="Duplicate campaign"
                      className="p-2 rounded-full bg-white/[0.04] border border-white/[0.1] text-slate-300 hover:text-white hover:border-white/25 cursor-pointer transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleStatusTransition(c, "Archived")}
                      title="Archive campaign"
                      className="p-2 rounded-full bg-white/[0.04] border border-white/[0.1] text-slate-300 hover:text-white hover:border-white/25 cursor-pointer transition-colors"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === c.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleDeleteCampaign(c.id)}
                          className="px-2.5 py-1.5 rounded-full bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 py-1.5 rounded-full bg-white/10 text-slate-300 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(c.id)}
                        aria-label={`Delete campaign ${c.name}`}
                        className="p-2 rounded-full bg-rose-500/10 border border-rose-400/25 text-rose-300 hover:bg-rose-500/20 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Crop & WebP Optimizer Modal */}
      <PopupImageCropModal
        file={cropFile}
        initialAspect={draft.media.aspectRatio}
        onCancel={() => setCropFile(null)}
        onUploaded={(url, altSuggestion) => {
          setDraft((prev) => ({
            ...prev,
            media: {
              ...prev.media,
              [cropTargetSlot === "mobile" ? "mobileImageUrl" : "desktopImageUrl"]: url,
              imageAlt: prev.media.imageAlt || altSuggestion,
            },
          }));
          setCropFile(null);
          onStatusMessage("Image cropped, optimized, and saved permanently.");
          void loadAll();
        }}
      />
    </div>
  );
}
