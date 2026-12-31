"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Clock,
  LifeBuoy,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  UserCheck,
  X,
} from "lucide-react";
import { formatIstDateTime, formatIstShort, getPriorityBadgeClass } from "@/components/crm/crm-utils";
import type { TicketStatus } from "@/lib/types";

export interface TicketMessageItem {
  id: string;
  ticket_id: string;
  sender_type: "CLIENT" | "ADMIN" | string;
  sender_name: string;
  message_text: string;
  created_at: string;
}

export interface SupportTicketItem {
  id: string;
  ticket_number: string;
  requester_name: string;
  requester_email: string;
  category: string;
  priority: string;
  status: TicketStatus | string;
  subject: string;
  created_at: string;
  updated_at: string;
  messages?: TicketMessageItem[];
}

const TICKET_STATUSES: TicketStatus[] = ["Open", "In Progress", "Waiting on Client", "Resolved", "Closed"];
const TICKET_PRIORITIES = ["All", "Urgent", "High", "Medium", "Low"];

function getTicketStatusBadge(status: string): string {
  switch (status) {
    case "Open":
      return "bg-sky-500/15 text-sky-300 border-sky-500/35";
    case "In Progress":
      return "bg-[#89AACC]/20 text-[#a8c6e5] border-[#89AACC]/40";
    case "Waiting on Client":
      return "bg-amber-500/15 text-amber-300 border-amber-500/35";
    case "Resolved":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
    case "Closed":
    default:
      return "bg-white/10 text-neutral-300 border-white/15";
  }
}

