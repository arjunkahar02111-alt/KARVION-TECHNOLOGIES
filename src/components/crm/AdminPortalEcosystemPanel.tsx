"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  Paperclip,
  Plus,
  Receipt,
  RefreshCw,
  Send,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { formatIstDateTime } from "@/components/crm/crm-utils";
import type {
  ClientEngagementItem,
  ClientInvoiceItem,
  ClientInvoiceStatus,
  ClientServiceItem,
  ClientServiceStatus,
  PortalNotificationCategory,
  PortalNotificationItem,
  ProjectMessageItem,
} from "@/lib/types";

interface PortalClientAccount {
  id: string;
  email: string;
  full_name: string;
  company_name: string | null;
  phone: string | null;
  is_active: number;
  email_verified: number;
  last_login_at: string | null;
  created_at: string;
}

interface AdminEngagement extends ClientEngagementItem {
  messages: ProjectMessageItem[];
}

const PROJECT_STATUSES = [
  "Inquiry Received",
  "Under Review",
  "Planning",
  "In Development",
  "Testing",
  "Completed",
  "On Hold",
];

const SERVICE_STATUSES: ClientServiceStatus[] = [
  "Active",
  "Expiring Soon",
  "Pending Renewal",
  "Paused",
  "Expired",
];

const INVOICE_STATUSES: ClientInvoiceStatus[] = [
  "Unpaid",
  "Paid",
  "Partially Paid",
  "Overdue",
  "Void",
];

