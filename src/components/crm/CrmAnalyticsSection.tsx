"use client";

import React from "react";
import {
  Archive,
  BarChart3,
  Calendar,
  CheckCircle2,
  Inbox,
  MailWarning,
  TrendingUp,
  Users,
} from "lucide-react";
import type { CrmAnalyticsSummary } from "@/lib/types";
import { getCategoryBadgeClass, getStatusBadgeClass } from "@/components/crm/crm-utils";

export function CrmAnalyticsSection({
  analytics,
  onNavigateCrm,
}: {
  analytics: CrmAnalyticsSummary;
  onNavigateCrm?: (subview: "inbox" | "pipeline" | "enquiries" | "customers") => void;
}) {
  const trendMax = Math.max(1, ...analytics.inquiryTrends.map((t) => t.count));
  const monthMax = Math.max(1, ...analytics.monthlyLeadGeneration.map((m) => m.leads));
  const totalStatus = Math.max(
    1,
    analytics.statusDistribution.reduce((sum, s) => sum + s.count, 0)
  );
  const totalSources = Math.max(
    1,
    analytics.inquirySources.reduce((sum, s) => sum + s.count, 0)
  );

  // Build smooth SVG polyline coordinates for 14-day inquiry trend
  const svgWidth = 520;
  const svgHeight = 140;
  const padX = 16;
  const padY = 16;
  const plotW = svgWidth - padX * 2;
  const plotH = svgHeight - padY * 2;
  const points = analytics.inquiryTrends.map((pt, idx) => {
    const x =
      analytics.inquiryTrends.length <= 1
        ? padX
        : padX + (idx / (analytics.inquiryTrends.length - 1)) * plotW;
    const y = padY + plotH - (pt.count / trendMax) * plotH;
    return { x, y, ...pt };
  });
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${(padY + plotH).toFixed(1)} L${points[0].x.toFixed(1)},${(padY + plotH).toFixed(1)} Z`
      : "";

  const kpiCards = [
    {
      label: "Total Inquiries",
      value: analytics.totalInquiries,
      sub: `${analytics.totalCustomers} unique customers`,
      icon: Inbox,
      accent: "text-white",
      onClick: () => onNavigateCrm?.("enquiries"),
    },
    {
      label: "New Inquiries",
      value: analytics.newInquiries,
      sub: "Awaiting first response",
      icon: TrendingUp,
      accent: "text-sky-300",
      onClick: () => onNavigateCrm?.("enquiries"),
    },
    {
      label: "Unread Messages",
      value: analytics.unreadMessages,
      sub: `${analytics.importantEmails} high priority`,
      icon: MailWarning,
      accent: "text-amber-300",
      onClick: () => onNavigateCrm?.("inbox"),
    },
    {
      label: "Active Leads",
      value: analytics.activeLeads,
      sub: "In active CRM pipeline",
      icon: Users,
      accent: "text-[#89AACC]",
      onClick: () => onNavigateCrm?.("pipeline"),
    },
    {
      label: "Converted Leads",
      value: analytics.convertedLeads,
      sub: `${analytics.totalInquiries > 0 ? Math.round((analytics.convertedLeads / analytics.totalInquiries) * 100) : 0}% conversion rate`,
      icon: CheckCircle2,
      accent: "text-emerald-300",
      onClick: () => onNavigateCrm?.("pipeline"),
    },
    {
      label: "Today / Week / Month",
      value: `${analytics.todaySubmissions} · ${analytics.weeklySubmissions} · ${analytics.monthlySubmissions}`,
      sub: "IST submission cadence",
      icon: Calendar,
      accent: "text-white",
      onClick: () => onNavigateCrm?.("inbox"),
    },
    {
      label: "Archived Inquiries",
      value: analytics.archivedInquiries,
      sub: `${analytics.starredEmails} starred emails`,
      icon: Archive,
      accent: "text-neutral-300",
      onClick: () => onNavigateCrm?.("inbox"),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Real-Time CRM KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="text-left kinetic-card rounded-2xl p-5 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/40 transition-all cursor-pointer group shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{card.label}</span>
                <span className="w-7 h-7 rounded-lg bg-sky-400/[0.08] border border-sky-400/20 flex items-center justify-center group-hover:bg-sky-400/[0.14] group-hover:border-sky-400/40 transition-colors">
                  <Icon className="w-3.5 h-3.5 text-sky-300" />
                </span>
              </div>
              <div className={`font-tech text-2xl sm:text-3xl font-bold tabular-nums mt-3 ${card.accent}`}>
                {card.value}
              </div>
              <div className="text-[11.5px] text-slate-400 mt-1.5">{card.sub}</div>
            </button>
          );
        })}
      </div>

      {/* Charts Row 1: Inquiry Trends & Monthly Lead Generation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-tech text-base font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-300" /> Inquiry Trends (14 Days · IST)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Daily incoming contact &amp; quote submissions</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-sky-400/10 border border-sky-400/25 text-xs font-mono-tech tabular-nums text-sky-200">
              {analytics.inquiryTrends.reduce((a, b) => a + b.count, 0)} total
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-36 overflow-visible">
              <defs>
                <linearGradient id="karvionTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#89AACC" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#89AACC" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75, 1].map((ratio) => {
                const gy = padY + plotH * (1 - ratio);
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    y1={gy}
                    x2={svgWidth - padX}
                    y2={gy}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 3"
                  />
                );
              })}
              {areaPath ? <path d={areaPath} fill="url(#karvionTrendFill)" /> : null}
              {linePath ? (
                <path d={linePath} fill="none" stroke="#89AACC" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              ) : null}
              {points.map((pt) => (
                <g key={pt.date}>
                  <circle cx={pt.x} cy={pt.y} r="3.5" fill="#0a0a0a" stroke="#a9c9e8" strokeWidth="2" />
                  <title>{`${pt.date}: ${pt.count} inquiry(s)`}</title>
                </g>
              ))}
            </svg>
            <div className="flex justify-between text-[11px] font-mono-tech text-neutral-500 px-1 pt-1">
              <span>{analytics.inquiryTrends[0]?.label}</span>
              <span>{analytics.inquiryTrends[Math.floor(analytics.inquiryTrends.length / 2)]?.label}</span>
              <span>{analytics.inquiryTrends[analytics.inquiryTrends.length - 1]?.label}</span>
            </div>
          </div>
        </div>

        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#89AACC]" /> Monthly Lead Generation (6 Months)
              </h3>
              <p className="text-xs text-neutral-400 mt-0.5">Total leads vs converted deals per month</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-neutral-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#89AACC]" /> Leads
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Converted
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-3 items-end h-40 pt-4">
            {analytics.monthlyLeadGeneration.map((m) => {
              const leadH = Math.max(6, Math.round((m.leads / monthMax) * 100));
              const convH = m.converted > 0 ? Math.max(6, Math.round((m.converted / monthMax) * 100)) : 0;
              return (
                <div key={m.month} className="flex flex-col items-center gap-2 h-full justify-end">
                  <div className="text-[11px] font-mono-tech tabular-nums text-neutral-300">
                    {m.leads}
                  </div>
                  <div className="w-full max-w-[44px] h-24 flex items-end justify-center gap-1">
                    <div
                      className="w-4 rounded-t-md bg-[#89AACC]/80 transition-all"
                      style={{ height: `${leadH}%` }}
                      title={`${m.label}: ${m.leads} leads`}
                    />
                    <div
                      className="w-3 rounded-t-md bg-emerald-400/85 transition-all"
                      style={{ height: `${convH}%` }}
                      title={`${m.label}: ${m.converted} converted`}
                    />
                  </div>
                  <span className="text-[11px] font-mono-tech text-neutral-400 whitespace-nowrap">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Charts Row 2: Lead Status Distribution, Inquiry Sources, Top Services & Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <h3 className="text-base font-semibold text-white">Lead Status Distribution</h3>
          {analytics.statusDistribution.length === 0 ? (
            <p className="text-sm text-neutral-400">No leads recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.statusDistribution.map((s) => {
                const pct = Math.round((s.count / totalStatus) * 100);
                return (
                  <div key={s.status} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`px-2.5 py-0.5 rounded-full border ${getStatusBadgeClass(s.status)}`}>
                        {s.status}
                      </span>
                      <span className="font-mono-tech tabular-nums text-neutral-300">
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full accent-gradient" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <h3 className="text-base font-semibold text-white">Inquiry Sources</h3>
          {analytics.inquirySources.length === 0 ? (
            <p className="text-sm text-neutral-400">No inquiry sources recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.inquirySources.map((src) => {
                const pct = Math.round((src.count / totalSources) * 100);
                return (
                  <div key={src.source} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-200 font-medium">{src.source}</span>
                      <span className="font-mono-tech tabular-nums text-[#89AACC]">
                        {src.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full bg-sky-400/75" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {analytics.categoryBreakdown.length > 0 ? (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-xs font-medium text-neutral-400">Smart Inbox Categories</div>
              <div className="flex flex-wrap gap-2">
                {analytics.categoryBreakdown.map((c) => (
                  <span
                    key={c.category}
                    className={`px-2.5 py-1 rounded-full border text-xs ${getCategoryBadgeClass(c.category)}`}
                  >
                    {c.category}: <strong className="tabular-nums">{c.count}</strong>
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
          <h3 className="text-base font-semibold text-white">Top Requested Services</h3>
          {analytics.topServices.length === 0 ? (
            <p className="text-sm text-neutral-400">No service requests recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {analytics.topServices.map((sv) => (
                <div
                  key={sv.service}
                  className="flex items-center justify-between gap-3 py-2 border-b border-white/5 last:border-b-0 text-sm"
                >
                  <span className="text-neutral-200 truncate">{sv.service}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#89AACC]/15 text-[#a8c6e5] font-mono-tech text-xs tabular-nums shrink-0">
                    {sv.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
