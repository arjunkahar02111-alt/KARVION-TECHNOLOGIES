"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Bell,
  Briefcase,
  CheckCheck,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  Inbox,
  KeyRound,
  Layers,
  LifeBuoy,
  Lock,
  LogOut,
  MessageSquare,
  Receipt,
  RefreshCw,
  Send,
  Shield,
  User,
} from "lucide-react";
import type {
  AnnouncementItem,
  ClientEngagementItem,
  ClientInvoiceItem,
  ClientServiceItem,
  PortalNotificationItem,
  ProjectMessageItem,
} from "@/lib/types";

interface PortalEngagement extends ClientEngagementItem {
  messages: ProjectMessageItem[];
}

interface PortalEnquiry {
  id: string;
  referenceCode: string;
  kind: string;
  requiredService: string;
  projectTitle: string;
  estimatedBudget: string;
  expectedTimeline: string;
  status: string;
  createdAt: string;
}

interface PortalAccount {
  id: string;
  email: string;
  fullName: string;
  role: string;
  companyName: string;
  phone: string;
  emailVerified: boolean;
  lastLoginAt: string | null;
}

type AuthMode = "login" | "register" | "forgot" | "reset";
type PortalTab =
  | "overview"
  | "projects"
  | "services"
  | "invoices"
  | "inquiries"
  | "notifications"
  | "account";

function formatShortDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function statusPillClass(status: string): string {
  if (
    status === "Completed" ||
    status === "Paid" ||
    status === "Active" ||
    status === "Approved" ||
    status === "Converted"
  ) {
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
  }
  if (
    status === "In Development" ||
    status === "Testing" ||
    status === "Planning" ||
    status === "Qualified"
  ) {
    return "bg-[#89AACC]/20 text-[#a8c6e5] border-[#89AACC]/40";
  }
  if (
    status === "Expiring Soon" ||
    status === "Pending Renewal" ||
    status === "On Hold" ||
    status === "Unpaid" ||
    status === "Under Review"
  ) {
    return "bg-amber-500/15 text-amber-300 border-amber-500/35";
  }
  if (status === "Overdue" || status === "Expired" || status === "Rejected") {
    return "bg-rose-500/15 text-rose-300 border-rose-500/35";
  }
  return "bg-white/10 text-neutral-300 border-white/15";
}

