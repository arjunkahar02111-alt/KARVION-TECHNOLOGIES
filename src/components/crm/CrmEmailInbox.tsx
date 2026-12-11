"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Archive,
  ArrowLeft,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCheck,
  Copy,
  Download,
  Flag,
  Inbox,
  Mail,
  MailOpen,
  Paperclip,
  PenSquare,
  RefreshCw,
  Search,
  Send,
  Star,
  Tag,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import type { CrmEmailRecord, EmailCategory } from "@/lib/types";
import {
  EMAIL_CATEGORIES,
  formatIstDateTime,
  formatIstShort,
  getCategoryBadgeClass,
  getChronoGroup,
  getPriorityBadgeClass,
  type ChronoGroup,
} from "@/components/crm/crm-utils";

interface EmailListPayload {
  items: CrmEmailRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  counts: {
    all: number;
    unread: number;
    read: number;
    starred: number;
    important: number;
    archived: number;
    byCategory: Record<string, number>;
    bySource?: {
      all: number;
      imap_inbox: number;
      website_form: number;
      outbound_reply: number;
    };
  };
}

interface ImapStatus {
  configured: boolean;
  host: string | null;
  userMasked: string | null;
  totalInbox: number;
  error?: string;
}

const PREFS_KEY = "karvion_crm_inbox_prefs_v2";

function splitStructuredBody(rawText: string): {
  mainMessage: string;
  details: Array<{ key: string; value: string }>;
} {
  const marker = rawText.search(/\n--- (?:Submission|Support Ticket) Details ---\n/);
  if (marker === -1) {
    return { mainMessage: rawText, details: [] };
  }
  const mainMessage = rawText.slice(0, marker).trim();
  const tail = rawText.slice(marker).replace(/^[\s\S]*?Details ---\n/, "");
  const details: Array<{ key: string; value: string }> = [];
  for (const line of tail.split("\n")) {
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (key && value) details.push({ key, value });
  }
  return { mainMessage, details };
}

function formatSourceLabel(source: CrmEmailRecord["source"]): string {
  if (source === "website_form") return "Website Query";
  if (source === "support_ticket") return "Support Ticket";
  if (source === "imap_inbox") return "Client Email";
  return "Outbound";
}

