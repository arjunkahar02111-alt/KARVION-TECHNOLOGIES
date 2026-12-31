"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Loader2,
  Mail,
  Megaphone,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { formatIstDateTime } from "@/components/crm/crm-utils";

interface SubscriberRow {
  id: string;
  email: string;
  subscriber_name: string;
  topics: string;
  status: string;
  consented_at: string;
  confirmed_at: string | null;
  updated_at: string | null;
}

interface DeliveryRow {
  id: string;
  event_key: string;
  event_type: string;
  title: string;
  target_url: string;
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  status: string;
  created_at: string;
}

interface NewsletterOverviewData {
  subscribers: SubscriberRow[];
  deliveries: DeliveryRow[];
  counts: {
    total: number;
    confirmed: number;
    pending: number;
    unsubscribed: number;
  };
  smtpConfigured: boolean;
  smtpHost?: string | null;
  adminEmail?: string | null;
  dnsAudit?: {
    domain: string;
    dnsReachable: boolean;
    spf: { present: boolean; record: string | null };
    dmarc: { present: boolean; record: string | null };
    dkim: { detectedSelectors: string[]; note: string };
  } | null;
  blogPosts: Array<{ slug: string; title: string; category: string; publishedAt: string }>;
  announcements: Array<{ id: string; title: string; category: string }>;
}

function getDeliveryBadge(status: string): string {
  switch (status) {
    case "SENT":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-400/30";
    case "PARTIAL":
      return "bg-amber-500/15 text-amber-300 border-amber-400/30";
    case "FAILED":
      return "bg-rose-500/15 text-rose-300 border-rose-400/35";
    default:
      return "bg-slate-500/15 text-slate-300 border-white/15";
  }
}