export function SupportTicketsPanel({
  initialTickets,
  onOpenCustomer360,
  onTicketsChanged,
}: {
  initialTickets: SupportTicketItem[];
  onOpenCustomer360: (emailOrId: string) => void;
  onTicketsChanged: () => void;
}) {
  const [tickets, setTickets] = useState<SupportTicketItem[]>(initialTickets);
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string | null>(initialTickets[0]?.id || null);
  const [liveSync, setLiveSync] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>("");
  const [replyStatus, setReplyStatus] = useState<TicketStatus>("In Progress");
  const [sending, setSending] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>("");

  const inFlightRef = useRef(false);
  const onTicketsChangedRef = useRef(onTicketsChanged);
  onTicketsChangedRef.current = onTicketsChanged;

  useEffect(() => {
    setTickets(initialTickets);
    setSelectedId((prev) => {
      if (prev && initialTickets.some((t) => t.id === prev)) return prev;
      return initialTickets[0]?.id || null;
    });
  }, [initialTickets]);

  const fetchTickets = useCallback(async (silent = false) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch("/api/admin/tickets/?refresh=1", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.data)) {
          setTickets(json.data);
          setSelectedId((prev) => {
            if (prev && json.data.some((t: SupportTicketItem) => t.id === prev)) return prev;
            return json.data[0]?.id || null;
          });
        }
        if (json.syncedAt) setLastSyncedAt(json.syncedAt);
        onTicketsChangedRef.current();
      }
    } finally {
      inFlightRef.current = false;
      if (!silent) setRefreshing(false);
    }
  }, []);

  // Live 12s auto-refresh + immediate refresh on tab focus
  useEffect(() => {
    if (!liveSync) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchTickets(true);
      }
    }, 12000);
    const onVis = () => {
      if (document.visibilityState === "visible") {
        void fetchTickets(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [liveSync, fetchTickets]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { All: tickets.length };
    for (const st of TICKET_STATUSES) map[st] = 0;
    for (const t of tickets) {
      map[t.status] = (map[t.status] || 0) + 1;
    }
    return map;
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== "All" && t.status !== statusFilter) return false;
      if (priorityFilter !== "All" && t.priority !== priorityFilter) return false;
      if (!q) return true;
      const msgText = (t.messages || []).map((m) => m.message_text).join(" ");
      return `${t.ticket_number} ${t.requester_name} ${t.requester_email} ${t.category} ${t.subject} ${msgText}`
        .toLowerCase()
        .includes(q);
    });
  }, [tickets, statusFilter, priorityFilter, search]);

  const activeTicket = useMemo(
    () => filteredTickets.find((t) => t.id === selectedId) || filteredTickets[0] || null,
    [filteredTickets, selectedId]
  );

  const handleSendReply = async (overrideStatus?: TicketStatus) => {
    if (!activeTicket) return;
    const text = replyText.trim() || (overrideStatus === "Resolved" ? "Marked resolved by Karvion Support." : "");
    if (!text) return;

    setSending(true);
    setFeedback("");
    try {
      const targetStatus = overrideStatus || replyStatus;
      const res = await fetch("/api/admin/tickets/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketId: activeTicket.id,
          messageText: text,
          status: targetStatus,
        }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setReplyText("");
        setFeedback(
          json.data?.emailSent
            ? `Reply posted on ${activeTicket.ticket_number} and emailed to ${activeTicket.requester_email}.`
            : `Reply saved on ${activeTicket.ticket_number} (${targetStatus}).`
        );
        await fetchTickets(false);
      } else {
        setFeedback(json.error?.message || "Failed to send support reply.");
      }
    } finally {
      setSending(false);
    }
  };

  const handleMetaUpdate = async (ticketId: string, patch: { status?: TicketStatus; priority?: string }) => {
    setFeedback("");
    const res = await fetch("/api/admin/tickets/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, ...patch }),
    });
    if (res.ok) {
      setFeedback("Ticket updated.");
      await fetchTickets(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Live Sync Toolbar */}
      <div className="relative rounded-3xl p-4 sm:p-5 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-3.5 overflow-hidden">
        <div className="laser-divider absolute bottom-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl accent-gradient flex items-center justify-center text-slate-950 shrink-0 shadow-[0_6px_20px_rgba(56,189,248,0.28)]">
              <LifeBuoy className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-tech text-base sm:text-lg font-bold text-white">
                  Dedicated Support Tickets Desk
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#89AACC]/15 border border-[#89AACC]/30 text-xs font-mono-tech tabular-nums text-[#a8c6e5]">
                  {(statusCounts["Open"] || 0) + (statusCounts["In Progress"] || 0)} active
                </span>
                {liveSync ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono-tech border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE · 12s
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-neutral-400">
                Segregated from Live Mail — tracks client support submissions, full message threads, and live replies.
                {lastSyncedAt ? ` · Updated ${formatIstShort(lastSyncedAt)}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={liveSync}
                onChange={(e) => setLiveSync(e.target.checked)}
                className="rounded border-white/20"
              />
              <span>Live Sync (12s)</span>
            </label>
            <button
              type="button"
              onClick={() => fetchTickets(false)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#89AACC] ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Refreshing..." : "Refresh Tickets"}
            </button>
          </div>
        </div>

        {feedback ? (
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/30 text-xs text-[#a8c6e5]">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback("")} className="text-neutral-400 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : null}

        {/* Status Pills + Search + Priority */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {["All", ...TICKET_STATUSES].map((st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs cursor-pointer border transition-colors ${
                    active
                      ? "bg-[#89AACC]/25 border-[#89AACC]/50 text-white font-semibold"
                      : "bg-white/[0.03] border-white/10 text-neutral-300 hover:text-white"
                  }`}
                >
                  <span>{st}</span>
                  <span className="font-mono-tech text-[11px] text-[#a8c6e5]">{statusCounts[st] ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ticket #, requester, message..."
                className="w-full bg-[#121318] border border-white/15 rounded-full pl-8 pr-3.5 py-1.5 text-xs text-white placeholder:text-neutral-500"
              />
            </div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter tickets by priority"
              className="bg-[#121318] border border-white/15 rounded-full px-3 py-1.5 text-xs text-white"
            >
              {TICKET_PRIORITIES.map((p) => (
                <option key={p} value={p} className="bg-[#121318]">
                  {p === "All" ? "All Priorities" : `Priority: ${p}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Split View: Ticket Queue & Conversation Thread */}
      {filteredTickets.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-neutral-400 border border-white/10">
          No support tickets match the current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[380px_1fr] gap-4 items-start">
          {/* Left Queue */}
          <div className="liquid-glass rounded-3xl border border-white/10 overflow-hidden divide-y divide-white/5 max-h-[680px] overflow-y-auto">
            {filteredTickets.map((t) => {
              const selected = activeTicket?.id === t.id;
              const msgCount = t.messages?.length ?? 0;
              const lastMsg = t.messages?.[msgCount - 1];
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer space-y-1.5 ${
                    selected
                      ? "bg-[#89AACC]/15 border-l-2 border-l-[#89AACC]"
                      : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech">
                    <span className="text-[#89AACC]">{t.ticket_number}</span>
                    <span className="text-neutral-400">{formatIstShort(t.updated_at || t.created_at)}</span>
                  </div>
                  <div className="text-sm font-semibold text-white line-clamp-1">{t.subject}</div>
                  <div className="text-xs text-neutral-300 truncate">
                    {t.requester_name} · <span className="font-mono-tech text-[#89AACC]">{t.requester_email}</span>
                  </div>
                  {lastMsg ? (
                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">{lastMsg.message_text}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] ${getTicketStatusBadge(t.status)}`}>
                      {t.status}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] ${getPriorityBadgeClass(t.priority)}`}>
                      {t.priority}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-300">
                      {t.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 ml-auto">
                      <MessageSquare className="w-3 h-3" /> {msgCount}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Ticket Detail & Thread */}
          {activeTicket ? (
            <div className="liquid-glass rounded-3xl border border-white/10 p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#89AACC]/15 border border-[#89AACC]/30 text-[#a8c6e5]">
                      {activeTicket.ticket_number}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full border ${getTicketStatusBadge(activeTicket.status)}`}>
                      {activeTicket.status}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full border ${getPriorityBadgeClass(activeTicket.priority)}`}>
                      Priority: {activeTicket.priority}
                    </span>
                    <span className="text-neutral-400">{activeTicket.category}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white">{activeTicket.subject}</h3>
                  <div className="text-xs text-neutral-300 flex flex-wrap items-center gap-2">
                    <span className="font-medium text-white">{activeTicket.requester_name}</span>
                    <span>·</span>
                    <a
                      href={`mailto:${activeTicket.requester_email}`}
                      className="font-mono-tech text-[#89AACC] hover:underline"
                    >
                      {activeTicket.requester_email}
                    </a>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1 font-mono-tech text-neutral-400">
                      <Clock className="w-3 h-3" /> Opened {formatIstDateTime(activeTicket.created_at)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenCustomer360(activeTicket.requester_email)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#89AACC]" /> Customer 360°
                  </button>
                  <select
                    value={activeTicket.status}
                    onChange={(e) => handleMetaUpdate(activeTicket.id, { status: e.target.value as TicketStatus })}
                    aria-label="Update ticket status"
                    className="bg-[#121318] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                  >
                    {TICKET_STATUSES.map((st) => (
                      <option key={st} value={st} className="bg-[#121318]">
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Conversation Thread */}
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {!activeTicket.messages || activeTicket.messages.length === 0 ? (
                  <p className="text-xs text-neutral-500">No messages recorded on this ticket yet.</p>
                ) : (
                  activeTicket.messages.map((m) => {
                    const isAdmin = m.sender_type === "ADMIN";
                    return (
                      <div
                        key={m.id}
                        className={`p-4 rounded-2xl border space-y-1.5 ${
                          isAdmin
                            ? "bg-[#89AACC]/10 border-[#89AACC]/25 ml-0 sm:ml-6"
                            : "bg-black/45 border-white/10 mr-0 sm:mr-6"
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-mono-tech text-[#89AACC] font-medium">
                            {isAdmin ? "KARVION SUPPORT" : "CLIENT"} · {m.sender_name}
                          </span>
                          <span className="font-mono-tech text-[11px] text-neutral-400">
                            {formatIstDateTime(m.created_at)}
                          </span>
                        </div>
                        <div className="text-sm text-neutral-100 whitespace-pre-wrap leading-relaxed">
                          {m.message_text}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Reply Composer */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Write support response to ${activeTicket.requester_name}...`}
                  className="w-full bg-white/5 border border-white/15 rounded-2xl px-4 py-3 text-sm text-white leading-relaxed"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs text-neutral-300">
                    <span>Set status on send:</span>
                    <select
                      value={replyStatus}
                      onChange={(e) => setReplyStatus(e.target.value as TicketStatus)}
                      aria-label="Next ticket status after reply"
                      className="bg-[#121318] border border-white/15 rounded-full px-3 py-1 text-xs text-white"
                    >
                      {TICKET_STATUSES.map((st) => (
                        <option key={st} value={st} className="bg-[#121318]">
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={sending || !replyText.trim()}
                      onClick={() => handleSendReply()}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" /> {sending ? "Sending..." : "Send Reply"}
                    </button>
                    <button
                      type="button"
                      disabled={sending}
                      onClick={() => handleSendReply("Resolved")}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 text-xs cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