export function CrmEmailInbox({
  onOpenCustomer360,
  onDataChanged,
  storageIsVercelTmp,
  mongoConfigured,
}: {
  onOpenCustomer360: (emailOrId: string) => void;
  onDataChanged: () => void;
  storageIsVercelTmp?: boolean;
  mongoConfigured?: boolean;
}) {
  const [filter, setFilter] = useState<string>("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "imap_inbox" | "website_form" | "outbound_reply">("all");
  const [category, setCategory] = useState<string>("All");
  const [datePreset, setDatePreset] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedQuery, setDebouncedQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [syncingImap, setSyncingImap] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");

  const [emailData, setEmailData] = useState<EmailListPayload>({
    items: [],
    total: 0,
    page: 1,
    pageSize: 25,
    totalPages: 1,
    counts: {
      all: 0,
      unread: 0,
      read: 0,
      starred: 0,
      important: 0,
      archived: 0,
      byCategory: {},
      bySource: { all: 0, imap_inbox: 0, website_form: 0, outbound_reply: 0 },
    },
  });
  const [imapStatus, setImapStatus] = useState<ImapStatus | null>(null);
  const [liveMongoActive, setLiveMongoActive] = useState<boolean>(Boolean(mongoConfigured));

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [confirmDeleteIds, setConfirmDeleteIds] = useState<string[] | null>(null);
  const [copiedType, setCopiedType] = useState<"body" | "email" | null>(null);
  const [showHtmlView, setShowHtmlView] = useState<boolean>(false);
  const [loadingFullUid, setLoadingFullUid] = useState<boolean>(false);
  const fullFetchedIdsRef = useRef<Set<string>>(new Set());
  const fullBodyAbortRef = useRef<AbortController | null>(null);

  const [replyOpen, setReplyOpen] = useState<boolean>(false);
  const [replySubject, setReplySubject] = useState<string>("");
  const [replyBody, setReplyBody] = useState<string>("");
  const [replySending, setReplySending] = useState<boolean>(false);

  const [composeOpen, setComposeOpen] = useState<boolean>(false);
  const [composeForm, setComposeForm] = useState({ toEmail: "", recipientName: "", subject: "", message: "" });
  const [composeSending, setComposeSending] = useState<boolean>(false);

  // Load saved filter preferences
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.filter) setFilter(p.filter);
        if (p.sourceFilter) setSourceFilter(p.sourceFilter);
        if (p.category) setCategory(p.category);
        if (p.sort === "oldest" || p.sort === "newest") setSort(p.sort);
        if (typeof p.autoRefresh === "boolean") setAutoRefresh(p.autoRefresh);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ filter, sourceFilter, category, sort, autoRefresh }));
    } catch {
      // ignore
    }
  }, [filter, sourceFilter, category, sort, autoRefresh]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
      setPage(1);
    }, 280);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const inFlightSyncRef = useRef<boolean>(false);
  const prevUnreadRef = useRef<number | null>(null);
  const onDataChangedRef = useRef(onDataChanged);
  onDataChangedRef.current = onDataChanged;

  const fetchEmails = useCallback(
    async (withImapSync = false, silent = false) => {
      if (withImapSync && inFlightSyncRef.current) return;
      if (withImapSync) {
        inFlightSyncRef.current = true;
        setSyncingImap(true);
      } else if (!silent) {
        setLoading(true);
      }
      if (!silent) setErrorMsg("");

      try {
        const qs = new URLSearchParams({
          sync: withImapSync ? "1" : "0",
          refresh: "1",
          filter,
          source: sourceFilter,
          category,
          datePreset,
          sort,
          page: String(page),
          pageSize: "25",
        });
        if (dateFrom) qs.set("dateFrom", dateFrom);
        if (dateTo) qs.set("dateTo", dateTo);
        if (debouncedQuery.trim()) qs.set("q", debouncedQuery.trim());

        const res = await fetch(`/api/admin/crm-mail/?${qs.toString()}`, { cache: "no-store" });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          if (!silent) setErrorMsg(json.error?.message || "Failed to load inbox messages.");
          return;
        }
        if (json.data?.emails) {
          setEmailData(json.data.emails);
          const nextUnread = Number(json.data.emails?.counts?.unread ?? 0);
          if (prevUnreadRef.current !== null && prevUnreadRef.current !== nextUnread) {
            onDataChangedRef.current();
          }
          prevUnreadRef.current = nextUnread;
        }
        if (json.data?.inbox) {
          setImapStatus(json.data.inbox);
        }
        if (json.data?.syncedAt) {
          setLastSyncedAt(json.data.syncedAt);
        }
        if (typeof json.data?.storage?.mongoConfigured === "boolean") {
          setLiveMongoActive(json.data.storage.mongoConfigured);
        }
      } catch {
        if (!silent) setErrorMsg("Network error while loading CRM inbox.");
      } finally {
        setLoading(false);
        if (withImapSync) {
          inFlightSyncRef.current = false;
          setSyncingImap(false);
        }
      }
    },
    [filter, sourceFilter, category, datePreset, dateFrom, dateTo, sort, page, debouncedQuery]
  );

  // Instant DB load + automatic initial live IMAP sync
  const didInitialImapSyncRef = useRef(false);
  useEffect(() => {
    void fetchEmails(false).then(() => {
      if (!didInitialImapSyncRef.current) {
        didInitialImapSyncRef.current = true;
        void fetchEmails(true, true);
      }
    });
  }, [fetchEmails]);

  // Real-time 15s live polling + sync on tab focus/visibility
  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchEmails(true, true);
      }
    }, 15000);
    const onVis = () => {
      if (document.visibilityState === "visible") {
        void fetchEmails(true, true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [autoRefresh, fetchEmails]);

  const activeEmail = useMemo(
    () => emailData.items.find((m) => m.id === selectedId) || null,
    [emailData.items, selectedId]
  );

  // Group emails chronologically while preserving exact sort order
  const groupedEmails = useMemo(() => {
    const groups: Array<{ label: ChronoGroup; items: CrmEmailRecord[] }> = [];
    for (const item of emailData.items) {
      const grp = getChronoGroup(item.receivedAt);
      const last = groups[groups.length - 1];
      if (last && last.label === grp) {
        last.items.push(item);
      } else {
        groups.push({ label: grp, items: [item] });
      }
    }
    return groups;
  }, [emailData.items]);

  const mutateEmails = async (
    ids: string[],
    action:
      | "markRead"
      | "markUnread"
      | "star"
      | "unstar"
      | "important"
      | "unimportant"
      | "archive"
      | "unarchive"
      | "delete"
      | "setCategory",
    cat?: EmailCategory,
    silent = false
  ) => {
    if (ids.length === 0) return;
    const idSet = new Set(ids);

    // Apply instant optimistic UI state for non-destructive actions so the email stays open & zero flicker occurs
    if (
      action === "markRead" ||
      action === "markUnread" ||
      action === "star" ||
      action === "unstar" ||
      action === "important" ||
      action === "unimportant" ||
      (action === "setCategory" && cat)
    ) {
      setEmailData((prev) => {
        let unreadDelta = 0;
        let readDelta = 0;
        let starDelta = 0;
        let impDelta = 0;

        const nextItems = prev.items.map((m) => {
          if (!idSet.has(m.id)) return m;
          const next = { ...m };
          if (action === "markRead" && !m.isRead) {
            next.isRead = true;
            unreadDelta -= 1;
            readDelta += 1;
          } else if (action === "markUnread" && m.isRead) {
            next.isRead = false;
            unreadDelta += 1;
            readDelta -= 1;
          } else if (action === "star" && !m.isStarred) {
            next.isStarred = true;
            starDelta += 1;
          } else if (action === "unstar" && m.isStarred) {
            next.isStarred = false;
            starDelta -= 1;
          } else if (action === "important" && !m.isImportant) {
            next.isImportant = true;
            next.priority = "High";
            impDelta += 1;
          } else if (action === "unimportant" && m.isImportant) {
            next.isImportant = false;
            next.priority = "Normal";
            impDelta -= 1;
          } else if (action === "setCategory" && cat) {
            next.category = cat;
          }
          return next;
        });

        return {
          ...prev,
          items: nextItems,
          counts: {
            ...prev.counts,
            unread: Math.max(0, prev.counts.unread + unreadDelta),
            read: Math.max(0, prev.counts.read + readDelta),
            starred: Math.max(0, prev.counts.starred + starDelta),
            important: Math.max(0, prev.counts.important + impDelta),
          },
        };
      });
    }

    const res = await fetch("/api/admin/crm-mail/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, action, category: cat }),
    });

    if (res.ok && (action === "delete" || action === "archive" || action === "unarchive")) {
      if (action === "delete") {
        if (selectedId && idSet.has(selectedId)) setSelectedId(null);
        setSelectedIds(new Set());
        setConfirmDeleteIds(null);
        if (!silent) setFeedback(`Deleted ${ids.length} message(s).`);
      } else if (action === "archive") {
        if (selectedId && idSet.has(selectedId) && filter !== "archived") setSelectedId(null);
        setSelectedIds(new Set());
        if (!silent) setFeedback(`Archived ${ids.length} message(s).`);
      } else {
        setSelectedIds(new Set());
        if (!silent) setFeedback(`Restored ${ids.length} message(s).`);
      }
      await fetchEmails(false);
      onDataChanged();
    } else if (res.ok && !silent && (action === "markRead" || action === "markUnread") && ids.length > 1) {
      setSelectedIds(new Set());
      await fetchEmails(false);
    }
  };

  const handleSelectEmail = async (item: CrmEmailRecord) => {
    setSelectedId(item.id);
    setReplyOpen(false);
    setShowHtmlView(false);
    setReplySubject(item.subject.startsWith("Re:") ? item.subject : `Re: ${item.subject}`);
    setReplyBody("");

    // Mark as read optimistically without closing or refreshing the list
    if (!item.isRead) {
      void mutateEmails([item.id], "markRead", undefined, true);
    }

    // For IMAP messages, always ensure complete RFC822 body is fetched once per session (25s timeout)
    if (item.source === "imap_inbox" && item.imapUid && !fullFetchedIdsRef.current.has(item.id)) {
      if (fullBodyAbortRef.current) {
        fullBodyAbortRef.current.abort();
      }
      const controller = new AbortController();
      fullBodyAbortRef.current = controller;
      const timer = window.setTimeout(() => controller.abort(), 25000);
      setLoadingFullUid(true);
      try {
        const res = await fetch(
          `/api/admin/crm-mail/?uid=${encodeURIComponent(String(item.imapUid))}&emailId=${encodeURIComponent(item.id)}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = await res.json();
          fullFetchedIdsRef.current.add(item.id);
          if (json.data?.email) {
            setEmailData((prev) => ({
              ...prev,
              items: prev.items.map((x) => (x.id === item.id ? json.data.email : x)),
            }));
          }
        }
      } catch {
        // Keep already-synced message text visible if request aborted or timed out
      } finally {
        window.clearTimeout(timer);
        if (fullBodyAbortRef.current === controller) {
          setLoadingFullUid(false);
        }
      }
    } else {
      setLoadingFullUid(false);
    }
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const copyText = async (text: string, type: "body" | "email") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleSendReply = async () => {
    if (!activeEmail || !replyBody.trim()) return;
    setReplySending(true);
    setFeedback("");
    try {
      const res = await fetch("/api/admin/enquiries/reply/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryId: activeEmail.enquiryId || undefined,
          toEmail: activeEmail.replyToEmail || activeEmail.senderEmail,
          recipientName: activeEmail.senderName,
          subject: replySubject.trim() || `Re: ${activeEmail.subject}`,
          message: replyBody.trim(),
        }),
      });
      const d = await res.json();
      if (res.ok && d.ok && d.data?.sent) {
        setFeedback(`Reply delivered to ${activeEmail.replyToEmail || activeEmail.senderEmail}.`);
        setReplyOpen(false);
        setReplyBody("");
        await fetchEmails(false);
        onDataChanged();
      } else if (res.ok && d.ok) {
        setFeedback(`Reply logged (${d.data?.error || "SMTP offline — check .env"}).`);
        setReplyOpen(false);
        setReplyBody("");
        await fetchEmails(false);
        onDataChanged();
      } else {
        setFeedback(d.error?.message || "Could not send reply.");
      }
    } finally {
      setReplySending(false);
    }
  };

  const handleComposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeForm.toEmail.trim() || !composeForm.subject.trim() || !composeForm.message.trim()) return;
    setComposeSending(true);
    setFeedback("");
    try {
      const res = await fetch("/api/admin/crm-mail/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "compose", ...composeForm }),
      });
      const d = await res.json();
      if (res.ok && d.ok) {
        setFeedback(
          d.data?.sent
            ? `Email sent to ${composeForm.toEmail}!`
            : `Email logged to CRM (${d.data?.error || "SMTP not configured"}).`
        );
        setComposeOpen(false);
        setComposeForm({ toEmail: "", recipientName: "", subject: "", message: "" });
        await fetchEmails(false);
        onDataChanged();
      } else {
        setFeedback(d.error?.message || "Failed to send email.");
      }
    } finally {
      setComposeSending(false);
    }
  };

  const filterButtons = [
    { id: "all", label: "All Emails", count: emailData.counts.all, icon: Inbox },
    { id: "unread", label: "Unread", count: emailData.counts.unread, icon: Mail },
    { id: "read", label: "Read", count: emailData.counts.read, icon: MailOpen },
    { id: "starred", label: "Starred", count: emailData.counts.starred, icon: Star },
    { id: "important", label: "Important", count: emailData.counts.important, icon: Flag },
    { id: "archived", label: "Archived", count: emailData.counts.archived, icon: Archive },
  ];

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Sync, Search, Date Presets, Sort */}
      <div className="liquid-glass rounded-3xl p-4 sm:p-5 border border-white/10 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl accent-gradient flex items-center justify-center text-black shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-white">
                  Live Client Email &amp; Inquiry Inbox
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#89AACC]/15 border border-[#89AACC]/30 text-xs font-mono-tech tabular-nums text-[#a8c6e5]">
                  {emailData.counts.unread} unread
                </span>
                {autoRefresh ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono-tech border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE · 15s
                  </span>
                ) : null}
                {imapStatus ? (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-mono-tech border ${
                      imapStatus.configured && !imapStatus.error
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                    }`}
                  >
                    {imapStatus.configured
                      ? imapStatus.error
                        ? "IMAP Check Needed"
                        : `IMAP (${imapStatus.totalInbox})`
                      : "Web Form + Local DB"}
                  </span>
                ) : null}
                {liveMongoActive ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-mono-tech border bg-emerald-500/15 text-emerald-300 border-emerald-500/30">
                    MongoDB Persistent
                  </span>
                ) : null}
              </div>
              <p className="text-xs text-neutral-400">
                Segregated Live Mail &amp; Website Enquiries (Asia/Kolkata · IST) — Support Tickets live in their own Support Desk tab.
                {lastSyncedAt ? ` · Updated ${formatIstShort(lastSyncedAt)}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded border-white/20"
              />
              <span>Live Sync (15s)</span>
            </label>
            <button
              type="button"
              onClick={() => fetchEmails(true)}
              disabled={syncingImap}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-white cursor-pointer disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#89AACC] ${syncingImap ? "animate-spin" : ""}`} />
              {syncingImap ? "Syncing Mailbox..." : "Sync Mailbox"}
            </button>
            <button
              type="button"
              onClick={() => setComposeOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
            >
              <PenSquare className="w-3.5 h-3.5" /> Compose
            </button>
          </div>
        </div>

        {storageIsVercelTmp ? (
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 leading-relaxed">
            Serverless ephemeral storage detected: click <strong>Sync Mailbox</strong> anytime to pull all recent client emails from <span className="font-mono-tech">admin@karviontechnologies.in</span>.
          </div>
        ) : null}

        {feedback ? (
          <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/30 text-xs text-[#a8c6e5]">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback("")} className="text-neutral-400 hover:text-white cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : null}

        {errorMsg ? (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-red-500/10 border border-red-500/25 text-xs text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        {/* Channel / Source Segregation Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {[
            {
              id: "all" as const,
              label: "All Inbound Mail",
              count: emailData.counts.bySource?.all ?? emailData.counts.all,
            },
            {
              id: "imap_inbox" as const,
              label: "Live Mail (IMAP)",
              count: emailData.counts.bySource?.imap_inbox ?? 0,
            },
            {
              id: "website_form" as const,
              label: "Website Enquiries",
              count: emailData.counts.bySource?.website_form ?? 0,
            },
            {
              id: "outbound_reply" as const,
              label: "Sent Replies",
              count: emailData.counts.bySource?.outbound_reply ?? 0,
            },
          ].map((src) => {
            const active = sourceFilter === src.id;
            return (
              <button
                key={src.id}
                type="button"
                onClick={() => {
                  setSourceFilter(src.id);
                  setPage(1);
                  setSelectedIds(new Set());
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs cursor-pointer transition-colors border ${
                  active
                    ? "bg-[#89AACC]/25 border-[#89AACC]/50 text-white font-semibold"
                    : "bg-white/[0.03] border-white/10 text-neutral-300 hover:text-white hover:bg-white/10"
                }`}
              >
                <span>{src.label}</span>
                <span className="font-mono-tech text-[11px] tabular-nums text-[#a8c6e5]">{src.count}</span>
              </button>
            );
          })}
        </div>

        {/* Search + Date Filters + Sort */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <div className="relative flex-1 min-w-[230px]">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search sender name, email, subject, or message body..."
              className="w-full bg-[#121318] border border-white/15 rounded-full pl-10 pr-4 py-2 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-[#89AACC]/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 bg-[#121318] border border-white/15 rounded-full px-3 py-1.5 text-xs text-neutral-300">
              <Calendar className="w-3.5 h-3.5 text-[#89AACC]" />
              <select
                value={datePreset}
                onChange={(e) => {
                  setDatePreset(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter emails by date range"
                className="bg-transparent text-xs text-white focus:outline-none"
              >
                <option value="all" className="bg-[#121318]">All Time</option>
                <option value="today" className="bg-[#121318]">Today (IST)</option>
                <option value="week" className="bg-[#121318]">This Week</option>
                <option value="month" className="bg-[#121318]">This Month</option>
                <option value="custom" className="bg-[#121318]">Custom Range</option>
              </select>
            </div>

            {datePreset === "custom" ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Start date"
                  className="bg-[#121318] border border-white/15 rounded-full px-3 py-1.5 text-xs text-white"
                />
                <span className="text-xs text-neutral-500">to</span>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  aria-label="End date"
                  className="bg-[#121318] border border-white/15 rounded-full px-3 py-1.5 text-xs text-white"
                />
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setSort((s) => (s === "newest" ? "oldest" : "newest"));
                setPage(1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#121318] border border-white/15 text-xs text-neutral-200 hover:border-[#89AACC]/40 cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-[#89AACC]" />
              {sort === "newest" ? "Newest First" : "Oldest First"}
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Banner */}
      {confirmDeleteIds && confirmDeleteIds.length > 0 ? (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/35 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-rose-200">
            Confirm permanent removal of <strong>{confirmDeleteIds.length}</strong> message(s) from the CRM inbox?
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => mutateEmails(confirmDeleteIds, "delete")}
              className="px-4 py-1.5 rounded-full bg-rose-500 text-white font-semibold text-xs cursor-pointer"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteIds(null)}
              className="px-4 py-1.5 rounded-full bg-white/10 text-xs text-neutral-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {/* Three-Section Responsive Email Interface */}
      <div className="grid grid-cols-1 xl:grid-cols-[225px_390px_1fr] gap-4 items-start">
        {/* SECTION 1: Sidebar Categories & Filters */}
        <aside className="liquid-glass rounded-3xl p-4 border border-white/10 space-y-5">
          <div className="space-y-1">
            <div className="px-2.5 pb-1 text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400">
              Mailbox Views
            </div>
            <div className="flex xl:flex-col gap-1 overflow-x-auto pb-1 xl:pb-0">
              {filterButtons.map((fb) => {
                const Icon = fb.icon;
                const active = filter === fb.id;
                return (
                  <button
                    key={fb.id}
                    type="button"
                    onClick={() => {
                      setFilter(fb.id);
                      setPage(1);
                      setSelectedIds(new Set());
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? "bg-[#89AACC]/20 text-white font-semibold border border-[#89AACC]/35"
                        : "text-neutral-300 hover:text-white hover:bg-white/5 border border-transparent"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 text-[#89AACC]" />
                      {fb.label}
                    </span>
                    <span className="font-mono-tech text-[11px] tabular-nums text-neutral-400">{fb.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-white/10">
            <div className="px-2.5 pb-1 text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Tag className="w-3 h-3 text-[#89AACC]" /> Smart Categories
            </div>
            <div className="flex xl:flex-col gap-1 overflow-x-auto pb-1 xl:pb-0">
              {["All", ...EMAIL_CATEGORIES].map((cat) => {
                const active = category === cat;
                const count =
                  cat === "All"
                    ? emailData.counts.all
                    : emailData.counts.byCategory[cat] ?? 0;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setPage(1);
                    }}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? "bg-white/15 text-white font-semibold"
                        : "text-neutral-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <span>{cat}</span>
                    <span className="font-mono-tech text-[11px] tabular-nums text-neutral-400">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* SECTION 2: Chronological Email List (hidden on small screens when reading detail) */}
        <section
          className={`liquid-glass rounded-3xl border border-white/10 overflow-hidden flex flex-col ${
            activeEmail ? "hidden xl:flex" : "flex"
          }`}
        >
          {/* Bulk Actions Header */}
          <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
              <input
                type="checkbox"
                checked={emailData.items.length > 0 && selectedIds.size === emailData.items.length}
                onChange={(e) => {
                  if (e.target.checked) setSelectedIds(new Set(emailData.items.map((m) => m.id)));
                  else setSelectedIds(new Set());
                }}
                className="rounded border-white/25"
              />
              <span>
                {selectedIds.size > 0 ? `${selectedIds.size} selected` : `${emailData.total} messages`}
              </span>
            </label>

            {selectedIds.size > 0 ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => mutateEmails(Array.from(selectedIds), "markRead")}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                  title="Mark selected as read"
                >
                  <CheckCheck className="w-3.5 h-3.5 inline mr-1" /> Read
                </button>
                <button
                  type="button"
                  onClick={() => mutateEmails(Array.from(selectedIds), filter === "archived" ? "unarchive" : "archive")}
                  className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5 inline mr-1" /> {filter === "archived" ? "Restore" : "Archive"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteIds(Array.from(selectedIds))}
                  className="px-2.5 py-1 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-xs text-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 inline" />
                </button>
              </div>
            ) : null}
          </div>

          {/* Email Cards */}
          <div className="max-h-[680px] overflow-y-auto divide-y divide-white/5">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="p-4 rounded-2xl bg-white/[0.03] animate-pulse space-y-2">
                    <div className="h-3.5 w-1/2 bg-white/10 rounded" />
                    <div className="h-3 w-3/4 bg-white/10 rounded" />
                    <div className="h-3 w-full bg-white/5 rounded" />
                  </div>
                ))}
              </div>
            ) : emailData.items.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <MailOpen className="w-8 h-8 text-neutral-600 mx-auto" />
                <div className="text-sm font-medium text-neutral-300">No emails in this view</div>
                <p className="text-xs text-neutral-500">
                  Try clearing search/date filters or click Sync Mailbox to fetch new messages.
                </p>
              </div>
            ) : (
              groupedEmails.map((grp) => (
                <div key={grp.label}>
                  <div className="sticky top-0 z-10 px-4 py-1.5 bg-[#0e1015]/95 backdrop-blur border-y border-white/5 text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC]">
                    {grp.label} ({grp.items.length})
                  </div>
                  {grp.items.map((item) => {
                    const isSelected = activeEmail?.id === item.id;
                    const isChecked = selectedIds.has(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                          isSelected
                            ? "bg-[#89AACC]/15 border-l-2 border-l-[#89AACC]"
                            : !item.isRead
                              ? "bg-white/[0.04] hover:bg-white/[0.06]"
                              : "hover:bg-white/[0.03]"
                        }`}
                        onClick={() => handleSelectEmail(item)}
                      >
                        <div className="pt-1 flex flex-col items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectId(item.id)}
                            aria-label={`Select email from ${item.senderName}`}
                            className="rounded border-white/25"
                          />
                          <button
                            type="button"
                            onClick={() => mutateEmails([item.id], item.isStarred ? "unstar" : "star", undefined, true)}
                            aria-label={item.isStarred ? "Unstar email" : "Star email"}
                            className="cursor-pointer text-neutral-500 hover:text-amber-300"
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${item.isStarred ? "fill-amber-400 text-amber-400" : ""}`}
                            />
                          </button>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {!item.isRead ? (
                                <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" title="Unread" />
                              ) : null}
                              <span
                                className={`text-sm truncate ${
                                  !item.isRead ? "font-semibold text-white" : "font-medium text-neutral-200"
                                }`}
                              >
                                {item.senderName}
                              </span>
                            </div>
                            <span className="text-[11px] font-mono-tech tabular-nums text-neutral-400 shrink-0">
                              {formatIstShort(item.receivedAt)}
                            </span>
                          </div>

                          <div className="text-xs font-mono-tech text-[#89AACC] truncate">
                            {item.senderEmail || "No sender address"}
                          </div>

                          <div
                            className={`text-sm truncate ${
                              !item.isRead ? "font-semibold text-neutral-100" : "font-normal text-neutral-300"
                            }`}
                          >
                            {item.subject}
                          </div>

                          <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">{item.preview}</p>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-300">
                              {formatSourceLabel(item.source)}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] ${getCategoryBadgeClass(item.category)}`}>
                              {item.category}
                            </span>
                            {(item.isImportant || item.priority !== "Normal") ? (
                              <span className={`px-2 py-0.5 rounded-full border text-[10px] ${getPriorityBadgeClass(item.priority)}`}>
                                {item.priority === "Normal" ? "Important" : item.priority}
                              </span>
                            ) : null}
                            {item.referenceCode ? (
                              <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 font-mono-tech text-[10px] text-neutral-300">
                                {item.referenceCode}
                              </span>
                            ) : null}
                            {item.hasAttachment ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-neutral-300" title={item.attachmentNames.join(", ")}>
                                <Paperclip className="w-3 h-3 text-[#89AACC]" />
                              </span>
                            ) : null}
                            {item.isDuplicate ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px]">
                                Repeat
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          {emailData.totalPages > 1 ? (
            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-neutral-300">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded-full bg-white/10 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <span className="font-mono-tech tabular-nums">
                Page {emailData.page} / {emailData.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= emailData.totalPages}
                onClick={() => setPage((p) => Math.min(emailData.totalPages, p + 1))}
                className="px-3 py-1 rounded-full bg-white/10 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          ) : null}
        </section>

        {/* SECTION 3: Full Email Reading Panel */}
        <section
          className={`liquid-glass rounded-3xl border border-white/10 p-5 sm:p-7 space-y-5 min-h-[540px] ${
            activeEmail ? "block" : "hidden xl:flex xl:items-center xl:justify-center"
          }`}
        >
          {!activeEmail ? (
            <div className="text-center max-w-sm space-y-3 py-16">
              <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-[#89AACC]">
                <MailOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">Select an Email to Read</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Click any message on the left to inspect the complete untruncated email, sender details, attachments, customer profile, and reply tools.
              </p>
            </div>
          ) : (
            <div className="space-y-5 w-full">
              {/* Mobile Back Button + Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="xl:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-xs text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Inbox
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => mutateEmails([activeEmail.id], activeEmail.isRead ? "markUnread" : "markRead")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-neutral-200 cursor-pointer"
                  >
                    {activeEmail.isRead ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                    {activeEmail.isRead ? "Mark Unread" : "Mark Read"}
                  </button>

                  <button
                    type="button"
                    onClick={() => mutateEmails([activeEmail.id], activeEmail.isStarred ? "unstar" : "star")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs cursor-pointer border ${
                      activeEmail.isStarred
                        ? "bg-amber-500/20 border-amber-500/35 text-amber-200"
                        : "bg-white/10 border-transparent text-neutral-200"
                    }`}
                  >
                    <Star className={`w-3.5 h-3.5 ${activeEmail.isStarred ? "fill-amber-400 text-amber-400" : ""}`} />
                    {activeEmail.isStarred ? "Starred" : "Star"}
                  </button>

                  <button
                    type="button"
                    onClick={() => mutateEmails([activeEmail.id], activeEmail.isImportant ? "unimportant" : "important")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs cursor-pointer border ${
                      activeEmail.isImportant
                        ? "bg-rose-500/20 border-rose-500/35 text-rose-200"
                        : "bg-white/10 border-transparent text-neutral-200"
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    {activeEmail.isImportant ? "Important" : "Mark Important"}
                  </button>

                  <button
                    type="button"
                    onClick={() => mutateEmails([activeEmail.id], activeEmail.isArchived ? "unarchive" : "archive")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-xs text-neutral-200 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    {activeEmail.isArchived ? "Restore" : "Archive"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteIds([activeEmail.id])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-xs text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>

              {/* Email Header & Metadata */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={activeEmail.category}
                      onChange={(e) =>
                        mutateEmails([activeEmail.id], "setCategory", e.target.value as EmailCategory)
                      }
                      aria-label="Email category"
                      className={`px-3 py-1 rounded-full border text-xs font-medium bg-[#121318] ${getCategoryBadgeClass(
                        activeEmail.category
                      )}`}
                    >
                      {EMAIL_CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#121318] text-white">
                          {c}
                        </option>
                      ))}
                    </select>
                    <span className={`px-2.5 py-1 rounded-full border text-xs ${getPriorityBadgeClass(activeEmail.priority)}`}>
                      Priority: {activeEmail.priority}
                    </span>
                    {activeEmail.referenceCode ? (
                      <span className="px-2.5 py-1 rounded-full bg-[#89AACC]/15 border border-[#89AACC]/30 text-xs font-mono-tech text-[#a8c6e5]">
                        {activeEmail.referenceCode}
                      </span>
                    ) : null}
                  </div>
                  <span className="text-xs font-mono-tech tabular-nums text-neutral-300">
                    Received: {formatIstDateTime(activeEmail.receivedAt)}
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-semibold text-white leading-snug">
                  {activeEmail.subject}
                </h2>

                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-white">{activeEmail.senderName}</span>
                      {activeEmail.senderEmail ? (
                        <a
                          href={`mailto:${activeEmail.replyToEmail || activeEmail.senderEmail}`}
                          className="text-sm font-mono-tech text-[#89AACC] hover:underline break-all"
                        >
                          &lt;{activeEmail.replyToEmail || activeEmail.senderEmail}&gt;
                        </a>
                      ) : null}
                      {activeEmail.senderEmail ? (
                        <button
                          type="button"
                          onClick={() => copyText(activeEmail.replyToEmail || activeEmail.senderEmail, "email")}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] text-neutral-200 cursor-pointer"
                        >
                          {copiedType === "email" ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                          {copiedType === "email" ? "Copied" : "Copy Email"}
                        </button>
                      ) : null}
                    </div>
                    <div className="text-xs text-neutral-400 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>To: <span className="text-neutral-200 font-mono-tech">{activeEmail.recipientEmail}</span></span>
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-neutral-200 font-medium">
                        {formatSourceLabel(activeEmail.source)}
                      </span>
                      <span className="font-mono-tech text-[11px] text-neutral-500 break-all">
                        ID: {activeEmail.messageId}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activeEmail.senderEmail ? (
                      <button
                        type="button"
                        onClick={() => onOpenCustomer360(activeEmail.customerId || activeEmail.senderEmail)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
                      >
                        <UserCheck className="w-3.5 h-3.5 text-[#89AACC]" /> Customer 360°
                      </button>
                    ) : null}
                    {!activeEmail.enquiryId && activeEmail.replyToEmail ? (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/admin/crm-mail/", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              action: "import",
                              emailId: activeEmail.id,
                              fromName: activeEmail.senderName,
                              fromEmail: activeEmail.replyToEmail,
                              subject: activeEmail.subject,
                              preview: activeEmail.bodyText,
                              date: activeEmail.receivedAt,
                            }),
                          });
                          const d = await res.json();
                          if (res.ok && d.ok) {
                            setFeedback(
                              d.data?.alreadyExists
                                ? `Already linked to ${d.data.referenceCode}.`
                                : `Imported into CRM Lead Pipeline as ${d.data?.referenceCode}!`
                            );
                            await fetchEmails(false);
                            onDataChanged();
                          }
                        }}
                        className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer"
                      >
                        + Import as Lead
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Attachments Bar */}
                {activeEmail.hasAttachment ? (
                  <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center gap-2 text-xs">
                    <Paperclip className="w-4 h-4 text-[#89AACC]" />
                    <span className="text-neutral-300 font-medium">Attachments:</span>
                    {(activeEmail.attachmentNames.length > 0 ? activeEmail.attachmentNames : ["Attachment"]).map((att) =>
                      activeEmail.attachmentId ? (
                        <a
                          key={att}
                          href={`/api/admin/uploads/?id=${encodeURIComponent(activeEmail.attachmentId)}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#89AACC]/15 border border-[#89AACC]/30 text-[#a8c6e5] hover:text-white"
                        >
                          <Download className="w-3 h-3" /> {att}
                        </a>
                      ) : (
                        <span key={att} className="px-3 py-1 rounded-full bg-white/10 text-neutral-200">
                          {att}
                        </span>
                      )
                    )}
                  </div>
                ) : null}
              </div>

              {/* Full Email Content (Untruncated, Long Understandable Format) */}
              {(() => {
                const parsed = splitStructuredBody(activeEmail.bodyText || "");
                return (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#0c0e13] border border-white/10 p-6 sm:p-7 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                        <span className="text-xs font-mono-tech uppercase tracking-wider text-[#89AACC]">
                          Client Message {loadingFullUid ? "· Fetching complete email body..." : ""}
                        </span>
                        <div className="flex items-center gap-2">
                          {activeEmail.bodyHtmlSafe ? (
                            <button
                              type="button"
                              onClick={() => setShowHtmlView((v) => !v)}
                              className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-neutral-200 cursor-pointer"
                            >
                              {showHtmlView ? "Readable Text View" : "Formatted HTML View"}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => copyText(activeEmail.bodyText, "body")}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-neutral-200 cursor-pointer"
                          >
                            {copiedType === "body" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            {copiedType === "body" ? "Copied Message" : "Copy Message"}
                          </button>
                        </div>
                      </div>

                      {showHtmlView && activeEmail.bodyHtmlSafe ? (
                        <div
                          className="prose prose-invert max-w-none text-[15px] leading-[1.78] text-neutral-100 break-words"
                          dangerouslySetInnerHTML={{ __html: activeEmail.bodyHtmlSafe }}
                        />
                      ) : (
                        <div className="text-[15px] leading-[1.8] text-neutral-100 whitespace-pre-wrap break-words font-body tracking-[0.005em] selection:bg-[#89AACC]/30">
                          {parsed.mainMessage || activeEmail.bodyText || "(No message text)"}
                        </div>
                      )}
                    </div>

                    {parsed.details.length > 0 ? (
                      <div className="rounded-2xl bg-white/[0.025] border border-white/10 p-5 sm:p-6 space-y-3">
                        <div className="text-xs font-mono-tech uppercase tracking-wider text-[#89AACC]">
                          Structured Client Submission Details
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {parsed.details.map((item) => (
                            <div
                              key={`${item.key}-${item.value}`}
                              className="p-3 rounded-xl bg-black/35 border border-white/5 space-y-1"
                            >
                              <div className="text-[11px] font-mono-tech uppercase tracking-wider text-neutral-400">
                                {item.key}
                              </div>
                              <div className="text-sm font-medium text-white break-words">{item.value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })()}

              {/* Reply Controls & Composer */}
              <div className="space-y-3">
                {!replyOpen ? (
                  <button
                    type="button"
                    onClick={() => setReplyOpen(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Reply to {activeEmail.senderName}
                  </button>
                ) : (
                  <div className="p-5 rounded-2xl bg-black/50 border border-[#89AACC]/35 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono-tech text-[#89AACC]">
                      <span>Reply To: {activeEmail.replyToEmail || activeEmail.senderEmail}</span>
                      <button
                        type="button"
                        onClick={() => setReplyOpen(false)}
                        className="text-neutral-400 hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                    <input
                      type="text"
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      placeholder="Email subject"
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white"
                    />
                    <textarea
                      rows={5}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder="Write your full response..."
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-sm text-white leading-relaxed"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={replySending || !replyBody.trim()}
                        onClick={handleSendReply}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {replySending ? "Sending..." : "Send HTML Reply"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Compose New Email Modal */}
      {composeOpen ? (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleComposeSubmit}
            className="liquid-glass-strong w-full max-w-xl rounded-3xl p-6 border border-white/20 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Compose Client Email</h3>
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="p-1.5 rounded-full bg-white/10 text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={composeForm.recipientName}
                onChange={(e) => setComposeForm({ ...composeForm, recipientName: e.target.value })}
                placeholder="Recipient Name"
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="email"
                required
                value={composeForm.toEmail}
                onChange={(e) => setComposeForm({ ...composeForm, toEmail: e.target.value })}
                placeholder="client@company.com"
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <input
              type="text"
              required
              value={composeForm.subject}
              onChange={(e) => setComposeForm({ ...composeForm, subject: e.target.value })}
              placeholder="Email Subject"
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={6}
              required
              value={composeForm.message}
              onChange={(e) => setComposeForm({ ...composeForm, message: e.target.value })}
              placeholder="Write your email message..."
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-3 text-sm text-white leading-relaxed"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposeOpen(false)}
                className="px-4 py-2 rounded-full bg-white/10 text-xs text-neutral-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={composeSending}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" /> {composeSending ? "Sending..." : "Send Email"}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