export function AdminNewsletterPanel({
  onStatusMessage,
}: {
  onStatusMessage?: (message: string) => void;
}) {
  const [data, setData] = useState<NewsletterOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<"ALL" | "Confirmed" | "Pending" | "Unsubscribed">("ALL");
  const [deliveryFilter, setDeliveryFilter] = useState<"ALL" | "SENT" | "FAILED">("ALL");
  const [confirmClearFailed, setConfirmClearFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedSlug, setSelectedSlug] = useState("");
  const [forceBlogResend, setForceBlogResend] = useState(false);

  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState("");
  const [forceAnnouncementResend, setForceAnnouncementResend] = useState(false);

  const [customTitle, setCustomTitle] = useState("");
  const [customEyebrow, setCustomEyebrow] = useState("WEBSITE & PLATFORM UPDATE");
  const [customSummary, setCustomSummary] = useState("");
  const [customHighlights, setCustomHighlights] = useState("");
  const [customCtaLabel, setCustomCtaLabel] = useState("Explore Update");
  const [customCtaUrl, setCustomCtaUrl] = useState("https://www.karviontechnologies.in/blog/");
  const [customTopicFilter, setCustomTopicFilter] = useState<"all" | "blog" | "updates">("all");

  const notifyStatus = useCallback(
    (msg: string) => {
      if (onStatusMessage) {
        onStatusMessage(msg);
      }
    },
    [onStatusMessage]
  );

  const loadOverview = useCallback(async (fresh = false) => {
    setLoading(true);
    try {
      const res = await fetch(fresh ? "/api/admin/newsletter/?fresh=1" : "/api/admin/newsletter/", { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        const next: NewsletterOverviewData = json.data;
        setData(next);
        setSelectedSlug((prev) =>
          prev && next.blogPosts.some((p) => p.slug === prev) ? prev : next.blogPosts[0]?.slug || ""
        );
        setSelectedAnnouncementId((prev) =>
          prev && next.announcements.some((a) => a.id === prev) ? prev : next.announcements[0]?.id || ""
        );
      } else {
        notifyStatus(json?.error?.message || "Failed to load newsletter data.");
      }
    } catch {
      notifyStatus("Network error loading subscriber overview.");
    } finally {
      setLoading(false);
    }
  }, [notifyStatus]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const runAction = async (actionKey: string, payload: Record<string, unknown>) => {
    setBusyAction(actionKey);
    try {
      const res = await fetch("/api/admin/newsletter/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        notifyStatus(json?.error?.message || "Broadcast action failed.");
      } else {
        const result = json.data || {};
        if (typeof result.sentCount === "number") {
          const skipText = result.skippedReason ? ` (${result.skippedReason})` : "";
          const modeNote = result.loggedOnly ? " [logged without live SMTP]" : "";
          notifyStatus(
            `SMTP relay accepted ${result.sentCount}/${result.recipientCount ?? 0} (${result.failedCount ?? 0} failed)${modeNote}${skipText}. Note: recipients should check Spam/Promotions if not in Primary Inbox.`
          );
        } else {
          notifyStatus(result.message || "Action completed.");
        }
        await loadOverview(true);
      }
    } catch {
      notifyStatus("Network error executing broadcast action.");
    } finally {
      setBusyAction(null);
    }
  };

  const filteredSubscribers = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.subscribers.filter((sub) => {
      if (filterStatus !== "ALL" && sub.status !== filterStatus) return false;
      if (!q) return true;
      return (
        sub.email.toLowerCase().includes(q) ||
        (sub.subscriber_name || "").toLowerCase().includes(q) ||
        sub.topics.toLowerCase().includes(q)
      );
    });
  }, [data, filterStatus, searchQuery]);

  const failedDeliveryCount = useMemo(
    () => (data?.deliveries || []).filter((d) => d.status === "FAILED").length,
    [data]
  );

  const filteredDeliveries = useMemo(() => {
    const list = data?.deliveries || [];
    if (deliveryFilter === "ALL") return list;
    return list.filter((row) => row.status === deliveryFilter);
  }, [data, deliveryFilter]);

  if (loading && !data) {
    return (
      <div className="space-y-5 animate-pulse" aria-label="Loading subscriber telemetry">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-[#0b101b]/90 border border-white/[0.08]" />
          ))}
        </div>
        <div className="h-56 rounded-3xl bg-[#0b101b]/90 border border-white/[0.08]" />
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Header & KPI Summary */}
      <div className="relative rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] flex flex-wrap items-center justify-between gap-4 overflow-hidden">
        <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <div>
          <div className="text-[10.5px] font-tech font-semibold uppercase tracking-[0.18em] text-sky-300">
            Subscriber Alerts &amp; Instant Dispatches
          </div>
          <h2 className="font-tech text-xl sm:text-2xl font-bold tracking-tight text-white mt-0.5">
            Newsletter Subscribers &amp; Email Broadcasts
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            RFC 2606 test-domain bounce protection active · Live GoDaddy SMTP relay verification
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-tech border ${
              data?.smtpConfigured
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                : "bg-amber-500/15 text-amber-300 border-amber-400/30"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${data?.smtpConfigured ? "bg-emerald-400 animate-pulse" : "bg-amber-400"}`}
              aria-hidden="true"
            />
            {data?.smtpConfigured ? "SMTP Ready (Live Dispatch)" : "SMTP Unconfigured (DB Logged Only)"}
          </span>
          <button
            type="button"
            disabled={busyAction === "testSelf" || !data?.smtpConfigured}
            onClick={() => void runAction("testSelf", { action: "sendTestBroadcast" })}
            className="interactive-press px-3.5 py-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 hover:bg-sky-500/20 text-xs text-sky-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 transition-colors"
          >
            {busyAction === "testSelf" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Send Test to Admin
          </button>
          <button
            type="button"
            onClick={() => void loadOverview(true)}
            disabled={loading}
            className="interactive-press px-3.5 py-1.5 rounded-full border border-white/[0.12] bg-white/[0.05] hover:border-sky-400/45 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-sky-300 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Live DNS Auth & Inbox Placement Bar */}
      {data?.dnsAudit?.dnsReachable ? (
        <div className="rounded-2xl px-5 py-3.5 bg-[#090e18]/90 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11px]">
            <span className="text-slate-400 uppercase tracking-wider mr-1">Auth ({data.dnsAudit.domain}):</span>
            <span className={`px-2 py-0.5 rounded-full border ${data.dnsAudit.spf.present ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30" : "bg-amber-500/15 text-amber-300 border-amber-400/30"}`}>
              SPF {data.dnsAudit.spf.present ? "PASS" : "MISSING"}
            </span>
            <span className={`px-2 py-0.5 rounded-full border ${data.dnsAudit.dkim.detectedSelectors.length > 0 ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30" : "bg-amber-500/15 text-amber-300 border-amber-400/30"}`}>
              DKIM {data.dnsAudit.dkim.detectedSelectors.length > 0 ? data.dnsAudit.dkim.detectedSelectors.map((s) => s.replace("._domainkey", "")).join("/") : "CHECK"}
            </span>
            <span className={`px-2 py-0.5 rounded-full border ${data.dnsAudit.dmarc.present ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30" : "bg-amber-500/15 text-amber-300 border-amber-400/30"}`}>
              DMARC {data.dnsAudit.dmarc.present ? "ACTIVE" : "MISSING"}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Gmail may route HTML broadcasts to <span className="text-slate-200">Spam / Promotions</span> — mark <span className="text-slate-200">Not Spam</span> if missing from Primary.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Subscribers", value: data?.counts.total ?? 0, tone: "text-white" },
          { label: "Confirmed Active", value: data?.counts.confirmed ?? 0, tone: "text-emerald-300" },
          { label: "Pending Opt-In", value: data?.counts.pending ?? 0, tone: "text-amber-300" },
          { label: "Unsubscribed", value: data?.counts.unsubscribed ?? 0, tone: "text-slate-400" },
        ].map((stat) => (
          <div key={stat.label} className="kinetic-card rounded-2xl p-5 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/35 transition-all">
            <div className="text-[10.5px] font-mono-tech uppercase tracking-wider text-slate-400">{stat.label}</div>
            <div className={`font-tech text-3xl font-bold tabular-nums mt-1.5 ${stat.tone}`}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Quick Broadcast Triggers: Blog Post & Website Announcement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-4">
          <div className="flex items-center gap-2 text-[11px] font-tech font-semibold text-sky-300 uppercase tracking-[0.14em]">
            <Mail className="w-4 h-4" />
            Instant Blog Article Dispatch
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            New published articles notify subscribers automatically. Use this trigger to dispatch an existing article or resend after major updates.
          </p>
          <select
            aria-label="Select published blog article"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="input-surface w-full rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
          >
            {(data?.blogPosts || []).map((post) => (
              <option key={post.slug} value={post.slug} className="bg-[#0b101b]">
                [{post.category}] {post.title} ({post.publishedAt})
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={forceBlogResend}
              onChange={(e) => setForceBlogResend(e.target.checked)}
              className="accent-sky-400"
            />
            Force resend even if this article was already broadcast
          </label>
          <button
            type="button"
            disabled={!selectedSlug || busyAction === "blog"}
            onClick={() =>
              void runAction("blog", {
                action: "broadcastBlog",
                slug: selectedSlug,
                force: forceBlogResend,
              })
            }
            className="interactive-press px-4 py-2.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shadow-[0_6px_20px_rgba(56,189,248,0.25)]"
          >
            {busyAction === "blog" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Send Blog Alert Now
          </button>
        </div>

        <div className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-4">
          <div className="flex items-center gap-2 text-[11px] font-tech font-semibold text-sky-300 uppercase tracking-[0.14em]">
            <Megaphone className="w-4 h-4" />
            Instant Website Update Dispatch
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Only currently live (non-expired, non-scheduled) announcements appear here so subscribers never receive stale notices.
          </p>
          <select
            aria-label="Select website announcement"
            value={selectedAnnouncementId}
            disabled={(data?.announcements || []).length === 0}
            onChange={(e) => setSelectedAnnouncementId(e.target.value)}
            className="input-surface w-full rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55 disabled:opacity-60"
          >
            {(data?.announcements || []).length === 0 ? (
              <option value="" className="bg-[#0b101b]">
                No live announcements active right now
              </option>
            ) : (
              (data?.announcements || []).map((item) => (
                <option key={item.id} value={item.id} className="bg-[#0b101b]">
                  [{item.category}] {item.title}
                </option>
              ))
            )}
          </select>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={forceAnnouncementResend}
              onChange={(e) => setForceAnnouncementResend(e.target.checked)}
              className="accent-sky-400"
            />
            Force resend even if already dispatched
          </label>
          <button
            type="button"
            disabled={!selectedAnnouncementId || busyAction === "announcement"}
            onClick={() =>
              void runAction("announcement", {
                action: "broadcastAnnouncement",
                id: selectedAnnouncementId,
                force: forceAnnouncementResend,
              })
            }
            className="interactive-press px-4 py-2.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shadow-[0_6px_20px_rgba(56,189,248,0.25)]"
          >
            {busyAction === "announcement" ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            Send Website Update Now
          </button>
        </div>
      </div>

      {/* Custom Website / Feature Update Composer */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const highlights = customHighlights
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean);
          await runAction("custom", {
            action: "broadcastCustom",
            title: customTitle.trim(),
            eyebrow: customEyebrow.trim() || undefined,
            summary: customSummary.trim(),
            highlights,
            ctaLabel: customCtaLabel.trim() || undefined,
            ctaUrl: customCtaUrl.trim() || undefined,
            topicFilter: customTopicFilter,
          });
          setCustomTitle("");
          setCustomSummary("");
          setCustomHighlights("");
        }}
        className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-4"
      >
        <div className="flex items-center gap-2 text-[11px] font-tech font-semibold text-sky-300 uppercase tracking-[0.14em]">
          <Sparkles className="w-4 h-4" />
          Compose Custom Subscriber Dispatch
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            required
            placeholder="Dispatch Headline (e.g. Karvion AI Studio v2 Release)"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="input-surface md:col-span-2 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
          />
          <input
            placeholder="Eyebrow Label"
            value={customEyebrow}
            onChange={(e) => setCustomEyebrow(e.target.value)}
            className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
          />
        </div>
        <textarea
          required
          rows={3}
          placeholder="Concise update summary explaining what launched or changed..."
          value={customSummary}
          onChange={(e) => setCustomSummary(e.target.value)}
          className="input-surface w-full rounded-xl px-3.5 py-2.5 text-xs text-white resize-none focus:outline-none focus:border-sky-400/55"
        />
        <textarea
          rows={3}
          placeholder="Optional key highlights (one per line)..."
          value={customHighlights}
          onChange={(e) => setCustomHighlights(e.target.value)}
          className="input-surface w-full rounded-xl px-3.5 py-2.5 text-xs text-white resize-none focus:outline-none focus:border-sky-400/55"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            placeholder="CTA Button Label"
            value={customCtaLabel}
            onChange={(e) => setCustomCtaLabel(e.target.value)}
            className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
          />
          <input
            placeholder="CTA Destination URL (https://... or /path/)"
            value={customCtaUrl}
            onChange={(e) => setCustomCtaUrl(e.target.value)}
            className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
          />
          <select
            aria-label="Audience topic filter"
            value={customTopicFilter}
            onChange={(e) => setCustomTopicFilter(e.target.value as "all" | "blog" | "updates")}
            className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
          >
            <option value="all" className="bg-[#0b101b]">Audience: All Confirmed Subscribers</option>
            <option value="updates" className="bg-[#0b101b]">Audience: Site Updates + All</option>
            <option value="blog" className="bg-[#0b101b]">Audience: Blog Guides + All</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={busyAction === "custom"}
          className="interactive-press px-5 py-2.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 shadow-[0_6px_22px_rgba(56,189,248,0.28)]"
        >
          {busyAction === "custom" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          Broadcast Custom Email
        </button>
      </form>

      {/* Subscriber Directory */}
      <div className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] font-tech font-semibold text-sky-300 uppercase tracking-[0.14em]">
            <Users className="w-4 h-4" />
            Subscriber Directory ({filteredSubscribers.length})
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#06080d] border border-white/[0.08]">
              {(["ALL", "Confirmed", "Pending", "Unsubscribed"] as const).map((status) => {
                const active = filterStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={`relative px-2.5 py-1 rounded-full text-[10.5px] font-mono-tech cursor-pointer transition-colors ${
                      active ? "text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nl-sub-filter-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-sky-400/20 border border-sky-400/35"
                      />
                    ) : null}
                    <span className="relative">{status}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="search"
              placeholder="Search email or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-surface rounded-full px-3.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/55"
            />
          </div>
        </div>

        {filteredSubscribers.length === 0 ? (
          <div className="text-xs text-slate-400 py-6 text-center">No subscribers match the current filter.</div>
        ) : (
          <div className="space-y-2.5">
            {filteredSubscribers.map((sub) => (
              <motion.div
                key={sub.id}
                whileHover={{ y: -1 }}
                transition={{ duration: 0.14 }}
                className="rounded-2xl bg-[#090e18]/90 border border-white/[0.08] hover:border-sky-400/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-white">{sub.email}</span>
                    {sub.subscriber_name ? (
                      <span className="text-xs text-slate-400">({sub.subscriber_name})</span>
                    ) : null}
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-sky-400/10 border border-sky-400/20 text-sky-200">
                      topics: {sub.topics || "all"}
                    </span>
                    <span
                      className={`text-[10px] font-mono-tech px-2 py-0.5 rounded-full border ${
                        sub.status === "Confirmed"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                          : sub.status === "Pending"
                            ? "bg-amber-500/15 text-amber-300 border-amber-400/30"
                            : "bg-slate-500/15 text-slate-400 border-white/10"
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-tech text-slate-400 mt-1 tabular-nums">
                    Joined: {formatIstDateTime(sub.consented_at)}
                    {sub.confirmed_at ? ` · Confirmed: ${formatIstDateTime(sub.confirmed_at)}` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {sub.status !== "Confirmed" ? (
                    <button
                      type="button"
                      disabled={busyAction === `confirm-${sub.id}`}
                      onClick={() =>
                        void runAction(`confirm-${sub.id}`, {
                          action: "confirmSubscriber",
                          id: sub.id,
                        })
                      }
                      className="interactive-press px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-emerald-500/25"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirm
                    </button>
                  ) : null}
                  <button
                    type="button"
                    disabled={busyAction === `delete-${sub.id}`}
                    onClick={() =>
                      void runAction(`delete-${sub.id}`, {
                        action: "deleteSubscriber",
                        id: sub.id,
                      })
                    }
                    aria-label={`Delete subscriber ${sub.email}`}
                    className="interactive-press px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-400/25 text-rose-300 text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Delivery Log */}
      <div className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] font-tech font-semibold text-sky-300 uppercase tracking-[0.14em]">
            Recent Email Broadcast History ({filteredDeliveries.length})
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#06080d] border border-white/[0.08]">
              {(["ALL", "SENT", "FAILED"] as const).map((status) => {
                const active = deliveryFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setDeliveryFilter(status)}
                    className={`relative px-2.5 py-1 rounded-full text-[10.5px] font-mono-tech cursor-pointer transition-colors ${
                      active ? "text-white font-semibold" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nl-deliv-filter-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-sky-400/20 border border-sky-400/35"
                      />
                    ) : null}
                    <span className="relative">{status}</span>
                  </button>
                );
              })}
            </div>

            {failedDeliveryCount > 0 ? (
              confirmClearFailed ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyAction === "clearFailed"}
                    onClick={() => {
                      setConfirmClearFailed(false);
                      void runAction("clearFailed", { action: "clearFailedDeliveries" });
                    }}
                    className="px-3 py-1 rounded-full bg-rose-500 text-white font-semibold text-[11px] cursor-pointer hover:bg-rose-400 disabled:opacity-50"
                  >
                    Confirm Clear ({failedDeliveryCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearFailed(false)}
                    className="px-2.5 py-1 rounded-full bg-white/10 text-slate-300 text-[11px] cursor-pointer hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearFailed(true)}
                  className="interactive-press px-3 py-1 rounded-full bg-rose-500/10 border border-rose-400/30 text-rose-300 hover:bg-rose-500/20 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Clear Failed ({failedDeliveryCount})
                </button>
              )
            ) : null}
          </div>
        </div>

        {filteredDeliveries.length === 0 ? (
          <div className="text-xs text-slate-400 py-6 text-center">No broadcast records match the current filter.</div>
        ) : (
          <div className="space-y-2">
            {filteredDeliveries.map((row) => (
              <motion.div
                key={row.id}
                whileHover={{ y: -1 }}
                transition={{ duration: 0.14 }}
                className="rounded-2xl bg-[#090e18]/90 border border-white/[0.08] hover:border-white/[0.18] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs transition-colors"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">{row.title}</span>
                    <span className={`px-2 py-0.5 rounded-full font-mono-tech text-[10px] border shrink-0 ${getDeliveryBadge(row.status)}`}>
                      {row.status}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-tech text-slate-400 tabular-nums truncate">
                    {row.event_type.toUpperCase()} · {row.event_key} · {formatIstDateTime(row.created_at)}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="font-mono-tech text-slate-300 tabular-nums">
                    Sent: <span className="text-emerald-300 font-semibold">{row.sent_count}</span> / {row.recipient_count}
                    {row.failed_count > 0 ? (
                      <span className="text-rose-400 ml-2">Failed: {row.failed_count}</span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    disabled={busyAction === `deliv-${row.id}`}
                    onClick={() => void runAction(`deliv-${row.id}`, { action: "deleteDelivery", id: row.id })}
                    aria-label={`Delete broadcast log ${row.title}`}
                    title="Delete log row"
                    className="p-1.5 rounded-lg bg-white/[0.03] border border-white/[0.08] hover:border-rose-400/35 hover:bg-rose-500/15 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