export function AdminPortalEcosystemPanel({
  onNotify,
  prefillInvite,
}: {
  onNotify: (msg: string) => void;
  prefillInvite?: { email: string; fullName: string; companyName?: string } | null;
}) {
  const [subTab, setSubTab] = useState<"clients" | "projects" | "services" | "invoices" | "notifications">("clients");
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<PortalClientAccount[]>([]);
  const [engagements, setEngagements] = useState<AdminEngagement[]>([]);
  const [services, setServices] = useState<ClientServiceItem[]>([]);
  const [invoices, setInvoices] = useState<ClientInvoiceItem[]>([]);
  const [notifications, setNotifications] = useState<PortalNotificationItem[]>([]);

  const [inviteForm, setInviteForm] = useState({
    fullName: "",
    email: "",
    companyName: "",
    phone: "",
  });
  const [lastInviteUrl, setLastInviteUrl] = useState("");

  const [projForm, setProjForm] = useState({
    id: "",
    clientEmail: "",
    projectCode: "",
    title: "",
    division: "Custom Software & SaaS",
    status: "Planning",
    progressPct: 15,
    deadlineAt: "",
    milestoneTitle: "Architecture & Specification",
    milestoneState: "In Progress",
    milestoneDate: "",
    deliverableName: "",
    deliverableFileId: "",
  });
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});

  const [svcForm, setSvcForm] = useState({
    id: "",
    clientEmail: "",
    serviceName: "",
    planTier: "Standard",
    billingCycle: "Quarterly",
    status: "Active" as ClientServiceStatus,
    expiresAt: "",
    notes: "",
  });

  const [invForm, setInvForm] = useState({
    id: "",
    clientEmail: "",
    projectCode: "",
    invoiceNumber: "",
    title: "",
    description: "",
    amountDisplay: "",
    currency: "USD",
    status: "Unpaid" as ClientInvoiceStatus,
    dueDate: "",
    receiptRef: "",
    documentId: "",
  });

  const [notifForm, setNotifForm] = useState({
    clientEmail: "",
    category: "project_update" as PortalNotificationCategory,
    title: "",
    message: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/portal/", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const d = json.data || {};
        setClients(d.clients || []);
        setEngagements(d.engagements || []);
        setServices(d.services || []);
        setInvoices(d.invoices || []);
        setNotifications(d.notifications || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (prefillInvite?.email) {
      setInviteForm({
        fullName: prefillInvite.fullName || "",
        email: prefillInvite.email,
        companyName: prefillInvite.companyName || "",
        phone: "",
      });
      setSubTab("clients");
    }
  }, [prefillInvite]);

  const handleUploadDoc = async (file: File, target: "deliverable" | "invoice") => {
    setUploadingDoc(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/portal/upload/", { method: "POST", body: fd });
      const d = await res.json();
      if (res.ok && d.ok) {
        if (target === "deliverable") {
          setProjForm((p) => ({
            ...p,
            deliverableFileId: d.data.id,
            deliverableName: p.deliverableName || d.data.originalName,
          }));
        } else {
          setInvForm((i) => ({ ...i, documentId: d.data.id }));
        }
        onNotify(`Document uploaded: ${d.data.originalName}`);
      } else {
        onNotify(d.error?.message || "Upload failed");
      }
    } finally {
      setUploadingDoc(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3.5 text-xs text-amber-200">
        Note: Public <code className="font-mono-tech">/portal/</code> client login is currently disabled in{" "}
        <code className="font-mono-tech">middleware.ts</code>. Invite links generated below will return HTTP 404 until public portal access is re-enabled, while project, service, and invoice records remain tracked internally here.
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-[#090e18]/90 border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
          {[
            { id: "clients" as const, label: `Portal Clients (${clients.length})`, icon: Users },
            { id: "projects" as const, label: `Projects (${engagements.length})`, icon: FolderKanban },
            { id: "services" as const, label: `Services (${services.length})`, icon: Briefcase },
            { id: "invoices" as const, label: `Invoices (${invoices.length})`, icon: Receipt },
            { id: "notifications" as const, label: `Notifications (${notifications.length})`, icon: Bell },
          ].map((t) => {
            const Icon = t.icon;
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                  active ? "text-white font-semibold" : "text-slate-400 hover:text-slate-100"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="portal-subtab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-sky-400/[0.16] border border-sky-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  />
                ) : null}
                <Icon className={`relative w-3.5 h-3.5 ${active ? "text-sky-300" : "text-slate-400"}`} />
                <span className="relative">{t.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="interactive-press inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0b101b]/90 border border-white/[0.12] hover:border-sky-400/45 text-xs text-slate-200 hover:text-white cursor-pointer transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-sky-300 ${loading ? "animate-spin" : ""}`} /> Sync
        </button>
      </div>

      {/* 1. CLIENT ACCOUNTS & INVITATIONS */}
      {subTab === "clients" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setLastInviteUrl("");
              const res = await fetch("/api/admin/portal/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "inviteClient", ...inviteForm }),
              });
              const d = await res.json().catch(() => null);
              if (!res.ok || !d?.ok) {
                onNotify(d?.error?.message || "Failed to invite client");
                return;
              }
              setLastInviteUrl(d.data?.inviteUrl || "");
              setInviteForm({ fullName: "", email: "", companyName: "", phone: "" });
              onNotify(d.data?.emailSent ? "Portal invitation emailed to client" : "Client account provisioned");
              void loadData();
            }}
            className="rounded-3xl p-6 bg-[#0b101b]/90 border border-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-4"
          >
            <h2 className="font-tech text-lg font-semibold text-white flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-sky-300" /> Provision &amp; Invite Client Portal Account
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                value={inviteForm.fullName}
                onChange={(e) => setInviteForm({ ...inviteForm, fullName: e.target.value })}
                placeholder="Client Full Name *"
                className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
              />
              <input
                type="email"
                required
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                placeholder="Client Email *"
                className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
              />
              <input
                type="text"
                value={inviteForm.companyName}
                onChange={(e) => setInviteForm({ ...inviteForm, companyName: e.target.value })}
                placeholder="Company (optional)"
                className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
              />
              <input
                type="tel"
                value={inviteForm.phone}
                onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
                placeholder="Phone (optional)"
                className="input-surface rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-400/55"
              />
            </div>
            <button type="submit" className="interactive-press px-5 py-2.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs cursor-pointer shadow-[0_6px_22px_rgba(56,189,248,0.25)]">
              Create &amp; Send Portal Invitation
            </button>
            {lastInviteUrl ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 break-all">
                Activation Link: <span className="font-mono-tech">{lastInviteUrl}</span>
              </div>
            ) : null}
          </form>

          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
            <h3 className="text-base font-semibold text-white">Client Accounts ({clients.length})</h3>
            {clients.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-white">
                    {c.full_name} <span className="font-mono-tech text-[#89AACC]">({c.email})</span>
                  </div>
                  <div className="text-neutral-400 mt-0.5">
                    {c.company_name || "Individual"} · {c.email_verified ? "Verified" : "Unverified"} · Last login:{" "}
                    {c.last_login_at ? formatIstDateTime(c.last_login_at) : "Never"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setProjForm((p) => ({ ...p, clientEmail: c.email }));
                      setSubTab("projects");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-neutral-200 cursor-pointer"
                  >
                    + Assign Project
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/portal/", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "toggleClientActive", userId: c.id, isActive: c.is_active !== 1 }),
                      });
                      void loadData();
                    }}
                    className={`px-3 py-1.5 rounded-xl border cursor-pointer ${
                      c.is_active === 1
                        ? "border-emerald-500/35 text-emerald-300 bg-emerald-500/10"
                        : "border-rose-500/35 text-rose-300 bg-rose-500/10"
                    }`}
                  >
                    {c.is_active === 1 ? "Active" : "Suspended"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. PROJECT MANAGEMENT */}
      {subTab === "projects" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const existing = engagements.find((x) => x.id === projForm.id);
              const milestones = existing ? [...existing.details.milestones] : [];
              if (projForm.milestoneTitle.trim()) {
                const idx = milestones.findIndex((m) => m.title === projForm.milestoneTitle.trim());
                const mObj = {
                  title: projForm.milestoneTitle.trim(),
                  state: projForm.milestoneState,
                  targetDate: projForm.milestoneDate || new Date().toISOString().slice(0, 10),
                };
                if (idx >= 0) milestones[idx] = mObj;
                else milestones.push(mObj);
              }
              const deliverables = existing ? [...existing.details.deliverables] : [];
              if (projForm.deliverableName.trim()) {
                deliverables.push({
                  name: projForm.deliverableName.trim(),
                  type: projForm.deliverableFileId ? "Private Portal Document" : "Deliverable",
                  status: "Delivered",
                  ...(projForm.deliverableFileId ? { fileId: projForm.deliverableFileId } : {}),
                });
              }

              const res = await fetch("/api/admin/portal/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "saveEngagement",
                  payload: {
                    ...(projForm.id ? { id: projForm.id } : {}),
                    clientEmail: projForm.clientEmail,
                    projectCode: projForm.projectCode,
                    title: projForm.title,
                    division: projForm.division,
                    status: projForm.status,
                    progressPct: projForm.progressPct,
                    deadlineAt: projForm.deadlineAt || null,
                    details: {
                      milestones,
                      deliverables,
                      invoices: existing?.details.invoices || [],
                    },
                  },
                }),
              });
              const d = await res.json();
              if (!res.ok || !d.ok) {
                onNotify(d.error?.message || "Failed to save project");
                return;
              }
              onNotify("Project saved & customer notified");
              setProjForm({
                id: "",
                clientEmail: "",
                projectCode: "",
                title: "",
                division: "Custom Software & SaaS",
                status: "Planning",
                progressPct: 15,
                deadlineAt: "",
                milestoneTitle: "",
                milestoneState: "In Progress",
                milestoneDate: "",
                deliverableName: "",
                deliverableFileId: "",
              });
              void loadData();
            }}
            className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4"
          >
            <h2 className="text-lg font-semibold text-white">
              {projForm.id ? "Update Client Project" : "Create Client Project"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="email"
                required
                value={projForm.clientEmail}
                onChange={(e) => setProjForm({ ...projForm, clientEmail: e.target.value })}
                placeholder="Client Email *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={projForm.title}
                onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                placeholder="Project Title *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={projForm.division}
                onChange={(e) => setProjForm({ ...projForm, division: e.target.value })}
                placeholder="Service Division"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={projForm.status}
                onChange={(e) => setProjForm({ ...projForm, status: e.target.value })}
                className="bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                {PROJECT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-mono-tech text-neutral-400 mb-1">
                  Progress: {projForm.progressPct}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={projForm.progressPct}
                  onChange={(e) => setProjForm({ ...projForm, progressPct: Number(e.target.value) })}
                  className="w-full accent-[#89AACC]"
                />
              </div>
              <input
                type="date"
                value={projForm.deadlineAt}
                onChange={(e) => setProjForm({ ...projForm, deadlineAt: e.target.value })}
                aria-label="Target Deadline"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={projForm.projectCode}
                onChange={(e) => setProjForm({ ...projForm, projectCode: e.target.value })}
                placeholder="Project Code (auto if blank)"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={projForm.milestoneTitle}
                onChange={(e) => setProjForm({ ...projForm, milestoneTitle: e.target.value })}
                placeholder="Add/Update Milestone Title"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={projForm.milestoneState}
                onChange={(e) => setProjForm({ ...projForm, milestoneState: e.target.value })}
                className="bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <input
                type="date"
                value={projForm.milestoneDate}
                onChange={(e) => setProjForm({ ...projForm, milestoneDate: e.target.value })}
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={projForm.deliverableName}
                onChange={(e) => setProjForm({ ...projForm, deliverableName: e.target.value })}
                placeholder="Attach Deliverable Name (optional)"
                className="flex-1 min-w-[200px] bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-dashed border-white/20 text-xs text-neutral-300 cursor-pointer">
                <Paperclip className="w-3.5 h-3.5 text-[#89AACC]" />
                <span>{uploadingDoc ? "Uploading..." : projForm.deliverableFileId ? "File Attached ✓" : "Upload Document"}</span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadDoc(f, "deliverable");
                  }}
                />
              </label>
              <button type="submit" className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                <Plus className="w-3.5 h-3.5 inline mr-1" />
                {projForm.id ? "Update Project" : "Save Project"}
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {engagements.map((eng) => (
              <div key={eng.id} className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono-tech text-[#89AACC]">
                      {eng.projectCode} · {eng.clientEmail} · {eng.division}
                    </div>
                    <div className="text-base font-semibold text-white">{eng.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-mono-tech text-white">
                      {eng.status} ({eng.progressPct}%)
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setProjForm({
                          id: eng.id,
                          clientEmail: eng.clientEmail,
                          projectCode: eng.projectCode,
                          title: eng.title,
                          division: eng.division,
                          status: eng.status,
                          progressPct: eng.progressPct,
                          deadlineAt: eng.deadlineAt || "",
                          milestoneTitle: "",
                          milestoneState: "In Progress",
                          milestoneDate: "",
                          deliverableName: "",
                          deliverableFileId: "",
                        })
                      }
                      className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-xs text-white cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/portal/?type=engagement&id=${encodeURIComponent(eng.id)}`, { method: "DELETE" });
                        void loadData();
                      }}
                      className="p-2 rounded-xl bg-red-500/10 text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Project Reply Input */}
                <div className="flex gap-2 pt-2 border-t border-white/10">
                  <input
                    type="text"
                    value={replyTextMap[eng.id] || ""}
                    onChange={(e) => setReplyTextMap((p) => ({ ...p, [eng.id]: e.target.value }))}
                    placeholder={`Reply to ${eng.clientEmail} on ${eng.projectCode} (${eng.messages?.length || 0} msgs)...`}
                    className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const txt = (replyTextMap[eng.id] || "").trim();
                      if (!txt) return;
                      await fetch("/api/admin/portal/", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "replyProjectMessage", engagementId: eng.id, messageText: txt }),
                      });
                      setReplyTextMap((p) => ({ ...p, [eng.id]: "" }));
                      onNotify("Project message sent to client");
                      void loadData();
                    }}
                    className="px-4 py-1.5 rounded-xl bg-[#89AACC]/20 border border-[#89AACC]/40 text-xs text-white cursor-pointer"
                  >
                    <Send className="w-3 h-3 inline mr-1" /> Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. SERVICES & RENEWALS */}
      {subTab === "services" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/portal/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "saveService",
                  payload: { ...svcForm, expiresAt: svcForm.expiresAt || null },
                }),
              });
              if (res.ok) {
                onNotify("Client service saved");
                setSvcForm({
                  id: "",
                  clientEmail: "",
                  serviceName: "",
                  planTier: "Standard",
                  billingCycle: "Quarterly",
                  status: "Active",
                  expiresAt: "",
                  notes: "",
                });
                void loadData();
              }
            }}
            className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3"
          >
            <h2 className="text-lg font-semibold text-white">Provision / Manage Client Service</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="email"
                required
                value={svcForm.clientEmail}
                onChange={(e) => setSvcForm({ ...svcForm, clientEmail: e.target.value })}
                placeholder="Client Email *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={svcForm.serviceName}
                onChange={(e) => setSvcForm({ ...svcForm, serviceName: e.target.value })}
                placeholder="Service Name *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={svcForm.planTier}
                onChange={(e) => setSvcForm({ ...svcForm, planTier: e.target.value })}
                placeholder="Plan Tier"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={svcForm.status}
                onChange={(e) => setSvcForm({ ...svcForm, status: e.target.value as ClientServiceStatus })}
                className="bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                {SERVICE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={svcForm.expiresAt}
                onChange={(e) => setSvcForm({ ...svcForm, expiresAt: e.target.value })}
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <button type="submit" className="px-5 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Save Service Record
            </button>
          </form>

          <div className="space-y-3">
            {services.map((s) => (
              <div key={s.id} className="liquid-glass rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-white">
                    {s.serviceName} <span className="text-[#89AACC]">({s.clientEmail})</span>
                  </div>
                  <div className="text-neutral-400">
                    {s.planTier} · {s.status} {s.renewalRequested ? `· RENEWAL REQUESTED: ${s.renewalNote}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {s.renewalRequested ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/portal/", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "saveService",
                            payload: {
                              ...s,
                              status: "Active",
                              renewalRequested: false,
                              expiresAt: new Date(Date.now() + 90 * 86400_000).toISOString(),
                            },
                          }),
                        });
                        onNotify("Renewal approved (+90 days)");
                        void loadData();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-200 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" /> Approve Renewal
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/portal/?type=service&id=${encodeURIComponent(s.id)}`, { method: "DELETE" });
                      void loadData();
                    }}
                    className="p-2 rounded-xl bg-red-500/10 text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. INVOICE MANAGEMENT */}
      {subTab === "invoices" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/portal/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  action: "saveInvoice",
                  payload: {
                    ...invForm,
                    dueDate: invForm.dueDate || null,
                    documentId: invForm.documentId || null,
                  },
                }),
              });
              if (res.ok) {
                onNotify("Invoice saved & client notified");
                setInvForm({
                  id: "",
                  clientEmail: "",
                  projectCode: "",
                  invoiceNumber: "",
                  title: "",
                  description: "",
                  amountDisplay: "",
                  currency: "USD",
                  status: "Unpaid",
                  dueDate: "",
                  receiptRef: "",
                  documentId: "",
                });
                void loadData();
              }
            }}
            className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3"
          >
            <h2 className="text-lg font-semibold text-white">Issue / Update Client Invoice</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="email"
                required
                value={invForm.clientEmail}
                onChange={(e) => setInvForm({ ...invForm, clientEmail: e.target.value })}
                placeholder="Client Email *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={invForm.title}
                onChange={(e) => setInvForm({ ...invForm, title: e.target.value })}
                placeholder="Invoice Title / Milestone *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                required
                value={invForm.amountDisplay}
                onChange={(e) => setInvForm({ ...invForm, amountDisplay: e.target.value })}
                placeholder="Amount (e.g. USD 2,500) *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={invForm.status}
                onChange={(e) => setInvForm({ ...invForm, status: e.target.value as ClientInvoiceStatus })}
                className="bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                {INVOICE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                value={invForm.projectCode}
                onChange={(e) => setInvForm({ ...invForm, projectCode: e.target.value })}
                placeholder="Project Code (optional)"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                type="date"
                value={invForm.dueDate}
                onChange={(e) => setInvForm({ ...invForm, dueDate: e.target.value })}
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 border border-dashed border-white/20 text-xs text-neutral-300 cursor-pointer">
                <Paperclip className="w-3.5 h-3.5 text-[#89AACC]" />
                <span>{invForm.documentId ? "Invoice PDF Attached ✓" : "Attach PDF"}</span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadDoc(f, "invoice");
                  }}
                />
              </label>
              <button type="submit" className="px-5 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                Save Invoice
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {invoices.map((inv) => (
              <div key={inv.id} className="liquid-glass rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-semibold text-white">
                    {inv.invoiceNumber} — {inv.title} ({inv.amountDisplay})
                  </div>
                  <div className="text-neutral-400">
                    {inv.clientEmail} · {inv.status} {inv.receiptRef ? `· Receipt ${inv.receiptRef}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {inv.status !== "Paid" ? (
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/portal/", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "saveInvoice",
                            payload: { ...inv, status: "Paid" },
                          }),
                        });
                        onNotify(`Invoice ${inv.invoiceNumber} marked Paid`);
                        void loadData();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-200 cursor-pointer"
                    >
                      Mark Paid
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/portal/?type=invoice&id=${encodeURIComponent(inv.id)}`, { method: "DELETE" });
                      void loadData();
                    }}
                    className="p-2 rounded-xl bg-red-500/10 text-red-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. NOTIFICATION DISPATCHER */}
      {subTab === "notifications" && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await fetch("/api/admin/portal/", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "sendNotification", payload: notifForm }),
              });
              if (res.ok) {
                onNotify("Notification sent to client portal");
                setNotifForm({ clientEmail: "", category: "project_update", title: "", message: "" });
                void loadData();
              }
            }}
            className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3"
          >
            <h2 className="text-lg font-semibold text-white">Send Portal Notification</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="email"
                required
                value={notifForm.clientEmail}
                onChange={(e) => setNotifForm({ ...notifForm, clientEmail: e.target.value })}
                placeholder="Client Email *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <select
                value={notifForm.category}
                onChange={(e) => setNotifForm({ ...notifForm, category: e.target.value as PortalNotificationCategory })}
                className="bg-[#11161f] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="project_update">Project Update</option>
                <option value="milestone">Milestone</option>
                <option value="invoice">Invoice Update</option>
                <option value="service_expiry">Service Expiry</option>
                <option value="announcement">Announcement</option>
                <option value="account">Account Notice</option>
              </select>
              <input
                type="text"
                required
                value={notifForm.title}
                onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                placeholder="Notification Title *"
                className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <textarea
              rows={2}
              required
              value={notifForm.message}
              onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
              placeholder="Notification message..."
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button type="submit" className="px-5 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Dispatch Notification
            </button>
          </form>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {notifications.map((n) => (
              <div key={n.id} className="p-3.5 rounded-2xl bg-white/[0.025] border border-white/10 text-xs flex justify-between gap-3">
                <div>
                  <span className="font-mono-tech text-[#89AACC]">{n.clientEmail}</span> · <strong className="text-white">{n.title}</strong>
                  <p className="text-neutral-400 mt-0.5">{n.message}</p>
                </div>
                <span className="text-[11px] font-mono-tech text-neutral-500 shrink-0">
                  {n.isRead ? "Read" : "Unread"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