export function ClientPortalClient() {
  const [user, setUser] = useState<{ email: string; fullName: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("client@karviontechnologies.in");
  const [password, setPassword] = useState("");
  const [regForm, setRegForm] = useState({
    fullName: "",
    email: "",
    password: "",
    companyName: "",
    phone: "",
  });
  const [resetToken, setResetToken] = useState("");
  const [newResetPassword, setNewResetPassword] = useState("");
  const [err, setErr] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const [tab, setTab] = useState<PortalTab>("overview");
  const [account, setAccount] = useState<PortalAccount | null>(null);
  const [engagements, setEngagements] = useState<PortalEngagement[]>([]);
  const [services, setServices] = useState<ClientServiceItem[]>([]);
  const [invoices, setInvoices] = useState<ClientInvoiceItem[]>([]);
  const [inquiries, setInquiries] = useState<PortalEnquiry[]>([]);
  const [tickets, setTickets] = useState<Array<Record<string, string>>>([]);
  const [notifications, setNotifications] = useState<PortalNotificationItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);

  const [projectMsgInputs, setProjectMsgInputs] = useState<Record<string, string>>({});
  const [renewalNoteInputs, setRenewalNoteInputs] = useState<Record<string, string>>({});
  const [profileForm, setProfileForm] = useState({ fullName: "", companyName: "", phone: "" });
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "" });
  const [actionMsg, setActionMsg] = useState("");

  const showToast = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(""), 3500);
  };

  const loadWorkspace = useCallback(async () => {
    const res = await fetch("/api/portal/overview/", { cache: "no-store" });
    if (res.ok) {
      const d = await res.json();
      const data = d.data || {};
      setAccount(data.account || null);
      if (data.account) {
        setProfileForm({
          fullName: data.account.fullName || "",
          companyName: data.account.companyName || "",
          phone: data.account.phone || "",
        });
      }
      setEngagements(data.engagements || []);
      setServices(data.services || []);
      setInvoices(data.invoices || []);
      setInquiries(data.inquiries || []);
      setTickets(data.tickets || []);
      setNotifications(data.notifications || []);
      setAnnouncements(data.announcements || []);
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get("verified") === "1") {
        setInfoMsg("Email verified! You can now sign in to your Karvion Client Portal.");
      } else if (sp.get("verify_error")) {
        setErr(sp.get("verify_error") || "Verification failed.");
      }
      const mode = sp.get("mode");
      const token = sp.get("token");
      if ((mode === "reset" || mode === "invite") && token) {
        setAuthMode("reset");
        setResetToken(token);
        if (mode === "invite") {
          setInfoMsg("Activate your invited Client Portal account by setting a secure password below.");
        }
      }
    }

    fetch("/api/portal/auth/me/")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok && d?.data?.user) {
          setUser(d.data.user);
          void loadWorkspace();
        }
      })
      .finally(() => setChecking(false));
  }, [loadWorkspace]);

  // Real-time workspace refresh every 15s when visible
  useEffect(() => {
    if (!user) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadWorkspace();
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [user, loadWorkspace]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setInfoMsg("");
    const res = await fetch("/api/portal/auth/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const d = await res.json();
    if (!res.ok || !d.ok) {
      setErr(d.error?.message || "Portal sign-in failed.");
      return;
    }
    setUser(d.data.user);
    setPassword("");
    void loadWorkspace();
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setInfoMsg("");
    const res = await fetch("/api/portal/auth/register/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(regForm),
    });
    const d = await res.json();
    if (!res.ok || !d.ok) {
      setErr(d.error?.message || "Registration failed.");
      return;
    }
    setInfoMsg(d.data?.message || "Account registered. Check your email to verify.");
    setEmail(regForm.email);
    setRegForm({ fullName: "", email: "", password: "", companyName: "", phone: "" });
    setAuthMode("login");
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setInfoMsg("");
    const res = await fetch("/api/portal/auth/forgot-password/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const d = await res.json();
    if (!res.ok || !d.ok) {
      setErr(d.error?.message || "Unable to process password reset.");
      return;
    }
    setInfoMsg(d.data?.message || "Reset instructions sent if account exists.");
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setInfoMsg("");
    const res = await fetch("/api/portal/auth/reset-password/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: resetToken, newPassword: newResetPassword }),
    });
    const d = await res.json();
    if (!res.ok || !d.ok) {
      setErr(d.error?.message || "Password reset failed.");
      return;
    }
    setInfoMsg(d.data?.message || "Password updated. You may now sign in.");
    setNewResetPassword("");
    setAuthMode("login");
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-neutral-400 flex items-center justify-center text-xs font-mono-tech">
        Verifying client portal session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-6 py-12">
        <div className="liquid-glass-strong w-full max-w-md rounded-3xl p-8 border border-white/15 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl accent-gradient flex items-center justify-center text-black shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-display italic text-white">Karvion Client Portal</h1>
              <p className="text-[11px] font-mono-tech text-neutral-400">
                Projects, Milestones, Services &amp; Invoices
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-white/[0.03] p-1 rounded-full border border-white/10 text-[11px] font-mono-tech">
            {[
              { id: "login" as const, label: "Sign In" },
              { id: "register" as const, label: "Register" },
              { id: "forgot" as const, label: "Reset" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setErr("");
                  setInfoMsg("");
                  setAuthMode(m.id);
                }}
                className={`flex-1 py-1.5 rounded-full cursor-pointer transition-colors ${
                  authMode === m.id ? "bg-white text-black font-semibold" : "text-neutral-400 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {err ? (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300">
              {err}
            </div>
          ) : null}
          {infoMsg ? (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-300">
              {infoMsg}
            </div>
          ) : null}

          {authMode === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="portal-email" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">
                  Client Email
                </label>
                <input
                  id="portal-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="portal-pass" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">
                  Password
                </label>
                <input
                  id="portal-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter portal password"
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                Access Client Workspace
              </button>
            </form>
          )}

          {authMode === "register" && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label htmlFor="reg-name" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1">
                  Full Name *
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={regForm.fullName}
                  onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label htmlFor="reg-email" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1">
                  Business Email *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-company" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1">
                    Company
                  </label>
                  <input
                    id="reg-company"
                    type="text"
                    value={regForm.companyName}
                    onChange={(e) => setRegForm({ ...regForm, companyName: e.target.value })}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="reg-phone" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1">
                    Phone
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-pass" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1">
                  Password (min 8 chars) *
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  minLength={8}
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                Create Verified Portal Account
              </button>
            </form>
          )}

          {authMode === "forgot" && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">
                  Account Email
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                Send Password Reset Link
              </button>
            </form>
          )}

          {authMode === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label htmlFor="reset-pass" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">
                  Set New Password (min 8 chars)
                </label>
                <input
                  id="reset-pass"
                  type="password"
                  required
                  minLength={8}
                  value={newResetPassword}
                  onChange={(e) => setNewResetPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                Confirm Password &amp; Activate
              </button>
            </form>
          )}

          <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
            <Link href="/" className="hover:text-white">
              ← Public Website
            </Link>
            <Link href="/support/" className="text-[#89AACC] hover:underline">
              Support Center
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const avgProgress =
    engagements.length > 0
      ? Math.round(engagements.reduce((s, e) => s + e.progressPct, 0) / engagements.length)
      : 0;

  const portalTabs: Array<{
    id: PortalTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "overview", label: "Dashboard", icon: Activity },
    { id: "projects", label: "Projects", icon: Layers, badge: engagements.length || undefined },
    { id: "services", label: "Services", icon: Briefcase, badge: services.length || undefined },
    { id: "invoices", label: "Invoices & Docs", icon: Receipt, badge: invoices.length || undefined },
    { id: "inquiries", label: "Inquiries & Tickets", icon: Inbox },
    { id: "notifications", label: "Notifications", icon: Bell, badge: unreadNotifs || undefined },
    { id: "account", label: "Account", icon: User },
  ];

  const sendProjectMessage = async (engagementId: string) => {
    const text = (projectMsgInputs[engagementId] || "").trim();
    if (!text) return;
    const res = await fetch("/api/portal/projects/messages/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ engagementId, messageText: text }),
    });
    if (res.ok) {
      setProjectMsgInputs((prev) => ({ ...prev, [engagementId]: "" }));
      showToast("Message delivered to engineering team");
      void loadWorkspace();
    }
  };

  const requestRenewal = async (serviceId: string) => {
    const note = renewalNoteInputs[serviceId] || "";
    const res = await fetch("/api/portal/services/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId, note }),
    });
    if (res.ok) {
      setRenewalNoteInputs((prev) => ({ ...prev, [serviceId]: "" }));
      showToast("Renewal request submitted for admin review");
      void loadWorkspace();
    }
  };

  const markRead = async (id?: string) => {
    await fetch("/api/portal/notifications/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : { markAll: true }),
    });
    void loadWorkspace();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-20">
      <header className="border-b border-white/10 bg-[#0f0f11] px-6 md:px-12 py-5">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono-tech text-[#89AACC] uppercase tracking-wider">
              KARVION CLIENT PORTAL
            </div>
            <h1 className="text-2xl font-display italic text-white">
              Welcome, {account?.fullName || user.fullName}
            </h1>
            <p className="text-xs text-neutral-400">
              {user.email}
              {account?.companyName ? ` · ${account.companyName}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {actionMsg ? (
              <span className="px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-xs text-emerald-300">
                {actionMsg}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => void loadWorkspace()}
              aria-label="Refresh workspace"
              className="p-2 rounded-full liquid-glass text-neutral-300 hover:text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <Link
              href="/support/"
              className="px-4 py-2 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white"
            >
              Support Center
            </Link>
            <button
              type="button"
              onClick={async () => {
                await fetch("/api/portal/auth/logout/", { method: "POST" });
                setUser(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-neutral-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Portal Tab Navigation */}
        <div className="max-w-[1200px] mx-auto mt-5 flex gap-2 overflow-x-auto pb-1">
          {portalTabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs whitespace-nowrap cursor-pointer transition-colors border ${
                  tab === t.id
                    ? "bg-white/15 text-white border-white/25 font-semibold"
                    : "bg-white/[0.02] text-neutral-400 border-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#89AACC]" />
                <span>{t.label}</span>
                {t.badge ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#89AACC]/25 text-[#a8c6e5] font-mono-tech text-[10px]">
                    {t.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 md:px-12 pt-8 space-y-8">
        {/* TAB 1: OVERVIEW DASHBOARD */}
        {tab === "overview" && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: "Active Projects", val: engagements.length, accent: "text-white" },
                { label: "Avg Progress", val: `${avgProgress}%`, accent: "text-[#89AACC]" },
                { label: "Active Services", val: services.length, accent: "text-emerald-300" },
                { label: "Inquiries", val: inquiries.length, accent: "text-white" },
                { label: "Invoices", val: invoices.length, accent: "text-amber-300" },
                { label: "Unread Alerts", val: unreadNotifs, accent: "text-sky-300" },
              ].map((kpi) => (
                <div key={kpi.label} className="liquid-glass rounded-2xl p-4 border border-white/10">
                  <div className="text-[11px] font-mono-tech uppercase text-neutral-400">{kpi.label}</div>
                  <div className={`text-2xl font-semibold tabular-nums mt-1.5 ${kpi.accent}`}>{kpi.val}</div>
                </div>
              ))}
            </div>

            {announcements.length > 0 && (
              <div className="liquid-glass rounded-3xl p-5 border border-[#89AACC]/30 space-y-2">
                <div className="text-[11px] font-mono-tech uppercase text-[#89AACC]">
                  COMPANY ANNOUNCEMENTS
                </div>
                {announcements.map((a) => (
                  <div key={a.id} className="text-xs text-neutral-200 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="text-white">{a.title}</strong> — {a.message}
                    </span>
                    {a.ctaUrl ? (
                      <Link href={a.ctaUrl} className="text-[#89AACC] hover:underline font-mono-tech">
                        {a.ctaText || "View"} →
                      </Link>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">Active Project Progress</h2>
                  <button
                    type="button"
                    onClick={() => setTab("projects")}
                    className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                  >
                    View All →
                  </button>
                </div>
                {engagements.length === 0 ? (
                  <p className="text-xs text-neutral-400">No active projects assigned yet.</p>
                ) : (
                  <div className="space-y-3">
                    {engagements.slice(0, 3).map((eng) => (
                      <div key={eng.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{eng.title}</span>
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono-tech ${statusPillClass(eng.status)}`}>
                            {eng.status} · {eng.progressPct}%
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div className="h-full accent-gradient" style={{ width: `${eng.progressPct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">Recent Notifications</h2>
                  <button
                    type="button"
                    onClick={() => setTab("notifications")}
                    className="text-xs text-[#89AACC] hover:underline cursor-pointer"
                  >
                    Open Feed →
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-neutral-400">You are all caught up.</p>
                ) : (
                  <div className="space-y-2.5">
                    {notifications.slice(0, 4).map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 rounded-2xl border text-xs ${
                          n.isRead ? "bg-white/[0.02] border-white/5 text-neutral-400" : "bg-[#89AACC]/10 border-[#89AACC]/30 text-white"
                        }`}
                      >
                        <div className="font-semibold">{n.title}</div>
                        <p className="text-[11px] opacity-85 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PROJECTS & MILESTONES */}
        {tab === "projects" && (
          <div className="space-y-6">
            {engagements.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 border border-white/10 text-center text-sm text-neutral-400">
                No project engagements assigned to your account yet. Submit an enquiry or contact our desk to start.
              </div>
            ) : (
              engagements.map((eng) => (
                <section key={eng.id} className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <span className="text-[11px] font-mono-tech text-[#89AACC]">
                        {eng.projectCode} · {eng.division}
                        {eng.deadlineAt ? ` · Target Deadline: ${formatShortDate(eng.deadlineAt)}` : ""}
                      </span>
                      <h2 className="text-2xl font-display italic text-white mt-1">{eng.title}</h2>
                    </div>
                    <span className={`px-3 py-1 rounded-full border text-xs font-mono-tech self-start md:self-auto ${statusPillClass(eng.status)}`}>
                      {eng.status} · {eng.progressPct}%
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                    <div className="h-full accent-gradient rounded-full" style={{ width: `${eng.progressPct}%` }} />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Milestones */}
                    <div className="p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3">
                      <h3 className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> Milestones
                      </h3>
                      <div className="space-y-2.5 text-xs">
                        {eng.details.milestones.map((m) => (
                          <div key={m.title} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-start justify-between gap-2">
                            <div>
                              <div className="text-white font-medium">{m.title}</div>
                              <div className="text-[10px] font-mono-tech text-neutral-400 mt-0.5">
                                Target: {m.targetDate}
                              </div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full border text-[10px] shrink-0 ${statusPillClass(m.state)}`}>
                              {m.state}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Deliverables & Documents */}
                    <div className="p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3">
                      <h3 className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                        <FileCheck className="w-3.5 h-3.5" /> Deliverables &amp; Documents
                      </h3>
                      <div className="space-y-2.5 text-xs">
                        {eng.details.deliverables.map((d) => (
                          <div key={d.name} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-white font-medium truncate">{d.name}</div>
                              <div className="text-[10px] font-mono-tech text-neutral-400 mt-0.5">
                                {d.type} · {d.status}
                              </div>
                            </div>
                            {d.fileId ? (
                              <a
                                href={`/api/portal/documents/?id=${encodeURIComponent(d.fileId)}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#89AACC]/20 text-[#a8c6e5] hover:text-white text-[10px] shrink-0"
                              >
                                <Download className="w-3 h-3" /> Download
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 shrink-0">
                                <CheckCircle2 className="w-3 h-3" /> {d.status}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Project Communication */}
                    <div className="p-5 rounded-2xl bg-black/50 border border-white/10 flex flex-col justify-between space-y-3">
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5" /> Project Discussion
                        </h3>
                        <div className="space-y-2 max-h-48 overflow-y-auto text-xs pr-1">
                          {(eng.messages || []).length === 0 ? (
                            <p className="text-neutral-500 text-[11px]">
                              No messages on this project yet. Message your engineering lead below.
                            </p>
                          ) : (
                            eng.messages.map((msg) => (
                              <div
                                key={msg.id}
                                className={`p-2.5 rounded-xl border ${
                                  msg.senderType === "ADMIN"
                                    ? "bg-[#89AACC]/10 border-[#89AACC]/25"
                                    : "bg-white/[0.03] border-white/10"
                                }`}
                              >
                                <div className="flex justify-between text-[10px] font-mono-tech text-neutral-400">
                                  <span className="text-white font-semibold">{msg.senderName}</span>
                                  <span>{formatShortDate(msg.createdAt)}</span>
                                </div>
                                <p className="text-neutral-200 mt-1 leading-relaxed">{msg.messageText}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2 border-t border-white/10">
                        <input
                          type="text"
                          value={projectMsgInputs[eng.id] || ""}
                          onChange={(e) =>
                            setProjectMsgInputs((prev) => ({ ...prev, [eng.id]: e.target.value }))
                          }
                          placeholder="Write project update or question..."
                          className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white min-w-0"
                        />
                        <button
                          type="button"
                          onClick={() => void sendProjectMessage(eng.id)}
                          className="px-3.5 py-2 rounded-xl accent-gradient text-black font-semibold text-xs inline-flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Send className="w-3 h-3" /> Send
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              ))
            )}
          </div>
        )}

        {/* TAB 3: SERVICES & RENEWALS */}
        {tab === "services" && (
          <div className="space-y-4">
            {services.length === 0 ? (
              <div className="liquid-glass rounded-3xl p-8 border border-white/10 text-center text-sm text-neutral-400">
                No active subscriptions or service retainers linked to your account yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {services.map((svc) => (
                  <div key={svc.id} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-mono-tech text-[#89AACC]">
                          {svc.planTier} · {svc.billingCycle}
                        </div>
                        <h3 className="text-lg font-semibold text-white mt-0.5">{svc.serviceName}</h3>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full border text-[11px] font-mono-tech ${statusPillClass(svc.status)}`}>
                        {svc.status}
                      </span>
                    </div>

                    {svc.notes ? <p className="text-xs text-neutral-300 leading-relaxed">{svc.notes}</p> : null}

                    <div className="flex flex-wrap gap-4 text-[11px] font-mono-tech text-neutral-400">
                      <span>Started: {formatShortDate(svc.startedAt)}</span>
                      <span>Expiry: {svc.expiresAt ? formatShortDate(svc.expiresAt) : "Ongoing / Milestone"}</span>
                    </div>

                    <div className="pt-3 border-t border-white/10 space-y-2">
                      {svc.renewalRequested ? (
                        <div className="text-xs text-amber-300 font-mono-tech">
                          Renewal authorization requested — awaiting admin confirmation.
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={renewalNoteInputs[svc.id] || ""}
                            onChange={(e) =>
                              setRenewalNoteInputs((prev) => ({ ...prev, [svc.id]: e.target.value }))
                            }
                            placeholder="Optional renewal or upgrade note..."
                            className="flex-1 bg-white/5 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white min-w-0"
                          />
                          <button
                            type="button"
                            onClick={() => void requestRenewal(svc.id)}
                            className="px-4 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white hover:border-[#89AACC] cursor-pointer shrink-0"
                          >
                            Request Renewal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INVOICES & DOCUMENTS */}
        {tab === "invoices" && (
          <div className="space-y-6">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold text-white">Verified Invoices &amp; Receipts</h2>
              {invoices.length === 0 ? (
                <p className="text-xs text-neutral-400">No invoice records issued to your account yet.</p>
              ) : (
                <div className="space-y-3">
                  {invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-tech text-xs text-[#89AACC] font-semibold">
                            {inv.invoiceNumber}
                          </span>
                          <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-mono-tech ${statusPillClass(inv.status)}`}>
                            {inv.status}
                          </span>
                          {inv.projectCode ? (
                            <span className="text-[11px] font-mono-tech text-neutral-400">{inv.projectCode}</span>
                          ) : null}
                        </div>
                        <div className="text-sm font-semibold text-white">{inv.title}</div>
                        <div className="text-xs text-neutral-400">
                          {inv.description}
                          {inv.receiptRef ? ` · Receipt: ${inv.receiptRef}` : ""}
                          {inv.dueDate ? ` · Due: ${inv.dueDate}` : ""}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <span className="text-base font-semibold text-white font-mono-tech">
                          {inv.amountDisplay}
                        </span>
                        <a
                          href={`/api/portal/invoices/download/?id=${encodeURIComponent(inv.id)}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-xs text-white hover:border-[#89AACC]"
                        >
                          <Download className="w-3.5 h-3.5" /> Statement
                        </a>
                        {inv.documentId ? (
                          <a
                            href={`/api/portal/documents/?id=${encodeURIComponent(inv.documentId)}`}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full accent-gradient text-black font-semibold text-xs"
                          >
                            <Download className="w-3.5 h-3.5" /> Attachment
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: INQUIRIES & SUPPORT TICKETS */}
        {tab === "inquiries" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold text-white">Submitted Project Inquiries</h2>
              {inquiries.length === 0 ? (
                <p className="text-xs text-neutral-400">No inquiries submitted with {user.email}.</p>
              ) : (
                <div className="space-y-3">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs text-[#89AACC]">{inq.referenceCode}</span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono-tech ${statusPillClass(inq.status)}`}>
                          {inq.status}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">{inq.projectTitle}</div>
                      <div className="text-xs text-neutral-400">
                        {inq.requiredService} · {formatShortDate(inq.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <LifeBuoy className="w-4 h-4 text-[#89AACC]" /> Support Tickets
                </h2>
                <Link href="/support/" className="text-xs text-[#89AACC] hover:underline">
                  Open New Ticket →
                </Link>
              </div>
              {tickets.length === 0 ? (
                <p className="text-xs text-neutral-400">No support tickets logged for this account.</p>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-xs text-[#89AACC]">{t.ticket_number}</span>
                        <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono-tech ${statusPillClass(t.status)}`}>
                          {t.status}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">{t.subject}</div>
                      <div className="text-xs text-neutral-400">{t.category} · Priority: {t.priority}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 6: NOTIFICATIONS */}
        {tab === "notifications" && (
          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-white">Notification History</h2>
              {unreadNotifs > 0 ? (
                <button
                  type="button"
                  onClick={() => void markRead()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs text-white cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5 text-emerald-300" /> Mark All Read
                </button>
              ) : null}
            </div>
            {notifications.length === 0 ? (
              <p className="text-xs text-neutral-400">No notifications recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 rounded-2xl border flex items-start justify-between gap-4 ${
                      n.isRead ? "bg-white/[0.02] border-white/10" : "bg-[#89AACC]/10 border-[#89AACC]/35"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono-tech uppercase text-[#89AACC]">{n.category}</span>
                        <span className="text-[10px] font-mono-tech text-neutral-500">
                          {formatShortDate(n.createdAt)}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-white">{n.title}</div>
                      <p className="text-xs text-neutral-300">{n.message}</p>
                    </div>
                    {!n.isRead ? (
                      <button
                        type="button"
                        onClick={() => void markRead(n.id)}
                        className="px-3 py-1 rounded-full bg-white/10 text-[11px] text-white cursor-pointer shrink-0"
                      >
                        Mark Read
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 7: ACCOUNT & SECURITY */}
        {tab === "account" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await fetch("/api/portal/account/", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "updateProfile", ...profileForm }),
                });
                if (res.ok) {
                  showToast("Profile updated");
                  void loadWorkspace();
                }
              }}
              className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4"
            >
              <h2 className="text-lg font-semibold text-white">Account Profile</h2>
              <div>
                <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={profileForm.companyName}
                  onChange={(e) => setProfileForm({ ...profileForm, companyName: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Phone</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
              </div>
              <button type="submit" className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                Save Profile
              </button>
            </form>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/portal/account/", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "changePassword", ...pwdForm }),
                  });
                  const d = await res.json();
                  if (!res.ok || !d.ok) {
                    showToast(d.error?.message || "Password change failed");
                    return;
                  }
                  setPwdForm({ currentPassword: "", newPassword: "" });
                  setUser(null);
                  setInfoMsg("Password changed. Please sign in again.");
                }}
                className="space-y-3"
              >
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#89AACC]" /> Password &amp; Session Security
                </h2>
                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  placeholder="Current password"
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  placeholder="New password (min 8 characters)"
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                />
                <button type="submit" className="px-5 py-2 rounded-full bg-white/10 border border-white/20 text-xs text-white cursor-pointer">
                  Update Password
                </button>
              </form>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-neutral-400">
                  <Shield className="w-3.5 h-3.5 text-emerald-400 inline mr-1" />
                  Revoke active sessions across all browsers &amp; devices.
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/portal/auth/logout-all/", { method: "POST" });
                    setUser(null);
                    setInfoMsg("Signed out from all devices.");
                  }}
                  className="px-4 py-2 rounded-full bg-rose-500/15 border border-rose-500/35 text-xs text-rose-200 cursor-pointer"
                >
                  Logout All Devices
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
