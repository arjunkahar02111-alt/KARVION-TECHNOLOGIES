"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  blogPosts: Array<{ slug: string; title: string; category: string; publishedAt: string }>;
  announcements: Array<{ id: string; title: string; category: string }>;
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

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/newsletter/");
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        const next: NewsletterOverviewData = json.data;
        setData(next);
        setSelectedSlug((prev) => prev || next.blogPosts[0]?.slug || "");
        setSelectedAnnouncementId((prev) => prev || next.announcements[0]?.id || "");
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
            `Broadcast completed: ${result.sentCount}/${result.recipientCount ?? 0} sent, ${result.failedCount ?? 0} failed${modeNote}${skipText}.`
          );
        } else {
          notifyStatus(result.message || "Action completed.");
        }
        await loadOverview();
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

  if (loading && !data) {
    return (
      <div className="liquid-glass rounded-3xl p-8 border border-white/10 text-xs text-neutral-400 font-mono-tech flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#89AACC]" />
        Loading subscribers &amp; email broadcast telemetry...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header & KPI Summary */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[10.5px] font-tech font-semibold uppercase tracking-[0.18em] text-sky-300">
            Subscriber Alerts &amp; Instant Dispatches
          </div>
          <h2 className="font-tech text-xl sm:text-2xl font-bold tracking-tight text-white mt-0.5">
            Newsletter Subscribers &amp; Email Broadcasts
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono-tech border ${
              data?.smtpConfigured
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border-amber-500/30"
            }`}
          >
            {data?.smtpConfigured ? "SMTP Ready (Live Dispatch)" : "SMTP Unconfigured (DB Logged Only)"}
          </span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="px-3.5 py-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Subscribers", value: data?.counts.total ?? 0, tone: "text-white" },
          { label: "Confirmed Active", value: data?.counts.confirmed ?? 0, tone: "text-emerald-300" },
          { label: "Pending Opt-In", value: data?.counts.pending ?? 0, tone: "text-amber-300" },
          { label: "Unsubscribed", value: data?.counts.unsubscribed ?? 0, tone: "text-neutral-400" },
        ].map((stat) => (
          <div key={stat.label} className="kinetic-card rounded-2xl p-5 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/35 transition-all">
            <div className="text-[10.5px] font-mono-tech uppercase tracking-wider text-slate-400">{stat.label}</div>
            <div className={`font-tech text-3xl font-bold tabular-nums mt-1.5 ${stat.tone}`}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Quick Broadcast Triggers: Blog Post & Website Announcement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono-tech text-[#89AACC] uppercase tracking-wider">
            <Mail className="w-4 h-4" />
            Instant Blog Article Dispatch
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            New published articles notify subscribers automatically. Use this trigger to dispatch an existing article or resend after major updates.
          </p>
          <select
            aria-label="Select published blog article"
            value={selectedSlug}
            onChange={(e) => setSelectedSlug(e.target.value)}
            className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          >
            {(data?.blogPosts || []).map((post) => (
              <option key={post.slug} value={post.slug}>
                [{post.category}] {post.title} ({post.publishedAt})
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={forceBlogResend}
              onChange={(e) => setForceBlogResend(e.target.checked)}
              className="accent-[#89AACC]"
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
            className="px-4 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {busyAction === "blog" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
            Send Blog Alert Now
          </button>
        </div>

        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono-tech text-[#89AACC] uppercase tracking-wider">
            <Megaphone className="w-4 h-4" />
            Instant Website Update Dispatch
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Push any platform announcement, security notice, or new service launch directly to subscribers opted into website updates.
          </p>
          <select
            aria-label="Select website announcement"
            value={selectedAnnouncementId}
            onChange={(e) => setSelectedAnnouncementId(e.target.value)}
            className="w-full bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          >
            {(data?.announcements || []).map((item) => (
              <option key={item.id} value={item.id}>
                [{item.category}] {item.title}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
            <input
              type="checkbox"
              checked={forceAnnouncementResend}
              onChange={(e) => setForceAnnouncementResend(e.target.checked)}
              className="accent-[#89AACC]"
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
            className="px-4 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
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
        className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-mono-tech text-[#89AACC] uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          Compose Custom Subscriber Dispatch
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            required
            placeholder="Dispatch Headline (e.g. Karvion AI Studio v2 Release)"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            className="md:col-span-2 bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <input
            placeholder="Eyebrow Label"
            value={customEyebrow}
            onChange={(e) => setCustomEyebrow(e.target.value)}
            className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
        </div>
        <textarea
          required
          rows={3}
          placeholder="Concise update summary explaining what launched or changed..."
          value={customSummary}
          onChange={(e) => setCustomSummary(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
        />
        <textarea
          rows={3}
          placeholder="Optional key highlights (one per line)..."
          value={customHighlights}
          onChange={(e) => setCustomHighlights(e.target.value)}
          className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            placeholder="CTA Button Label"
            value={customCtaLabel}
            onChange={(e) => setCustomCtaLabel(e.target.value)}
            className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <input
            placeholder="CTA Destination URL (https://... or /path/)"
            value={customCtaUrl}
            onChange={(e) => setCustomCtaUrl(e.target.value)}
            className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <select
            aria-label="Audience topic filter"
            value={customTopicFilter}
            onChange={(e) => setCustomTopicFilter(e.target.value as "all" | "blog" | "updates")}
            className="bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          >
            <option value="all">Audience: All Confirmed Subscribers</option>
            <option value="updates">Audience: Site Updates + All</option>
            <option value="blog">Audience: Blog Guides + All</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={busyAction === "custom"}
          className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {busyAction === "custom" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          Broadcast Custom Email
        </button>
      </form>

      {/* Subscriber Directory */}
      <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono-tech text-[#89AACC] uppercase tracking-wider">
            <Users className="w-4 h-4" />
            Subscriber Directory ({filteredSubscribers.length})
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "Confirmed", "Pending", "Unsubscribed"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono-tech border cursor-pointer ${
                  filterStatus === status
                    ? "bg-[#89AACC]/20 text-white border-[#89AACC]/60"
                    : "bg-white/5 text-neutral-400 border-white/10"
                }`}
              >
                {status}
              </button>
            ))}
            <input
              type="search"
              placeholder="Search email or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/5 border border-white/15 rounded-full px-3 py-1 text-xs text-white placeholder-neutral-500"
            />
          </div>
        </div>

        {filteredSubscribers.length === 0 ? (
          <div className="text-xs text-neutral-400 py-6 text-center">No subscribers match the current filter.</div>
        ) : (
          <div className="space-y-2.5">
            {filteredSubscribers.map((sub) => (
              <div
                key={sub.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-white">{sub.email}</span>
                    {sub.subscriber_name ? (
                      <span className="text-xs text-neutral-400">({sub.subscriber_name})</span>
                    ) : null}
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#89AACC]">
                      topics: {sub.topics || "all"}
                    </span>
                    <span
                      className={`text-[10px] font-mono-tech px-2 py-0.5 rounded-full border ${
                        sub.status === "Confirmed"
                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          : sub.status === "Pending"
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                            : "bg-neutral-500/15 text-neutral-400 border-white/10"
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono-tech text-neutral-400 mt-1 tabular-nums">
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
                      className="px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-emerald-500/25"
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
                    className="px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/25 text-red-300 text-xs inline-flex items-center gap-1 cursor-pointer hover:bg-red-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delivery Log */}
      <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
        <div className="text-xs font-mono-tech text-[#89AACC] uppercase tracking-wider">
          Recent Email Broadcast History
        </div>
        {(data?.deliveries || []).length === 0 ? (
          <div className="text-xs text-neutral-400">No broadcasts recorded yet.</div>
        ) : (
          <div className="space-y-2">
            {(data?.deliveries || []).map((row) => (
              <div
                key={row.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="font-medium text-white">{row.title}</div>
                  <div className="text-[11px] font-mono-tech text-neutral-400 mt-0.5 tabular-nums">
                    {row.event_type.toUpperCase()} · {row.event_key} · {formatIstDateTime(row.created_at)} · {row.status}
                  </div>
                </div>
                <div className="font-mono-tech text-neutral-300">
                  Sent: <span className="text-emerald-300">{row.sent_count}</span> / {row.recipient_count}
                  {row.failed_count > 0 ? (
                    <span className="text-red-400 ml-2">Failed: {row.failed_count}</span>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
