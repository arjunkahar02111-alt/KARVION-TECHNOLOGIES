"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  Eye,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Tablet,
  Users,
  XCircle,
} from "lucide-react";
import type { AnnouncementAnalyticsSummary } from "@/lib/types";

export function AdminAnnouncementAnalytics() {
  const [range, setRange] = useState<"7" | "30" | "90" | "all">("30");
  const [data, setData] = useState<AnnouncementAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async (selectedRange: string) => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/announcements/analytics/?days=${encodeURIComponent(selectedRange)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const json = (await res.json()) as { ok?: boolean; data?: AnnouncementAnalyticsSummary };
        if (json?.ok && json.data) {
          setData(json.data);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics(range);
  }, [loadAnalytics, range]);

  const trendMax = Math.max(1, ...(data?.dailyTrend.map((d) => d.impressions) || [1]));
  const totalDeviceImpressions = Math.max(
    1,
    ...(data ? [data.byDevice.reduce((s, d) => s + d.impressions, 0)] : [1])
  );

  return (
    <div className="space-y-6">
      {/* Header & Range Controls */}
      <div className="liquid-glass rounded-3xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#89AACC]" />
            Campaign Performance &amp; Conversion Analytics
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Privacy-conscious, session-deduplicated impressions, CTR, conversions, and device splits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "7", label: "7 Days" },
              { id: "30", label: "30 Days" },
              { id: "90", label: "90 Days" },
              { id: "all", label: "All Time" },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-mono-tech border transition-colors cursor-pointer ${
                range === r.id
                  ? "bg-[#4E85BF]/25 text-white border-[#89AACC]/50"
                  : "bg-white/[0.03] text-neutral-400 border-white/10 hover:text-white"
              }`}
            >
              {r.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => void loadAnalytics(range)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-[11px] font-mono-tech text-neutral-200 hover:text-white cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: "Total Impressions",
            value: data?.totalImpressions ?? 0,
            sub: "Deduplicated per session",
            icon: Eye,
            accent: "text-white",
          },
          {
            label: "Unique Impressions",
            value: data?.uniqueImpressions ?? 0,
            sub: "Distinct daily visitors",
            icon: Users,
            accent: "text-[#a8c6e5]",
          },
          {
            label: "CTA Clicks & CTR",
            value: `${data?.ctaClicks ?? 0}`,
            sub: `${data?.ctrPct ?? 0}% Click-Through Rate`,
            icon: MousePointerClick,
            accent: "text-[#89AACC]",
          },
          {
            label: "Conversions",
            value: `${data?.conversions ?? 0}`,
            sub: `${data?.conversionRatePct ?? 0}% post-click conversion`,
            icon: CheckCircle2,
            accent: "text-emerald-300",
          },
          {
            label: "Dismissal Rate",
            value: `${data?.dismissalRatePct ?? 0}%`,
            sub: `${data?.dismissals ?? 0} visitor dismissals`,
            icon: XCircle,
            accent: "text-amber-300",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="liquid-glass rounded-2xl p-4 border border-white/10">
              <div className="flex items-center justify-between text-xs text-neutral-400">
                <span>{card.label}</span>
                <Icon className="w-3.5 h-3.5 text-[#89AACC]" />
              </div>
              <div className={`text-2xl font-semibold tabular-nums mt-2 ${card.accent}`}>
                {card.value}
              </div>
              <div className="text-[11px] text-neutral-400 mt-1">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Desktop vs Mobile + 14-Day Engagement Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <h3 className="text-base font-semibold text-white">Desktop vs Mobile Engagement</h3>
          <div className="space-y-4">
            {(data?.byDevice || []).map((dev) => {
              const Icon =
                dev.device === "Mobile"
                  ? Smartphone
                  : dev.device === "Tablet"
                    ? Tablet
                    : Monitor;
              const sharePct = Math.round((dev.impressions / totalDeviceImpressions) * 100);
              return (
                <div key={dev.device} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-white">
                      <Icon className="w-3.5 h-3.5 text-[#89AACC]" />
                      {dev.device}
                    </span>
                    <span className="font-mono-tech text-neutral-300 tabular-nums">
                      {dev.impressions} imp · {dev.clicks} clicks ({dev.ctrPct}% CTR) · {dev.conversions} conv
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#4E85BF] to-[#89AACC]"
                      style={{ width: `${Math.max(dev.impressions > 0 ? 4 : 0, sharePct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-white">14-Day Announcement Engagement</h3>
            <div className="flex items-center gap-3 text-[11px] font-mono-tech text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#4E85BF]" /> Impressions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#89AACC]" /> CTA Clicks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Conversions
              </span>
            </div>
          </div>

          <div className="grid grid-cols-14 gap-1.5 items-end h-36 pt-2">
            {(data?.dailyTrend || []).map((day) => {
              const impH = Math.round((day.impressions / trendMax) * 100);
              const clkH = Math.round((day.clicks / trendMax) * 100);
              const convH = Math.round((day.conversions / trendMax) * 100);
              return (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.impressions} impressions, ${day.clicks} clicks, ${day.conversions} conversions`}
                  className="flex flex-col items-center gap-1 h-full justify-end"
                >
                  <div className="flex items-end gap-0.5 h-28 w-full justify-center">
                    <div
                      className="w-1.5 rounded-t bg-[#4E85BF]/85"
                      style={{ height: `${Math.max(day.impressions > 0 ? 6 : 2, impH)}%` }}
                    />
                    <div
                      className="w-1.5 rounded-t bg-[#89AACC]/90"
                      style={{ height: `${Math.max(day.clicks > 0 ? 6 : 2, clkH)}%` }}
                    />
                    <div
                      className="w-1.5 rounded-t bg-emerald-400/90"
                      style={{ height: `${Math.max(day.conversions > 0 ? 6 : 2, convH)}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono-tech text-neutral-500">
                    {day.date.slice(8)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Campaign-Wise Performance Table */}
      <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
        <h3 className="text-base font-semibold text-white">Campaign-Wise Performance</h3>

        {loading && !data ? (
          <p className="text-xs text-neutral-400 py-4">Loading campaign analytics...</p>
        ) : (data?.byCampaign || []).length === 0 ? (
          <p className="text-xs text-neutral-400">
            No campaigns found yet. Create an announcement in Campaign Manager to start collecting metrics.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-mono-tech uppercase text-neutral-400">
                  <th className="py-2.5 pr-4">Campaign</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Impressions</th>
                  <th className="py-2.5 px-3 text-right">Unique</th>
                  <th className="py-2.5 px-3 text-right">Clicks</th>
                  <th className="py-2.5 px-3 text-right">CTR</th>
                  <th className="py-2.5 px-3 text-right">Conversions</th>
                  <th className="py-2.5 px-3 text-right">Dismissal</th>
                  <th className="py-2.5 pl-3 text-right">Desktop / Mobile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data!.byCampaign.map((c) => (
                  <tr key={c.announcementId} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-white max-w-[260px] truncate">{c.title}</div>
                      <div className="text-[11px] font-mono-tech text-neutral-400">{c.category}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono-tech border ${
                          c.priorityLevel === "Critical"
                            ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                            : c.priorityLevel === "High"
                              ? "bg-[#4E85BF]/20 text-[#a8c6e5] border-[#89AACC]/40"
                              : "bg-white/5 text-neutral-300 border-white/15"
                        }`}
                      >
                        {c.priorityLevel}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono-tech uppercase text-[10px] text-neutral-300">
                      {c.lifecycleStatus}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tech tabular-nums text-white">
                      {c.totalImpressions}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tech tabular-nums text-[#a8c6e5]">
                      {c.uniqueImpressions}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tech tabular-nums text-white">
                      {c.ctaClicks}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tech tabular-nums text-[#89AACC]">
                      {c.ctrPct}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tech tabular-nums text-emerald-300">
                      {c.conversions}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tech tabular-nums text-amber-300">
                      {c.dismissalRatePct}%
                    </td>
                    <td className="py-3 pl-3 text-right font-mono-tech tabular-nums text-neutral-300">
                      {c.desktopImpressions} / {c.mobileImpressions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
