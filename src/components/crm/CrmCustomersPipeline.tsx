"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Building2,
  Calendar,
  Clock,
  Copy,
  Check,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
  StickyNote,
  UserCheck,
  X,
} from "lucide-react";
import type { CrmActivityRecord, CrmCustomerRecord, CrmEmailRecord, EnquiryStatus } from "@/lib/types";
import {
  CRM_PIPELINE_STATUSES,
  formatIstDateTime,
  formatIstShort,
  getStatusBadgeClass,
} from "@/components/crm/crm-utils";

interface Customer360Data {
  customer: CrmCustomerRecord;
  enquiries: Array<Record<string, unknown>>;
  emails: CrmEmailRecord[];
  tickets: Array<Record<string, unknown>>;
  customerNotes: Array<Record<string, unknown>>;
  enquiryNotes: Array<Record<string, unknown>>;
  activities: CrmActivityRecord[];
}

export function CrmLeadPipeline({
  enquiries,
  onStatusChange,
  onOpenCustomer360,
}: {
  enquiries: Array<Record<string, unknown>>;
  onStatusChange: (id: string, status: EnquiryStatus) => Promise<void>;
  onOpenCustomer360: (emailOrId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const normalizeStage = (rawStatus: string): EnquiryStatus => {
    if (rawStatus === "Under Review") return "Contacted";
    if (rawStatus === "Discussion" || rawStatus === "Proposal Sent" || rawStatus === "Negotiation") return "In Discussion";
    if (rawStatus === "Approved" || rawStatus === "Completed") return "Converted";
    if (rawStatus === "Rejected") return "Not Interested";
    return (CRM_PIPELINE_STATUSES.includes(rawStatus as EnquiryStatus) ? rawStatus : "New") as EnquiryStatus;
  };

  const filtered = enquiries.filter((e) => {
    if (Number(e.is_archived || 0) === 1) return false;
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return `${e.reference_code} ${e.full_name} ${e.email} ${e.organization_name || ""} ${e.project_title} ${e.required_service}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="liquid-glass rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">Interactive Lead Pipeline</h3>
          <p className="text-xs text-neutral-400">
            Track prospects from New → Contacted → In Discussion → Qualified → Converted.
          </p>
        </div>
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter pipeline leads..."
            className="w-full bg-[#121318] border border-white/15 rounded-full pl-9 pr-4 py-2 text-xs text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {CRM_PIPELINE_STATUSES.map((stage) => {
          const cards = filtered.filter((e) => normalizeStage(String(e.status || "New")) === stage);
          return (
            <div key={stage} className="rounded-3xl p-4 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
                <span className={`px-2.5 py-0.5 rounded-full border text-xs font-medium ${getStatusBadgeClass(stage)}`}>
                  {stage}
                </span>
                <span className="font-tech font-semibold text-xs tabular-nums text-slate-300">{cards.length}</span>
              </div>

              {cards.length === 0 ? (
                <div className="py-6 text-center text-xs text-neutral-500">No leads in {stage}</div>
              ) : (
                <div className="space-y-3 max-h-[540px] overflow-y-auto pr-0.5">
                  {cards.map((enq) => {
                    const id = String(enq.id);
                    const email = String(enq.email || "");
                    return (
                      <motion.div
                        key={id}
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                        className="p-3.5 rounded-2xl bg-[#090e18]/95 border border-white/[0.09] hover:border-sky-400/45 transition-colors space-y-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tech text-[#89AACC]">
                          <span>{String(enq.reference_code)}</span>
                          <span className="text-neutral-400">{formatIstShort(String(enq.received_at || enq.created_at))}</span>
                        </div>

                        <div className="text-sm font-semibold text-white leading-snug">
                          {String(enq.project_title)}
                        </div>

                        <div className="text-xs text-neutral-300 space-y-0.5">
                          <div className="font-medium">{String(enq.full_name)}</div>
                          {enq.organization_name ? (
                            <div className="text-neutral-400">{String(enq.organization_name)}</div>
                          ) : null}
                          <div className="font-mono-tech text-[11px] text-[#89AACC] truncate">{email}</div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onOpenCustomer360(email)}
                            className="text-xs text-[#89AACC] hover:text-white underline cursor-pointer"
                          >
                            360° Profile
                          </button>
                          <select
                            disabled={updatingId === id}
                            value={String(enq.status)}
                            aria-label={`Change lead status for ${String(enq.full_name)}`}
                            onChange={async (e) => {
                              setUpdatingId(id);
                              try {
                                await onStatusChange(id, e.target.value as EnquiryStatus);
                              } finally {
                                setUpdatingId(null);
                              }
                            }}
                            className="bg-[#121318] border border-white/15 rounded-full px-2.5 py-1 text-[11px] text-white"
                          >
                            {CRM_PIPELINE_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CrmCustomersDirectory({
  onOpenCustomer360,
  refreshToken,
}: {
  onOpenCustomer360: (emailOrId: string) => void;
  refreshToken: number;
}) {
  const [customers, setCustomers] = useState<CrmCustomerRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ status: statusFilter });
      if (search.trim()) qs.set("q", search.trim());
      const res = await fetch(`/api/admin/customers/?${qs.toString()}`);
      if (res.ok) {
        const json = await res.json();
        setCustomers(json.data?.items || []);
        setTotal(json.data?.total || 0);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      loadCustomers();
    }, 200);
    return () => window.clearTimeout(t);
  }, [loadCustomers, refreshToken]);

  return (
    <div className="space-y-4">
      <div className="liquid-glass rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">Customer &amp; Lead Directory ({total})</h3>
          <p className="text-xs text-neutral-400">
            Auto-aggregated customer profiles from website forms and inbound client emails.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, company, phone..."
              className="bg-[#121318] border border-white/15 rounded-full pl-9 pr-4 py-2 text-xs text-white w-64"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter customers by status"
            className="bg-[#121318] border border-white/15 rounded-full px-3.5 py-2 text-xs text-white"
          >
            <option value="All">All Statuses</option>
            {CRM_PIPELINE_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="liquid-glass rounded-2xl p-5 border border-white/10 animate-pulse space-y-3">
              <div className="h-4 w-1/3 bg-white/10 rounded" />
              <div className="h-3 w-2/3 bg-white/10 rounded" />
              <div className="h-3 w-1/2 bg-white/5 rounded" />
            </div>
          ))}
        </div>
      ) : customers.length === 0 ? (
        <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-neutral-400">
          No customer records match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {customers.map((c) => (
            <div
              key={c.id}
              onClick={() => onOpenCustomer360(c.id)}
              className="kinetic-card rounded-3xl p-5 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/45 transition-all cursor-pointer space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h4 className="font-tech text-base font-semibold text-white truncate">{c.fullName}</h4>
                  <div className="text-xs font-mono-tech text-sky-300 truncate">{c.email}</div>
                  {c.companyName ? (
                    <div className="text-xs text-neutral-400 flex items-center gap-1 mt-1">
                      <Building2 className="w-3.5 h-3.5" /> {c.companyName}
                    </div>
                  ) : null}
                </div>
                <span className={`px-2.5 py-1 rounded-full border text-xs shrink-0 ${getStatusBadgeClass(c.status)}`}>
                  {c.status}
                </span>
              </div>

              {c.latestSubject ? (
                <div className="p-3 rounded-2xl bg-white/[0.025] border border-white/5 space-y-1">
                  <div className="text-xs font-medium text-neutral-200 truncate">{c.latestSubject}</div>
                  {c.latestDetails ? (
                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">{c.latestDetails}</p>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400 pt-1">
                <div className="flex flex-wrap items-center gap-3">
                  {c.phone ? (
                    <span className="inline-flex items-center gap-1 font-mono-tech text-neutral-300">
                      <Phone className="w-3 h-3 text-[#89AACC]" /> {c.phone}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <MessageSquare className="w-3 h-3 text-[#89AACC]" /> {c.totalMessages} {c.totalMessages === 1 ? "msg" : "msgs"}
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] tabular-nums">
                  Last: {formatIstShort(c.lastInteractionAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Customer360Drawer({
  customerKey,
  onClose,
  onDataChanged,
}: {
  customerKey: string | null;
  onClose: () => void;
  onDataChanged: () => void;
}) {
  const [data, setData] = useState<Customer360Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replySubj, setReplySubj] = useState("");
  const [replyOpen, setReplyOpen] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!customerKey) return;
    setLoading(true);
    try {
      const param = customerKey.includes("@")
        ? `email=${encodeURIComponent(customerKey)}`
        : `id=${encodeURIComponent(customerKey)}`;
      const res = await fetch(`/api/admin/customers/?${param}`);
      if (res.ok) {
        const json = await res.json();
        setData(json.data);
        if (json.data?.customer?.latestSubject) {
          setReplySubj(`Re: ${json.data.customer.latestSubject} — Karvion Technologies`);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [customerKey]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (!customerKey) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex justify-end">
      <motion.div
        initial={{ x: 48, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-3xl bg-[#090e18]/98 backdrop-blur-2xl border-l border-sky-300/[0.16] shadow-[-24px_0_80px_rgba(0,0,0,0.7)] h-full overflow-y-auto p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl accent-gradient flex items-center justify-center text-slate-950 shrink-0 shadow-[0_6px_22px_rgba(56,189,248,0.28)]">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10.5px] font-tech font-semibold uppercase tracking-[0.18em] text-sky-300">
                Customer 360° Profile
              </div>
              <h2 className="font-tech text-xl font-bold text-white">
                {data?.customer.fullName || customerKey}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white cursor-pointer"
            aria-label="Close Customer 360 profile"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading || !data ? (
          <div className="space-y-4">
            <div className="h-24 rounded-2xl bg-white/5 animate-pulse" />
            <div className="h-48 rounded-2xl bg-white/5 animate-pulse" />
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary & Status Card */}
            <div className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={`mailto:${data.customer.email}`} className="text-sm font-mono-tech text-[#89AACC] hover:underline">
                      {data.customer.email}
                    </a>
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(data.customer.email);
                        setCopiedEmail(true);
                        setTimeout(() => setCopiedEmail(false), 1500);
                      }}
                      className="px-2 py-0.5 rounded-full bg-white/10 text-[11px] text-neutral-200 cursor-pointer"
                    >
                      {copiedEmail ? <Check className="w-3 h-3 inline text-emerald-300" /> : <Copy className="w-3 h-3 inline" />}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-neutral-400">
                    {data.customer.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#89AACC]" /> {data.customer.phone}
                      </span>
                    ) : null}
                    {data.customer.companyName ? (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="w-3.5 h-3.5 text-[#89AACC]" /> {data.customer.companyName}
                      </span>
                    ) : null}
                    <span>{data.customer.clientType}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={data.customer.status}
                    disabled={saving}
                    aria-label="Customer lead status"
                    onChange={async (e) => {
                      setSaving(true);
                      try {
                        await fetch("/api/admin/customers/", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ customerId: data.customer.id, status: e.target.value }),
                        });
                        await loadProfile();
                        onDataChanged();
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className="bg-[#121318] border border-white/20 rounded-full px-3.5 py-1.5 text-xs text-white"
                  >
                    {CRM_PIPELINE_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setReplyOpen((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Email
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
                <div>
                  <div className="text-neutral-500">First Contact</div>
                  <div className="font-mono-tech text-neutral-200 mt-0.5">{formatIstShort(data.customer.firstContactAt)}</div>
                </div>
                <div>
                  <div className="text-neutral-500">Last Interaction</div>
                  <div className="font-mono-tech text-neutral-200 mt-0.5">{formatIstShort(data.customer.lastInteractionAt)}</div>
                </div>
                <div>
                  <div className="text-neutral-500">Total Messages</div>
                  <div className="font-mono-tech text-[#89AACC] font-semibold mt-0.5">{data.customer.totalMessages}</div>
                </div>
                <div>
                  <div className="text-neutral-500">Inquiries / Emails</div>
                  <div className="font-mono-tech text-neutral-200 mt-0.5">
                    {data.enquiries.length} / {data.emails.length}
                  </div>
                </div>
              </div>

              {replyOpen ? (
                <div className="pt-3 border-t border-white/10 space-y-2.5">
                  <input
                    type="text"
                    value={replySubj}
                    onChange={(e) => setReplySubj(e.target.value)}
                    placeholder="Email Subject"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                  />
                  <textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Write email to ${data.customer.email}...`}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white"
                  />
                  <button
                    type="button"
                    disabled={saving || !replyText.trim()}
                    onClick={async () => {
                      setSaving(true);
                      try {
                        await fetch("/api/admin/enquiries/reply/", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            enquiryId: data.enquiries[0]?.id ? String(data.enquiries[0].id) : undefined,
                            toEmail: data.customer.email,
                            recipientName: data.customer.fullName,
                            subject: replySubj || "Karvion Technologies — Follow Up",
                            message: replyText,
                          }),
                        });
                        setReplyText("");
                        setReplyOpen(false);
                        await loadProfile();
                        onDataChanged();
                      } finally {
                        setSaving(false);
                      }
                    }}
                    className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
                  >
                    Send HTML Email
                  </button>
                </div>
              ) : null}
            </div>

            {/* Internal Notes */}
            <div className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-[#89AACC]" /> Internal Notes
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add private CRM note about this customer..."
                  className="flex-1 bg-white/5 border border-white/15 rounded-full px-4 py-2 text-sm text-white"
                />
                <button
                  type="button"
                  disabled={saving || !noteInput.trim()}
                  onClick={async () => {
                    setSaving(true);
                    try {
                      await fetch("/api/admin/customers/", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ customerId: data.customer.id, noteText: noteInput.trim() }),
                      });
                      setNoteInput("");
                      await loadProfile();
                      onDataChanged();
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="px-4 py-2 rounded-full bg-white text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
                >
                  Save Note
                </button>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {data.customerNotes.length === 0 && data.enquiryNotes.length === 0 ? (
                  <p className="text-xs text-neutral-500">No internal notes recorded yet.</p>
                ) : (
                  <>
                    {data.customerNotes.map((n) => (
                      <div key={String(n.id)} className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-neutral-200">
                        <div className="flex justify-between text-[11px] font-mono-tech text-[#89AACC] mb-1">
                          <span>{String(n.author_email)}</span>
                          <span className="text-neutral-500">{formatIstShort(String(n.created_at))}</span>
                        </div>
                        <p className="leading-relaxed">{String(n.note_text)}</p>
                      </div>
                    ))}
                    {data.enquiryNotes.map((n) => (
                      <div key={String(n.id)} className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-neutral-200">
                        <div className="flex justify-between text-[11px] font-mono-tech text-[#89AACC] mb-1">
                          <span>{String(n.author_email)} ({String(n.reference_code)})</span>
                          <span className="text-neutral-500">{formatIstShort(String(n.created_at))}</span>
                        </div>
                        <p className="leading-relaxed">{String(n.note_text)}</p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Activity Timeline */}
            <div className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#89AACC]" /> Customer Activity Timeline ({data.activities.length})
              </h3>
              {data.activities.length === 0 ? (
                <p className="text-xs text-neutral-500">No timeline events recorded yet.</p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {data.activities.map((act) => (
                    <div key={act.id} className="relative pl-5 pb-3 border-l border-white/15 last:pb-0">
                      <span className="w-2 h-2 rounded-full bg-[#89AACC] absolute -left-[4.5px] top-1.5" />
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-white">{act.title}</span>
                        <span className="font-mono-tech text-[11px] text-neutral-400">
                          {formatIstDateTime(act.createdAt)}
                        </span>
                      </div>
                      {act.detail ? (
                        <p className="text-xs text-neutral-400 mt-1 leading-relaxed whitespace-pre-wrap">{act.detail}</p>
                      ) : null}
                      {act.actorEmail ? (
                        <div className="text-[11px] font-mono-tech text-neutral-500 mt-0.5">By: {act.actorEmail}</div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Previous Inquiries & Email Threads */}
            <div className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#89AACC]" /> Inquiry &amp; Email History
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {data.enquiries.map((e) => (
                  <div key={String(e.id)} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tech text-[#89AACC]">{String(e.reference_code)} · {String(e.required_service)}</span>
                      <span className={`px-2 py-0.5 rounded-full border ${getStatusBadgeClass(String(e.status))}`}>
                        {String(e.status)}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white">{String(e.project_title)}</div>
                    <p className="text-xs sm:text-sm text-neutral-300 whitespace-pre-wrap leading-relaxed">
                      {String(e.project_description)}
                    </p>
                    <div className="text-[11px] font-mono-tech text-neutral-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatIstDateTime(String(e.received_at || e.created_at))}
                    </div>
                  </div>
                ))}

                {data.emails.map((em) => (
                  <div key={em.id} className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-neutral-200 font-medium">
                        <Mail className="w-3.5 h-3.5 text-[#89AACC]" />
                        {em.source === "outbound_reply" ? "Outbound Reply" : em.senderName}
                      </span>
                      <span className="font-mono-tech text-[11px] text-neutral-400">
                        {formatIstDateTime(em.receivedAt)}
                      </span>
                    </div>
                    <div className="text-sm font-medium text-white">{em.subject}</div>
                    <p className="text-xs text-neutral-300 whitespace-pre-wrap leading-relaxed">{em.bodyText}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
