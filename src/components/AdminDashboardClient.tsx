"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Archive,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Bot,
  Briefcase,
  Clock,
  Download,
  Eye,
  EyeOff,
  FileText,
  Flag,
  Globe,
  HelpCircle,
  Inbox,
  Kanban,
  Layers,
  LifeBuoy,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Paperclip,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { AdminAnnouncementsPanel } from "@/components/AdminAnnouncementsPanel";
import { AdminAiControlPanel } from "@/components/AdminAiControlPanel";
import { AdminEmailPreviewPanel } from "@/components/AdminEmailPreviewPanel";
import { AdminNewsletterPanel } from "@/components/AdminNewsletterPanel";
import { AdminPopupStudioPanel } from "@/components/AdminPopupStudioPanel";
import { AdminPortalEcosystemPanel } from "@/components/crm/AdminPortalEcosystemPanel";
import { CrmAnalyticsSection } from "@/components/crm/CrmAnalyticsSection";
import { CrmCustomersDirectory, CrmLeadPipeline, Customer360Drawer } from "@/components/crm/CrmCustomersPipeline";
import { CrmEmailInbox } from "@/components/crm/CrmEmailInbox";
import { SupportTicketsPanel, type SupportTicketItem } from "@/components/crm/SupportTicketsPanel";
import {
  ALL_ENQUIRY_STATUSES,
  EMAIL_CATEGORIES,
  formatIstDateTime,
  formatIstShort,
  getStatusBadgeClass,
} from "@/components/crm/crm-utils";
import { getAnnouncementLifecycleStatus } from "@/lib/announcements";
import type {
  AnnouncementItem,
  BlogPost,
  CrmAnalyticsSummary,
  EnquiryStatus,
  FaqItem,
  KeywordEntry,
  ProductItem,
  ProductStatus,
  ProjectItem,
  ServiceItem,
  SiteConfig,
  TestimonialItem,
} from "@/lib/types";

const ENQUIRY_STATUSES: EnquiryStatus[] = ALL_ENQUIRY_STATUSES;

const PRODUCT_STATUSES: ProductStatus[] = [
  "In Development",
  "Beta",
  "Available",
  "Coming Soon",
  "Discontinued",
];

function computeLeadScore(enq: Record<string, unknown>): { label: string; score: number; cls: string } {
  let score = 20;
  const ct = String(enq.client_type || "");
  if (ct === "Enterprise" || ct === "Medium Business") score += 30;
  else if (ct === "Startup" || ct === "Agency" || ct === "Small Business") score += 20;
  const budget = String(enq.estimated_budget || "");
  if (budget.includes("50,000") || budget.includes("15,000")) score += 30;
  else if (budget.includes("5,000")) score += 20;
  if (String(enq.project_description || "").length > 80) score += 15;
  if (enq.attachment_id) score += 10;
  if (score >= 70) return { label: "High Priority", score, cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
  if (score >= 45) return { label: "Medium", score, cls: "bg-[#89AACC]/20 text-[#a8c6e5] border-[#89AACC]/30" };
  return { label: "Standard", score, cls: "bg-white/10 text-neutral-300 border-white/15" };
}

type TabKey = "overview" | "enquiries" | "tickets" | "announcements" | "popups" | "ai_control" | "portal" | "services" | "products" | "content" | "newsletter" | "seo" | "config";

export function AdminDashboardClient() {
  const [user, setUser] = useState<{ email: string; fullName: string; role: string; totpEnabled?: boolean } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginTotp, setLoginTotp] = useState("");
  const [mfaPrompt, setMfaPrompt] = useState(false);
  const [loginErr, setLoginErr] = useState("");
  const [navQuery, setNavQuery] = useState("");

  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [mfaVerifyCode, setMfaVerifyCode] = useState("");
  const [mfaDisablePass, setMfaDisablePass] = useState("");
  const [mfaFeedback, setMfaFeedback] = useState("");

  const [tab, setTab] = useState<TabKey>("overview");
  const [crmSubTab, setCrmSubTab] = useState<"inbox" | "pipeline" | "enquiries" | "customers">("inbox");
  const [customer360Key, setCustomer360Key] = useState<string | null>(null);
  const [crmRefreshToken, setCrmRefreshToken] = useState(0);
  const [prefillPortalInvite, setPrefillPortalInvite] = useState<{ email: string; fullName: string; companyName?: string } | null>(null);
  const [notifyEnqStatusMap, setNotifyEnqStatusMap] = useState<Record<string, boolean>>({});
  const [overview, setOverview] = useState<(Record<string, unknown> & {
    crmAnalytics?: CrmAnalyticsSummary;
    leadFunnel?: {
      started: number;
      step2: number;
      abandoned: number;
      submitted: number;
      completionRatePct: number;
      utmSources: Array<{ source: string; count: number }>;
      priorityMix: Array<{ priority: string; count: number }>;
    };
  }) | null>(null);
  const [enquiries, setEnquiries] = useState<Array<Record<string, unknown>>>([]);
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [cms, setCms] = useState<{
    config: SiteConfig;
    services: ServiceItem[];
    products: ProductItem[];
    projects: ProjectItem[];
    posts: BlogPost[];
    faqs: FaqItem[];
    testimonials?: TestimonialItem[];
    keywords: KeywordEntry[];
    auditIssues: Array<Record<string, string>>;
    emailLogs: Array<Record<string, string>>;
    auditLogs?: Array<Record<string, string>>;
  } | null>(null);

  const [statusMsg, setStatusMsg] = useState("");
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [enqFilter, setEnqFilter] = useState("All");
  const [enqCategoryFilter, setEnqCategoryFilter] = useState("All");
  const [enqArchivedFilter, setEnqArchivedFilter] = useState<"active" | "archived" | "all">("active");
  const [enqDatePreset, setEnqDatePreset] = useState("all");
  const [enqDateFrom, setEnqDateFrom] = useState("");
  const [enqDateTo, setEnqDateTo] = useState("");
  const [enqSort, setEnqSort] = useState<"newest" | "oldest">("newest");
  const [enqSearch, setEnqSearch] = useState("");
  const [selectedEnqIds, setSelectedEnqIds] = useState<Set<string>>(new Set());
  const [confirmDeleteEnqIds, setConfirmDeleteEnqIds] = useState<string[] | null>(null);
  const [expandedTimelineIds, setExpandedTimelineIds] = useState<Set<string>>(new Set());
  const [enqPage, setEnqPage] = useState(1);
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [newFaq, setNewFaq] = useState({ category: "General", question: "", answer: "" });
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: "",
    organization: "",
    role: "",
    projectCategory: "Custom Software",
    feedback: "",
    avatarUrl: "",
    externalReviewUrl: "",
    approvalStatus: "Approved" as "Pending" | "Approved" | "Rejected",
    isFeatured: false,
    hasPermission: true,
    isVerified: true,
    isPublished: true,
  });
  const [newKw, setNewKw] = useState({ keyword: "", intent: "Commercial investigation", serviceCategory: "Cybersecurity", targetUrl: "/services/cybersecurity/", priority: "High" });
  const [teamUsers, setTeamUsers] = useState<Array<{ id: string; email: string; full_name: string; role: string; is_active: number; totp_enabled: number; last_login_at: string | null }>>([]);
  const [newUser, setNewUser] = useState({ email: "", fullName: "", password: "", role: "EDITOR" });
  const [userFeedback, setUserFeedback] = useState("");
  const [smtpStatus, setSmtpStatus] = useState<{
    configured: boolean;
    host: string | null;
    port: number;
    userMasked: string | null;
    adminNotificationEmail: string;
    dnsAudit?: {
      domain: string;
      dnsReachable: boolean;
      mxRecords: string[];
      spf: { present: boolean; record: string | null };
      dmarc: { present: boolean; record: string | null };
      dkim: { checkedSelectors: string[]; detectedSelectors: string[]; note: string };
    } | null;
  } | null>(null);
  const [crmMail, setCrmMail] = useState<{
    inbox: {
      configured: boolean;
      host: string | null;
      userMasked: string | null;
      totalInbox: number;
      messages: Array<{
        uid: number;
        fromName: string;
        fromEmail: string;
        replyToEmail: string;
        subject: string;
        date: string;
        preview: string;
        seen: boolean;
        referenceCode: string | null;
      }>;
      error?: string;
    };
    logs: Array<Record<string, string>>;
    storage?: { isVercelTmp?: boolean; mongoConfigured?: boolean };
  } | null>(null);
  const [replyComposer, setReplyComposer] = useState<{
    key: string;
    enquiryId?: string;
    toEmail: string;
    recipientName: string;
    subject: string;
    message: string;
    templateMode?: "crm_client_reply" | "additional_info_request" | "project_communication";
  } | null>(null);
  const [replySending, setReplySending] = useState(false);
  const [crmMailFeedback, setCrmMailFeedback] = useState("");
  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwdFeedback, setPwdFeedback] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);
  const [newService, setNewService] = useState({ slug: "", title: "", divisionSlug: "software-development", divisionTitle: "Software Development", tagline: "", whatItIs: "", whatWeProvide: "" });
  const [newProduct, setNewProduct] = useState({ slug: "", name: "", tagline: "", status: "In Development" as ProductStatus, overview: "" });
  const [newProject, setNewProject] = useState({
    slug: "",
    title: "",
    subtitle: "",
    category: "Cloud & Infrastructure",
    description: "",
    problemStatement: "",
    solutionProvided: "",
    clientName: "",
    resultsSummary: "",
    completionDate: "",
    screenshots: "",
  });
  const [newPost, setNewPost] = useState({ slug: "", title: "", subtitle: "", category: "Cybersecurity", excerpt: "", body: "", notifySubscribers: true });
  const [aiDrafting, setAiDrafting] = useState(false);
  const [aiOpsStats, setAiOpsStats] = useState<{
    gemini: { configured: boolean; source: string; model: string };
    usage: { total24h: number; gemini24h: number; tokens24h: number; byFeature: Array<{ feature: string; calls: number; tokens: number }> };
  } | null>(null);

  const loadAll = useCallback(async (role?: string) => {
    setDashboardLoading(true);
    setLoadError("");
    const safeJson = async (res: Response) => {
      try {
        return await res.json();
      } catch {
        return null;
      }
    };
    try {
      const canManageUsers = role === "SUPER_ADMIN" || role === "ADMIN";
      const results = await Promise.allSettled([
        fetch("/api/admin/overview/", { cache: "no-store" }),
        fetch("/api/admin/enquiries/?archived=all&pageSize=100", { cache: "no-store" }),
        fetch("/api/admin/tickets/?refresh=1", { cache: "no-store" }),
        fetch("/api/admin/cms/", { cache: "no-store" }),
        canManageUsers ? fetch("/api/admin/users/", { cache: "no-store" }) : Promise.resolve(null),
        fetch("/api/admin/email-test/", { cache: "no-store" }),
        fetch("/api/admin/crm-mail/?sync=0", { cache: "no-store" }),
        fetch("/api/admin/announcements/", { cache: "no-store" }),
        fetch("/api/admin/ai-ops/", { cache: "no-store" }),
      ]);

      const [ovR, enqR, tktR, cmsR, usrR, smtpR, mailR, annR, aiR] = results;
      const failedModules: string[] = [];

      if (ovR.status === "fulfilled" && ovR.value.ok) {
        const d = await safeJson(ovR.value);
        if (d?.ok) setOverview(d.data);
      } else {
        failedModules.push("Overview");
      }

      if (enqR.status === "fulfilled" && enqR.value.ok) {
        const d = await safeJson(enqR.value);
        if (d?.ok && Array.isArray(d.data)) setEnquiries(d.data);
      } else {
        failedModules.push("Enquiries");
      }

      if (tktR.status === "fulfilled" && tktR.value.ok) {
        const d = await safeJson(tktR.value);
        if (d?.ok && Array.isArray(d.data)) setTickets(d.data);
      }

      if (cmsR.status === "fulfilled" && cmsR.value.ok) {
        const d = await safeJson(cmsR.value);
        if (d?.ok) setCms(d.data);
      } else {
        failedModules.push("CMS");
      }

      if (usrR.status === "fulfilled" && usrR.value && usrR.value.ok) {
        const d = await safeJson(usrR.value);
        if (d?.ok && Array.isArray(d.data)) setTeamUsers(d.data);
      }

      if (smtpR.status === "fulfilled" && smtpR.value.ok) {
        const d = await safeJson(smtpR.value);
        if (d?.ok) setSmtpStatus(d.data);
      }

      if (mailR.status === "fulfilled" && mailR.value.ok) {
        const d = await safeJson(mailR.value);
        if (d?.ok) setCrmMail(d.data);
      }

      if (annR.status === "fulfilled" && annR.value.ok) {
        const d = await safeJson(annR.value);
        if (d?.ok) setAnnouncements(d.data || []);
      }

      if (aiR.status === "fulfilled" && aiR.value.ok) {
        const d = await safeJson(aiR.value);
        if (d?.ok) setAiOpsStats(d.data);
      }

      if (failedModules.length > 0) {
        setLoadError(`Some admin APIs failed to load (${failedModules.join(", ")}). Click Refresh to retry.`);
      }
      setCrmRefreshToken((n) => n + 1);

      // Non-blocking IMAP sync so live mail & overview unread counts update cleanly
      void fetch("/api/admin/crm-mail/?sync=1", { cache: "no-store" })
        .then(async (syncRes) => {
          if (syncRes.ok) {
            const mailPayload = await safeJson(syncRes);
            if (mailPayload?.ok) setCrmMail(mailPayload.data);
            const ovAfter = await fetch("/api/admin/overview/", { cache: "no-store" });
            if (ovAfter.ok) {
              const ovPayload = await safeJson(ovAfter);
              if (ovPayload?.ok) setOverview(ovPayload.data);
            }
          }
        })
        .catch(() => {});
    } catch {
      setLoadError("Network error while loading admin dashboard data.");
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const refreshLiveQueues = useCallback(async () => {
    try {
      const [ovR, enqR, tktR] = await Promise.allSettled([
        fetch("/api/admin/overview/", { cache: "no-store" }),
        fetch("/api/admin/enquiries/?archived=all&pageSize=100", { cache: "no-store" }),
        fetch("/api/admin/tickets/?refresh=1", { cache: "no-store" }),
      ]);
      if (ovR.status === "fulfilled" && ovR.value.ok) {
        const d = await ovR.value.json().catch(() => null);
        if (d?.ok) setOverview(d.data);
      }
      if (enqR.status === "fulfilled" && enqR.value.ok) {
        const d = await enqR.value.json().catch(() => null);
        if (d?.ok && Array.isArray(d.data)) setEnquiries(d.data);
      }
      if (tktR.status === "fulfilled" && tktR.value.ok) {
        const d = await tktR.value.json().catch(() => null);
        if (d?.ok && Array.isArray(d.data)) setTickets(d.data);
      }
    } catch {
      // keep background poll silent
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth/me/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json().catch(() => null) : null))
      .then((d) => {
        if (d?.ok && d?.data?.user) {
          setUser(d.data.user);
          void loadAll(d.data.user.role);
        }
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, [loadAll]);

  // Background live polling across Overview, Enquiries, and Support Tickets every 15s
  useEffect(() => {
    if (!user) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void refreshLiveQueues();
      }
    }, 15000);
    return () => window.clearInterval(id);
  }, [user, refreshLiveQueues]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    try {
      const res = await fetch("/api/admin/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPass,
          totpCode: mfaPrompt ? loginTotp : undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        if (data?.mfaRequired) setMfaPrompt(true);
        setLoginErr(data?.error?.message || `Authentication failed (HTTP ${res.status}).`);
        return;
      }
      setUser(data.data.user);
      setLoginPass("");
      setLoginTotp("");
      setMfaPrompt(false);
      void loadAll(data.data.user.role);
    } catch {
      setLoginErr("Network error contacting admin authentication endpoint.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout/", { method: "POST" }).catch(() => {});
    setUser(null);
  };

  const saveCms = async (entity: string, payload: unknown, extra?: Record<string, unknown>) => {
    try {
      const res = await fetch("/api/admin/cms/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity, payload, ...extra }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok !== false) {
        setStatusMsg(data?.data?.message || "Changes saved.");
        await loadAll(user?.role);
        setTimeout(() => setStatusMsg(""), 3500);
      } else {
        setStatusMsg(data?.error?.message || `Save failed (HTTP ${res.status}).`);
        setTimeout(() => setStatusMsg(""), 4000);
      }
    } catch {
      setStatusMsg("Network error saving CMS changes.");
      setTimeout(() => setStatusMsg(""), 4000);
    }
  };

  if (checkingAuth) {
    return (
      <div
        className="min-h-screen bg-[#06080d] text-slate-300 flex flex-col items-center justify-center gap-4 px-6"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(125,211,252,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.025) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      >
        <div className="relative w-12 h-12 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-sky-400/20" />
          <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-sky-300 border-r-sky-400/60 animate-spin" />
          <Lock className="w-4 h-4 text-sky-300" />
        </div>
        <div className="text-center space-y-1">
          <div className="font-tech text-xs font-bold tracking-[0.2em] uppercase text-white">
            KARVION CONSOLE
          </div>
          <div className="text-[11px] font-mono-tech text-slate-400">
            Verifying administrator session...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className="min-h-screen bg-[#06080d] text-white flex items-center justify-center px-5 py-10 relative overflow-hidden"
        style={{
          backgroundImage:
            "radial-gradient(56% 44% at 50% 0%, rgba(56,189,248,0.12) 0%, rgba(15,23,42,0) 70%), linear-gradient(to right, rgba(125,211,252,0.028) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.028) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 36px 36px, 36px 36px",
        }}
      >
        <motion.form
          onSubmit={handleLogin}
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[430px] rounded-2xl bg-[#090e18]/92 backdrop-blur-2xl p-7 sm:p-8 border border-sky-300/[0.16] shadow-[0_32px_90px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.08)] space-y-5 overflow-hidden"
        >
          <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-300/20 to-blue-500/10 border border-sky-300/30 flex items-center justify-center text-sky-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-tech font-semibold uppercase tracking-[0.2em] text-sky-300">
                Enterprise Operations
              </div>
              <h1 className="font-tech text-xl font-bold tracking-tight text-white">
                Karvion Admin Console
              </h1>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Authorized personnel only. All authentication events and administrative actions are logged with IP telemetry.
          </p>

          <AnimatePresence>
            {loginErr ? (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-3 rounded-xl bg-red-500/10 border border-red-400/30 text-xs text-red-200 flex items-center gap-2"
                role="alert"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-300" />
                <span>{loginErr}</span>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="space-y-4">
            <div>
              <label htmlFor="admin-login-email" className="block text-[11px] font-mono-tech uppercase tracking-wider text-slate-300 mb-1.5">
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@karviontechnologies.in"
                className="input-surface w-full rounded-xl px-4 py-2.5 text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/15 transition-all"
              />
            </div>

            <div>
              <label htmlFor="admin-login-pass" className="block text-[11px] font-mono-tech uppercase tracking-wider text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-pass"
                  type={showLoginPass ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="Enter password"
                  className="input-surface w-full rounded-xl pl-4 pr-11 py-2.5 text-sm sm:text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 focus:ring-2 focus:ring-sky-400/15 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPass((v) => !v)}
                  aria-label={showLoginPass ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  {showLoginPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {mfaPrompt ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="overflow-hidden"
              >
                <label htmlFor="admin-login-totp" className="block text-[11px] font-mono-tech uppercase tracking-wider text-sky-300 mb-1.5">
                  Authenticator 6-Digit Code (TOTP MFA)
                </label>
                <input
                  id="admin-login-totp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  required
                  value={loginTotp}
                  onChange={(e) => setLoginTotp(e.target.value)}
                  placeholder="123456"
                  className="input-surface w-full rounded-xl px-4 py-2.5 text-sm font-mono-tech text-white tracking-[0.35em] text-center focus:outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-400/20"
                />
              </motion.div>
            ) : null}
          </div>

          <button
            type="submit"
            className="group interactive-press w-full py-3 rounded-xl accent-gradient text-slate-950 font-semibold text-xs tracking-wide cursor-pointer inline-flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(56,189,248,0.28)] hover:opacity-95 transition-all"
          >
            <span>Sign In to Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[11px]">
            <Link href="/" className="text-slate-400 hover:text-sky-300 transition-colors">
              ← Return to Public Website
            </Link>
            <span className="font-mono-tech text-slate-500 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              TLS Protected
            </span>
          </div>
        </motion.form>
      </div>
    );
  }

  const istDayKey = (isoVal: string) => {
    const d = new Date(isoVal);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
  };

  const todayKeyIst = istDayKey(new Date().toISOString());
  const weekStartIst = istDayKey(new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString());
  const monthPrefixIst = todayKeyIst.slice(0, 7);

  const filteredEnquiries = enquiries
    .filter((e) => {
      const isArch = Number(e.is_archived || 0) === 1;
      if (enqArchivedFilter === "active" && isArch) return false;
      if (enqArchivedFilter === "archived" && !isArch) return false;
      if (enqFilter !== "All" && e.status !== enqFilter) return false;
      if (enqCategoryFilter !== "All" && (e.category || "Inquiry") !== enqCategoryFilter) return false;

      const recDay = istDayKey(String(e.received_at || e.created_at || ""));
      if (enqDatePreset === "today" && recDay !== todayKeyIst) return false;
      if (enqDatePreset === "week" && recDay < weekStartIst) return false;
      if (enqDatePreset === "month" && recDay.slice(0, 7) !== monthPrefixIst) return false;
      if (enqDatePreset === "custom") {
        if (enqDateFrom && recDay < enqDateFrom) return false;
        if (enqDateTo && recDay > enqDateTo) return false;
      }

      if (enqSearch.trim()) {
        const hay = `${e.reference_code} ${e.full_name} ${e.organization_name || ""} ${e.email} ${e.required_service} ${e.project_title} ${e.project_description}`.toLowerCase();
        if (!hay.includes(enqSearch.trim().toLowerCase())) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const ta = new Date(String(a.received_at || a.created_at || 0)).getTime();
      const tb = new Date(String(b.received_at || b.created_at || 0)).getTime();
      return enqSort === "oldest" ? ta - tb : tb - ta;
    });

  const enqPageSize = 15;
  const enqTotalPages = Math.max(1, Math.ceil(filteredEnquiries.length / enqPageSize));
  const safeEnqPage = Math.min(enqPage, enqTotalPages);
  const pagedEnquiries = filteredEnquiries.slice((safeEnqPage - 1) * enqPageSize, safeEnqPage * enqPageSize);
  const unreadInboxCount = overview?.crmAnalytics?.unreadMessages ?? 0;
  const openTicketsCount =
    tickets.length > 0
      ? tickets.filter((t) => t.status === "Open" || t.status === "In Progress").length
      : Number(overview?.openTickets ?? 0);

  const exportQuery = new URLSearchParams();
  if (enqFilter !== "All") exportQuery.set("status", enqFilter);
  if (enqCategoryFilter !== "All") exportQuery.set("category", enqCategoryFilter);
  exportQuery.set("archived", enqArchivedFilter);
  if (enqDatePreset !== "all") exportQuery.set("datePreset", enqDatePreset);
  if (enqDateFrom) exportQuery.set("dateFrom", enqDateFrom);
  if (enqDateTo) exportQuery.set("dateTo", enqDateTo);
  exportQuery.set("sort", enqSort);
  if (enqSearch.trim()) exportQuery.set("q", enqSearch.trim());

  const activeAnnouncementsCount = announcements.filter(
    (a) => getAnnouncementLifecycleStatus(a) === "active"
  ).length;

  const navTabs: Array<{ id: TabKey; label: string; group: "WORKSPACE" | "GROWTH & AI" | "CONTENT & DELIVERY" | "SYSTEM"; icon: React.ComponentType<{ className?: string }>; badge?: number }> = [
    { id: "overview", label: "Overview", group: "WORKSPACE", icon: Activity },
    { id: "enquiries", label: "Enquiry CRM", group: "WORKSPACE", icon: Inbox, badge: unreadInboxCount > 0 ? unreadInboxCount : undefined },
    { id: "tickets", label: "Support Tickets", group: "WORKSPACE", icon: LifeBuoy, badge: openTicketsCount > 0 ? openTicketsCount : undefined },
    { id: "announcements", label: "Announcements", group: "GROWTH & AI", icon: Megaphone, badge: activeAnnouncementsCount > 0 ? activeAnnouncementsCount : undefined },
    { id: "popups", label: "Smart Popup Studio", group: "GROWTH & AI", icon: Layers },
    { id: "ai_control", label: "AI Control Center", group: "GROWTH & AI", icon: Bot },
    { id: "newsletter", label: "Subscribers & Alerts", group: "GROWTH & AI", icon: Send },
    { id: "portal", label: "Portal & Delivery", group: "CONTENT & DELIVERY", icon: Briefcase },
    { id: "services", label: "Services & SEO", group: "CONTENT & DELIVERY", icon: Shield },
    { id: "products", label: "Products & Projects", group: "CONTENT & DELIVERY", icon: Globe },
    { id: "content", label: "Blog, FAQs & Reviews", group: "CONTENT & DELIVERY", icon: FileText },
    { id: "seo", label: "SEO Audit & Keywords", group: "CONTENT & DELIVERY", icon: Search },
    { id: "config", label: "Business & Security", group: "SYSTEM", icon: Settings },
  ];

  const navGroups: Array<"WORKSPACE" | "GROWTH & AI" | "CONTENT & DELIVERY" | "SYSTEM"> = [
    "WORKSPACE",
    "GROWTH & AI",
    "CONTENT & DELIVERY",
    "SYSTEM",
  ];
  const filteredNavTabs = navQuery.trim()
    ? navTabs.filter((t) => t.label.toLowerCase().includes(navQuery.trim().toLowerCase()))
    : navTabs;

  return (
    <div className="min-h-screen bg-[#06080d] text-white font-body flex flex-col lg:flex-row">
      {/* Sticky Obsidian Glass Sidebar */}
      <aside className="lg:w-[272px] lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#090e18]/95 backdrop-blur-xl p-4 sm:p-5 flex flex-col justify-between shrink-0 z-40">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-300/20 to-blue-500/10 border border-sky-300/30 flex items-center justify-center shrink-0">
                <Shield className="w-4 h-4 text-sky-300" />
              </div>
              <div className="min-w-0">
                <div className="font-tech text-[15px] font-bold tracking-[0.04em] text-white leading-none">
                  KARVION
                </div>
                <div className="text-[9.5px] font-mono-tech uppercase tracking-[0.18em] text-sky-300/90 mt-1">
                  Ops Console
                </div>
              </div>
            </div>
            <span className="hidden lg:inline-flex px-2 py-0.5 rounded-full bg-sky-400/10 border border-sky-400/25 text-[9.5px] font-mono-tech font-semibold text-sky-200 shrink-0">
              {user.role.replace("_", " ")}
            </span>
          </div>

          <div className="hidden lg:block relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={navQuery}
              onChange={(e) => setNavQuery(e.target.value)}
              placeholder="Filter modules..."
              aria-label="Filter console modules"
              className="w-full bg-white/[0.03] border border-white/[0.09] focus:border-sky-400/45 rounded-xl pl-8 pr-3 py-1.5 text-[11.5px] text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
          </div>

          {/* Mobile / Tablet horizontal scroll pills */}
          <nav aria-label="Admin console navigation" className="flex lg:hidden gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navTabs.map((t) => {
              const Icon = t.icon;
              const isActive = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] whitespace-nowrap cursor-pointer transition-all shrink-0 border ${
                    isActive
                      ? "bg-sky-400/[0.14] border-sky-400/35 text-white font-semibold"
                      : "bg-white/[0.02] border-white/[0.07] text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-sky-300" : "text-slate-400"}`} />
                  <span>{t.label}</span>
                  {t.badge ? (
                    <span className="px-1.5 py-0.5 rounded-full bg-sky-400/20 text-sky-200 font-mono-tech text-[10px] tabular-nums">
                      {t.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Desktop grouped navigation with layoutId gliding pill */}
          <nav aria-label="Admin console sidebar navigation" className="hidden lg:block space-y-5">
            {navGroups.map((group) => {
              const items = filteredNavTabs.filter((t) => t.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group} className="space-y-1">
                  <div className="px-2.5 text-[10px] font-mono-tech font-semibold uppercase tracking-[0.16em] text-slate-500 mb-1.5">
                    {group}
                  </div>
                  {items.map((t) => {
                    const Icon = t.icon;
                    const isActive = tab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTab(t.id)}
                        className={`relative w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[12.5px] whitespace-nowrap cursor-pointer transition-colors group ${
                          isActive ? "text-white font-semibold" : "text-slate-400 hover:text-slate-100"
                        }`}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="admin-active-nav"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-sky-400/[0.16] via-sky-400/[0.08] to-transparent border border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                          />
                        ) : null}
                        <span className="relative flex items-center gap-2.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? "text-sky-300" : "text-slate-500 group-hover:text-sky-300/80"}`} />
                          <span className="truncate">{t.label}</span>
                        </span>
                        {t.badge ? (
                          <span className={`relative px-2 py-0.5 rounded-full font-mono-tech text-[10.5px] tabular-nums ${
                            isActive ? "bg-sky-300 text-slate-950 font-semibold" : "bg-sky-400/15 text-sky-200 border border-sky-400/20"
                          }`}>
                            {t.badge}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-4 mt-4 border-t border-white/[0.08] space-y-2.5">
          <div className="text-[10.5px] font-mono-tech text-slate-500 truncate px-1" title={user.email}>
            {user.email}
          </div>
          <Link
            href="/"
            className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:border-sky-400/35 text-[12px] text-slate-300 hover:text-white transition-colors"
          >
            <span>View Live Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-sky-300" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-[12px] text-red-300 hover:text-red-200 hover:bg-red-500/10 cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className="flex-1 min-w-0 p-5 sm:p-8 lg:p-9 space-y-7 overflow-y-auto"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(125,211,252,0.018) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.018) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      >
        <div className="sticky top-0 z-30 -mx-5 sm:-mx-8 lg:-mx-9 -mt-5 sm:-mt-8 lg:-mt-9 px-5 sm:px-8 lg:px-9 py-4 bg-[#06080d]/85 backdrop-blur-xl border-b border-white/[0.08] relative">
          <div className="laser-divider absolute bottom-0 inset-x-0 pointer-events-none" aria-hidden="true" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="font-tech text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
                  {navTabs.find((n) => n.id === tab)?.label}
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[10px] font-mono-tech text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                  Live
                </span>
              </div>
              <p className="text-[11.5px] text-slate-400 mt-0.5 truncate">
                Karvion Technologies · Enterprise Administration &amp; CRM Console
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <AnimatePresence>
                {statusMsg ? (
                  <motion.span
                    initial={{ opacity: 0, y: -4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="px-3 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] font-medium text-emerald-200"
                  >
                    {statusMsg}
                  </motion.span>
                ) : null}
              </AnimatePresence>
              <button
                type="button"
                disabled={dashboardLoading}
                onClick={() => void loadAll(user.role)}
                className="interactive-press inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.12] hover:border-sky-400/45 hover:bg-sky-400/[0.08] text-xs font-medium text-slate-100 cursor-pointer disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-sky-300 ${dashboardLoading ? "animate-spin" : ""}`} />
                <span>{dashboardLoading ? "Syncing..." : "Refresh"}</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-400/25 text-xs text-red-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {loadError ? (
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-3">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void loadAll(user.role)}
              className="px-3.5 py-1.5 rounded-full bg-amber-400 text-black font-semibold text-xs cursor-pointer"
            >
              Retry Sync
            </button>
          </div>
        ) : null}

        {dashboardLoading && !overview && !cms ? (
          <div className="space-y-5 animate-pulse" aria-label="Loading dashboard telemetry">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-2xl bg-[#0b101b]/90 border border-white/[0.08]" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="h-56 rounded-3xl bg-[#0b101b]/90 border border-white/[0.08]" />
              <div className="h-56 rounded-3xl bg-[#0b101b]/90 border border-white/[0.08]" />
            </div>
          </div>
        ) : null}

        <motion.div
          key={tab}
          initial={{ opacity: 0.92, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-7"
        >

        {/* TAB 1: OVERVIEW */}
        {tab === "overview" && !overview && !dashboardLoading ? (
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span>Overview telemetry could not be loaded.</span>
            <button
              type="button"
              onClick={() => void loadAll(user.role)}
              className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
            >
              Reload Overview
            </button>
          </div>
        ) : null}
        {tab === "overview" && overview && (
          <div className="space-y-8">
            {overview.crmAnalytics ? (
              <CrmAnalyticsSection
                analytics={overview.crmAnalytics}
                onNavigateCrm={(sub) => {
                  setCrmSubTab(sub);
                  setTab("enquiries");
                }}
              />
            ) : null}

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {[
                { label: "Open Tickets", val: overview.openTickets },
                { label: "Published Services", val: overview.publishedServices },
                { label: "Published Products", val: overview.publishedProducts },
                { label: "Active Projects", val: overview.activeProjects },
                { label: "Published Articles", val: overview.publishedArticles },
              ].map((kpi) => (
                <div key={kpi.label} className="kinetic-card rounded-2xl p-5 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/35 transition-all">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{kpi.label}</div>
                  <div className="font-tech text-2xl sm:text-3xl font-bold tabular-nums text-white mt-2">{String(kpi.val ?? 0)}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="liquid-glass rounded-3xl p-6 border border-white/10">
                <h2 className="text-base font-semibold mb-4">Top Viewed Routes (First-Party Analytics)</h2>
                <div className="space-y-2 text-sm">
                  {((overview.topPages as Array<{ path: string; views: number }>) || []).length === 0 ? (
                    <p className="text-neutral-400 text-xs">No analytics events recorded yet.</p>
                  ) : (
                    (overview.topPages as Array<{ path: string; views: number }>).map((p) => (
                      <div key={p.path} className="flex justify-between py-2 border-b border-white/5 text-xs sm:text-sm">
                        <span className="font-mono-tech text-[#89AACC]">{p.path}</span>
                        <span className="tabular-nums text-neutral-200">{p.views} views</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="liquid-glass rounded-3xl p-6 border border-white/10">
                <h2 className="text-base font-semibold mb-4">Recent Security &amp; Admin Audit Logs</h2>
                <div className="space-y-2 text-xs sm:text-sm max-h-64 overflow-y-auto">
                  {((overview.recentAudit as Array<Record<string, string>>) || []).map((a) => (
                    <div key={a.id} className="py-2 border-b border-white/5 flex justify-between gap-2">
                      <span className="font-mono-tech text-neutral-200">{a.action}</span>
                      <span className="text-neutral-400 font-mono-tech text-xs shrink-0">
                        {formatIstShort(a.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {aiOpsStats ? (
              <div className="liquid-glass rounded-3xl p-6 border border-[#89AACC]/25 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono-tech uppercase tracking-wider text-[#89AACC] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Site-Wide Gemini AI Gateway (24h Telemetry)
                  </div>
                  <div className="text-xs text-neutral-300 mt-1">
                    Engine Status:{" "}
                    <strong className={aiOpsStats.gemini.configured ? "text-emerald-300" : "text-[#89AACC]"}>
                      {aiOpsStats.gemini.configured
                        ? `${aiOpsStats.gemini.model} Live (${aiOpsStats.gemini.source})`
                        : "Karvion Fallback Active (Add key in Smart Popup Studio)"}
                    </strong>
                  </div>
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-mono-tech">
                  <div>
                    <span className="text-neutral-400">24h Requests: </span>
                    <strong className="text-white">{aiOpsStats.usage.total24h}</strong>
                  </div>
                  <div>
                    <span className="text-neutral-400">Gemini Calls: </span>
                    <strong className="text-[#89AACC]">{aiOpsStats.usage.gemini24h}</strong>
                  </div>
                  <div>
                    <span className="text-neutral-400">Tokens: </span>
                    <strong className="text-emerald-300">{aiOpsStats.usage.tokens24h}</strong>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Lead Conversion Funnel & Connected Ecosystem Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold">Smart Lead Conversion Funnel</h2>
                  <span className="text-xs font-mono-tech text-[#89AACC]">
                    Completion Rate: {overview.leadFunnel?.completionRatePct ?? 0}%
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Started", val: overview.leadFunnel?.started ?? 0 },
                    { label: "Reached Step 2", val: overview.leadFunnel?.step2 ?? 0 },
                    { label: "Abandoned", val: overview.leadFunnel?.abandoned ?? 0 },
                    { label: "Submitted", val: overview.leadFunnel?.submitted ?? 0 },
                  ].map((f) => (
                    <div key={f.label} className="p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                      <div className="text-[11px] text-neutral-400">{f.label}</div>
                      <div className="text-xl font-semibold text-white mt-1 tabular-nums">{f.val}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-xs">
                  {(overview.leadFunnel?.priorityMix || []).map((p) => (
                    <span key={p.priority} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-neutral-200">
                      {p.priority}: <strong className="text-white">{p.count}</strong>
                    </span>
                  ))}
                  {(overview.leadFunnel?.utmSources || []).slice(0, 4).map((u) => (
                    <span key={u.source} className="px-3 py-1 rounded-full bg-[#89AACC]/10 border border-[#89AACC]/25 text-[#a8c6e5] font-mono-tech">
                      utm:{u.source} ({u.count})
                    </span>
                  ))}
                </div>
              </div>
              <div className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="text-base font-semibold">Connected Business Ecosystem</h2>
                  <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
                    Manage Trust Center credibility profiles, client portal onboarding, milestones, shared documents, and invoices.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTab("portal")}
                    className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                  >
                    Open Portal &amp; Delivery
                  </button>
                  <Link
                    href="/trust-center/"
                    className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white"
                  >
                    Trust Center ↗
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRY CRM */}
        {tab === "enquiries" && (
          <div className="space-y-6">
            {/* CRM Sub-Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#090e18]/90 border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                {[
                  { id: "inbox" as const, label: "Smart Email Inbox", icon: Mail, count: unreadInboxCount },
                  { id: "pipeline" as const, label: "Lead Pipeline", icon: Kanban },
                  { id: "enquiries" as const, label: "All Inquiries & Leads", icon: Inbox, count: filteredEnquiries.length },
                  { id: "customers" as const, label: "Customers 360°", icon: Users },
                ].map((sub) => {
                  const Icon = sub.icon;
                  const active = crmSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setCrmSubTab(sub.id)}
                      className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer transition-colors ${
                        active ? "text-slate-950 font-semibold" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      {active ? (
                        <motion.span
                          layoutId="crm-subtab-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-xl accent-gradient shadow-[0_4px_16px_rgba(56,189,248,0.28)]"
                        />
                      ) : null}
                      <Icon className="relative w-3.5 h-3.5" />
                      <span className="relative">{sub.label}</span>
                      {typeof sub.count === "number" && sub.count > 0 ? (
                        <span
                          className={`relative px-1.5 py-0.5 rounded-full text-[10.5px] font-mono-tech tabular-nums ${
                            active ? "bg-slate-950/15 text-slate-950" : "bg-sky-400/15 text-sky-200 border border-sky-400/20"
                          }`}
                        >
                          {sub.count}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <a
                href={`/api/admin/enquiries/export/?${exportQuery.toString()}`}
                className="interactive-press inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0b101b]/90 border border-white/[0.12] hover:border-sky-400/45 text-xs font-medium text-sky-200 hover:text-white transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </a>
            </div>

            {crmMailFeedback ? (
              <div className="p-3.5 rounded-2xl bg-white/5 border border-[#89AACC]/35 text-xs sm:text-sm text-[#a8c6e5]">
                {crmMailFeedback}
              </div>
            ) : null}

            {/* Sub-view 1: Smart Email Inbox */}
            {crmSubTab === "inbox" && (
              <CrmEmailInbox
                onOpenCustomer360={(key) => setCustomer360Key(key)}
                onDataChanged={() => void refreshLiveQueues()}
                storageIsVercelTmp={crmMail?.storage?.isVercelTmp}
                mongoConfigured={crmMail?.storage?.mongoConfigured}
              />
            )}

            {/* Sub-view 2: Lead Pipeline */}
            {crmSubTab === "pipeline" && (
              <CrmLeadPipeline
                enquiries={enquiries}
                onOpenCustomer360={(key) => setCustomer360Key(key)}
                onStatusChange={async (id, status) => {
                  await fetch("/api/admin/enquiries/", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id, status }),
                  });
                  await loadAll(user.role);
                }}
              />
            )}

            {/* Sub-view 3: Customers 360° Directory */}
            {crmSubTab === "customers" && (
              <CrmCustomersDirectory
                onOpenCustomer360={(key) => setCustomer360Key(key)}
                refreshToken={crmRefreshToken}
              />
            )}

            {/* Sub-view 4: All Inquiries & Leads */}
            {crmSubTab === "enquiries" && (
              <div className="space-y-4">
                <div className="liquid-glass rounded-3xl p-4 sm:p-5 border border-white/10 space-y-3">
                  <div className="flex flex-wrap gap-2.5 items-center justify-between">
                    <div className="flex flex-wrap gap-2 items-center flex-1">
                      <div className="relative min-w-[230px] flex-1 max-w-sm">
                        <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={enqSearch}
                          onChange={(e) => {
                            setEnqSearch(e.target.value);
                            setEnqPage(1);
                          }}
                          placeholder="Search ref, name, email..."
                          className="w-full bg-[#121318] border border-white/15 rounded-full pl-9 pr-4 py-2 text-xs sm:text-sm text-white"
                        />
                      </div>
                      <select
                        value={enqFilter}
                        onChange={(e) => {
                          setEnqFilter(e.target.value);
                          setEnqPage(1);
                        }}
                        aria-label="Filter inquiries by status"
                        className="bg-[#121318] border border-white/15 rounded-full px-3.5 py-2 text-xs text-white"
                      >
                        <option value="All">All Statuses</option>
                        {ENQUIRY_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <select
                        value={enqCategoryFilter}
                        onChange={(e) => {
                          setEnqCategoryFilter(e.target.value);
                          setEnqPage(1);
                        }}
                        aria-label="Filter inquiries by category"
                        className="bg-[#121318] border border-white/15 rounded-full px-3.5 py-2 text-xs text-white"
                      >
                        <option value="All">All Categories</option>
                        {EMAIL_CATEGORIES.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        value={enqArchivedFilter}
                        onChange={(e) => {
                          setEnqArchivedFilter(e.target.value as "active" | "archived" | "all");
                          setEnqPage(1);
                        }}
                        aria-label="Filter active or archived inquiries"
                        className="bg-[#121318] border border-white/15 rounded-full px-3.5 py-2 text-xs text-white"
                      >
                        <option value="active">Active Leads</option>
                        <option value="archived">Archived</option>
                        <option value="all">Active + Archived</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={enqDatePreset}
                        onChange={(e) => {
                          setEnqDatePreset(e.target.value);
                          setEnqPage(1);
                        }}
                        aria-label="Filter inquiries by date"
                        className="bg-[#121318] border border-white/15 rounded-full px-3.5 py-2 text-xs text-white"
                      >
                        <option value="all">All Dates</option>
                        <option value="today">Today (IST)</option>
                        <option value="week">This Week</option>
                        <option value="month">This Month</option>
                        <option value="custom">Custom Range</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setEnqSort((s) => (s === "newest" ? "oldest" : "newest"))}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#121318] border border-white/15 text-xs text-white cursor-pointer"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5 text-[#89AACC]" />
                        {enqSort === "newest" ? "Newest First" : "Oldest First"}
                      </button>
                    </div>
                  </div>

                  {enqDatePreset === "custom" ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-neutral-400">Custom IST Range:</span>
                      <input
                        type="date"
                        value={enqDateFrom}
                        onChange={(e) => setEnqDateFrom(e.target.value)}
                        className="bg-[#121318] border border-white/15 rounded-full px-3 py-1.5 text-xs text-white"
                      />
                      <span className="text-neutral-500">to</span>
                      <input
                        type="date"
                        value={enqDateTo}
                        onChange={(e) => setEnqDateTo(e.target.value)}
                        className="bg-[#121318] border border-white/15 rounded-full px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                  ) : null}

                  {/* Bulk Selection Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <label className="inline-flex items-center gap-2 text-xs text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={pagedEnquiries.length > 0 && pagedEnquiries.every((e) => selectedEnqIds.has(String(e.id)))}
                        onChange={(ev) => {
                          if (ev.target.checked) setSelectedEnqIds(new Set(pagedEnquiries.map((e) => String(e.id))));
                          else setSelectedEnqIds(new Set());
                        }}
                        className="rounded border-white/25"
                      />
                      <span>
                        {selectedEnqIds.size > 0
                          ? `${selectedEnqIds.size} selected`
                          : `Showing ${pagedEnquiries.length} of ${filteredEnquiries.length} inquiries`}
                      </span>
                    </label>

                    {selectedEnqIds.size > 0 ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/enquiries/", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ ids: Array.from(selectedEnqIds), action: "markRead" }),
                            });
                            setSelectedEnqIds(new Set());
                            loadAll(user.role);
                          }}
                          className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                        >
                          Mark Read
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch("/api/admin/enquiries/", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                ids: Array.from(selectedEnqIds),
                                action: enqArchivedFilter === "archived" ? "unarchive" : "archive",
                              }),
                            });
                            setSelectedEnqIds(new Set());
                            loadAll(user.role);
                          }}
                          className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                        >
                          {enqArchivedFilter === "archived" ? "Restore" : "Archive"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteEnqIds(Array.from(selectedEnqIds))}
                          className="px-3 py-1 rounded-full bg-rose-500/20 text-xs text-rose-200 cursor-pointer"
                        >
                          Delete Selected
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                {confirmDeleteEnqIds && confirmDeleteEnqIds.length > 0 ? (
                  <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/35 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-sm text-rose-200">
                      Confirm permanent deletion of <strong>{confirmDeleteEnqIds.length}</strong> inquiry record(s)?
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/enquiries/?ids=${encodeURIComponent(confirmDeleteEnqIds.join(","))}`, {
                            method: "DELETE",
                          });
                          setConfirmDeleteEnqIds(null);
                          setSelectedEnqIds(new Set());
                          loadAll(user.role);
                        }}
                        className="px-4 py-1.5 rounded-full bg-rose-500 text-white font-semibold text-xs cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteEnqIds(null)}
                        className="px-4 py-1.5 rounded-full bg-white/10 text-xs text-neutral-200 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : null}

                {pagedEnquiries.length === 0 ? (
                  <div className="liquid-glass rounded-3xl p-10 text-center text-sm text-neutral-400">
                    No enquiries match your current filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pagedEnquiries.map((enq) => {
                      const id = String(enq.id);
                      const notes = (enq.notes as Array<Record<string, string>>) || [];
                      const activities = (enq.activities as Array<Record<string, string>>) || [];
                      const lead = computeLeadScore(enq);
                      const enqEmail = String(enq.email || "");
                      const enqRef = String(enq.reference_code || "");
                      const phone = [enq.phone_country_code, enq.phone_number].filter(Boolean).join(" ").trim();
                      const isImportant = Number(enq.is_important || 0) === 1;
                      const isArchived = Number(enq.is_archived || 0) === 1;
                      const showTimeline = expandedTimelineIds.has(id);
                      const matchingLogs = (crmMail?.logs || []).filter(
                        (l) =>
                          (l.recipient_email && l.recipient_email.toLowerCase() === enqEmail.toLowerCase()) ||
                          (l.subject && enqRef && l.subject.includes(enqRef))
                      );
                      const compKey = `enq-${id}`;

                      return (
                        <div key={id} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <input
                                type="checkbox"
                                checked={selectedEnqIds.has(id)}
                                onChange={() => {
                                  setSelectedEnqIds((prev) => {
                                    const next = new Set(prev);
                                    if (next.has(id)) next.delete(id);
                                    else next.add(id);
                                    return next;
                                  });
                                }}
                                aria-label={`Select inquiry ${enqRef}`}
                                className="mt-1.5 rounded border-white/25"
                              />
                              <div className="min-w-0 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[#89AACC]">
                                  <span>{enqRef}</span>
                                  <span>·</span>
                                  <span>{String(enq.kind)}</span>
                                  <span>·</span>
                                  <span>{String(enq.client_type)}</span>
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] border ${lead.cls}`}>
                                    Score: {String(enq.lead_score ?? lead.score)} ({String(enq.lead_priority || lead.label)})
                                  </span>
                                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] border ${getStatusBadgeClass(String(enq.status))}`}>
                                    {String(enq.status)}
                                  </span>
                                  {enq.duplicate_of ? (
                                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px]">
                                      Duplicate Inquiry
                                    </span>
                                  ) : null}
                                  {matchingLogs.slice(0, 2).map((ml) => (
                                    <span
                                      key={ml.id}
                                      className={`px-2 py-0.5 rounded-full text-[11px] border ${
                                        ml.status === "SENT"
                                          ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                          : "bg-amber-500/15 text-amber-300 border-amber-500/30"
                                      }`}
                                      title={ml.detail || ml.subject}
                                    >
                                      {ml.template_key === "enquiry_admin_alert" ? "Admin Mail" : "Client Mail"}: {ml.status}
                                    </span>
                                  ))}
                                </div>

                                <h3 className="text-lg sm:text-xl font-semibold text-white leading-snug">
                                  {String(enq.project_title)}
                                </h3>

                                <div className="text-xs sm:text-sm text-neutral-300 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                  <span className="font-medium text-white">
                                    {String(enq.full_name)} ({String(enq.organization_name || "Individual")})
                                  </span>
                                  <span>·</span>
                                  <a href={`mailto:${enqEmail}`} className="text-[#89AACC] font-mono-tech hover:underline">
                                    {enqEmail}
                                  </a>
                                  {phone ? (
                                    <>
                                      <span>·</span>
                                      <span className="font-mono-tech text-neutral-200">{phone}</span>
                                    </>
                                  ) : null}
                                  <span>·</span>
                                  <span>Service: {String(enq.required_service)}</span>
                                </div>

                                <div className="text-xs font-mono-tech text-neutral-400 flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-[#89AACC]" />
                                  Received: {formatIstDateTime(String(enq.received_at || enq.created_at))}
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setCustomer360Key(enqEmail)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white cursor-pointer"
                              >
                                <UserCheck className="w-3.5 h-3.5 text-[#89AACC]" /> 360° Profile
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setPrefillPortalInvite({
                                    email: enqEmail,
                                    fullName: String(enq.full_name || ""),
                                    companyName: String(enq.organization_name || ""),
                                  });
                                  setTab("portal");
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#89AACC]/15 border border-[#89AACC]/30 hover:bg-[#89AACC]/25 text-xs text-[#a8c6e5] cursor-pointer"
                              >
                                <Briefcase className="w-3.5 h-3.5" /> Invite to Portal
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setReplyComposer({
                                    key: compKey,
                                    enquiryId: id,
                                    toEmail: enqEmail,
                                    recipientName: String(enq.full_name || "Client"),
                                    subject: `Re: [${enqRef}] ${String(enq.project_title || "Your Enquiry")} — Karvion Technologies`,
                                    message: "",
                                  })
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" /> Reply
                              </button>
                              <select
                                value={String(enq.lead_priority || (lead.label === "High Priority" ? "High Priority" : lead.label === "Medium" ? "Medium Priority" : "Low Priority"))}
                                aria-label={`Override priority for ${enqRef}`}
                                onChange={async (e) => {
                                  await fetch("/api/admin/enquiries/", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id, leadPriority: e.target.value }),
                                  });
                                  loadAll(user.role);
                                }}
                                className="bg-[#121318] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                              >
                                <option value="High Priority">High Priority</option>
                                <option value="Medium Priority">Medium Priority</option>
                                <option value="Low Priority">Low Priority</option>
                              </select>
                              <label className="inline-flex items-center gap-1.5 text-[11px] text-neutral-300 cursor-pointer px-2">
                                <input
                                  type="checkbox"
                                  checked={Boolean(notifyEnqStatusMap[id])}
                                  onChange={(ev) => setNotifyEnqStatusMap((prev) => ({ ...prev, [id]: ev.target.checked }))}
                                  className="accent-[#89AACC]"
                                />
                                Notify Client
                              </label>
                              <select
                                value={String(enq.status)}
                                aria-label={`Update status for ${enqRef}`}
                                onChange={async (e) => {
                                  await fetch("/api/admin/enquiries/", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id, status: e.target.value, notifyClient: Boolean(notifyEnqStatusMap[id]) }),
                                  });
                                  loadAll(user.role);
                                }}
                                className="bg-[#121318] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                              >
                                {ENQUIRY_STATUSES.map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/enquiries/", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id, isImportant: !isImportant }),
                                  });
                                  loadAll(user.role);
                                }}
                                className={`p-2 rounded-full cursor-pointer border ${
                                  isImportant
                                    ? "bg-rose-500/20 border-rose-500/35 text-rose-300"
                                    : "bg-white/5 border-white/10 text-neutral-400 hover:text-white"
                                }`}
                                title={isImportant ? "Remove important flag" : "Mark important"}
                              >
                                <Flag className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await fetch("/api/admin/enquiries/", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id, isArchived: !isArchived }),
                                  });
                                  loadAll(user.role);
                                }}
                                className="p-2 rounded-full bg-white/5 border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
                                title={isArchived ? "Restore from archive" : "Archive inquiry"}
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteEnqIds([id])}
                                className="p-2 rounded-full bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                                title="Delete enquiry"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="text-sm text-neutral-100 leading-[1.7] whitespace-pre-wrap bg-white/[0.025] p-4 rounded-2xl border border-white/5">
                            {String(enq.project_description)}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono-tech text-neutral-400">
                            <div className="flex flex-wrap gap-4">
                              <span>Budget: {String(enq.estimated_budget || "Unspecified")}</span>
                              <span>Timeline: {String(enq.expected_timeline || "Unspecified")}</span>
                              <span>Channel: {String(enq.preferred_channel)}</span>
                              {enq.attachment_id ? (
                                <a
                                  href={`/api/admin/uploads/?id=${encodeURIComponent(String(enq.attachment_id))}`}
                                  className="inline-flex items-center gap-1 text-[#89AACC] hover:underline"
                                >
                                  <Paperclip className="w-3.5 h-3.5" />
                                  {String(enq.attachmentName || "Download Attachment")}
                                </a>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setExpandedTimelineIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(id)) next.delete(id);
                                  else next.add(id);
                                  return next;
                                });
                              }}
                              className="inline-flex items-center gap-1 text-xs text-[#89AACC] hover:text-white cursor-pointer"
                            >
                              <Activity className="w-3.5 h-3.5" />
                              {showTimeline ? "Hide" : "Show"} Timeline ({activities.length})
                            </button>
                          </div>

                          {showTimeline ? (
                            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
                              <div className="text-xs font-mono-tech uppercase tracking-wider text-[#89AACC]">
                                Activity Timeline
                              </div>
                              {activities.length === 0 ? (
                                <p className="text-xs text-neutral-500">No activity events recorded yet.</p>
                              ) : (
                                <div className="space-y-2 max-h-48 overflow-y-auto">
                                  {activities.map((act) => (
                                    <div key={act.id} className="flex flex-wrap items-center justify-between gap-2 text-xs border-b border-white/5 pb-1.5 last:border-b-0">
                                      <span className="text-neutral-200">{act.title}</span>
                                      <span className="font-mono-tech text-[11px] text-neutral-400">
                                        {formatIstDateTime(act.created_at)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ) : null}

                          {/* Inline Reply to Client via Email */}
                          {replyComposer?.key === compKey ? (
                            <div className="p-4 rounded-2xl bg-black/45 border border-[#89AACC]/30 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-xs font-mono-tech text-[#89AACC]">
                                  Sending HTML Email to {replyComposer.toEmail} (Reply-To: admin@karviontechnologies.in)
                                </div>
                                <button
                                  type="button"
                                  disabled={aiDrafting}
                                  onClick={async () => {
                                    setAiDrafting(true);
                                    try {
                                      const res = await fetch("/api/admin/ai-ops/", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({
                                          action: "draftEnquiryReply",
                                          senderName: String(enq.full_name || ""),
                                          subject: String(enq.project_title || enq.required_service || replyComposer.subject),
                                          details: String(enq.project_description || ""),
                                        }),
                                      });
                                      const d = await res.json().catch(() => null);
                                      if (res.ok && d?.ok && d.data?.message) {
                                        setReplyComposer({
                                          ...replyComposer,
                                          subject: d.data.subject || replyComposer.subject,
                                          message: d.data.message,
                                        });
                                        setStatusMsg("AI drafted engineering reply—review and send when ready.");
                                        setTimeout(() => setStatusMsg(""), 3500);
                                      }
                                    } finally {
                                      setAiDrafting(false);
                                    }
                                  }}
                                  className="px-3 py-1 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/40 text-[11px] text-[#a8c6e5] hover:text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  {aiDrafting ? "Drafting..." : "Draft Reply With AI"}
                                </button>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <label className="text-[11px] font-mono-tech uppercase text-neutral-400">
                                  Template:
                                </label>
                                <select
                                  value={replyComposer.templateMode || "crm_client_reply"}
                                  onChange={(e) =>
                                    setReplyComposer({
                                      ...replyComposer,
                                      templateMode: e.target.value as
                                        | "crm_client_reply"
                                        | "additional_info_request"
                                        | "project_communication",
                                    })
                                  }
                                  className="bg-[#121318] border border-white/20 rounded-xl px-3 py-1.5 text-xs text-white"
                                >
                                  <option value="crm_client_reply">Direct Engineering Reply</option>
                                  <option value="additional_info_request">Additional Information Request</option>
                                  <option value="project_communication">Project Communication Update</option>
                                </select>
                              </div>
                              <input
                                type="text"
                                value={replyComposer.subject}
                                onChange={(e) => setReplyComposer({ ...replyComposer, subject: e.target.value })}
                                placeholder="Subject"
                                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-sm text-white"
                              />
                              <textarea
                                rows={4}
                                value={replyComposer.message}
                                onChange={(e) => setReplyComposer({ ...replyComposer, message: e.target.value })}
                                placeholder="Write your engineering response to the client..."
                                className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white leading-relaxed"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={replySending}
                                  onClick={async () => {
                                    if (!replyComposer.message.trim()) return;
                                    setReplySending(true);
                                    setCrmMailFeedback("");
                                    try {
                                      const res = await fetch("/api/admin/enquiries/reply/", {
                                        method: "POST",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify(replyComposer),
                                      });
                                      const d = await res.json().catch(() => null);
                                      if (res.ok && d?.ok && d.data?.sent) {
                                        setCrmMailFeedback(`HTML email delivered to ${replyComposer.toEmail}!`);
                                        setReplyComposer(null);
                                        void loadAll(user.role);
                                      } else if (res.ok && d?.ok) {
                                        setCrmMailFeedback(`Email logged/not delivered (${d.data?.error || "SMTP offline"}).`);
                                        setReplyComposer(null);
                                        void loadAll(user.role);
                                      } else {
                                        setCrmMailFeedback(d?.error?.message || `Failed to send reply (HTTP ${res.status}).`);
                                      }
                                    } catch {
                                      setCrmMailFeedback("Network error sending email reply.");
                                    } finally {
                                      setReplySending(false);
                                    }
                                  }}
                                  className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
                                >
                                  {replySending ? "Sending..." : "Send HTML Email"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReplyComposer(null)}
                                  className="px-4 py-2 rounded-full bg-white/10 text-xs text-neutral-300 cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : null}

                          {/* Internal Notes */}
                          <div className="pt-3 border-t border-white/10 space-y-2">
                            {notes.map((n) => (
                              <div key={n.id} className="text-xs sm:text-sm text-neutral-200 bg-black/30 px-3.5 py-2.5 rounded-xl flex flex-wrap justify-between gap-2">
                                <div>
                                  <span className="text-[#89AACC] font-mono-tech text-xs mr-2">{n.author_email}:</span>
                                  {n.note_text}
                                </div>
                                <span className="text-[11px] font-mono-tech text-neutral-500">
                                  {formatIstShort(n.created_at)}
                                </span>
                              </div>
                            ))}
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={noteInputs[id] || ""}
                                onChange={(e) => setNoteInputs({ ...noteInputs, [id]: e.target.value })}
                                placeholder="Add private internal note..."
                                className="flex-1 bg-white/5 border border-white/15 rounded-full px-4 py-2 text-xs sm:text-sm text-white"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!noteInputs[id]?.trim()) return;
                                  await fetch("/api/admin/enquiries/", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id, noteText: noteInputs[id] }),
                                  });
                                  setNoteInputs({ ...noteInputs, [id]: "" });
                                  loadAll(user.role);
                                }}
                                className="px-4 py-2 rounded-full bg-white text-black font-semibold text-xs cursor-pointer"
                              >
                                Add Note
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {enqTotalPages > 1 ? (
                  <div className="flex items-center justify-between pt-2 text-xs text-neutral-300">
                    <button
                      type="button"
                      disabled={safeEnqPage <= 1}
                      onClick={() => setEnqPage((p) => Math.max(1, p - 1))}
                      className="px-4 py-2 rounded-full bg-white/10 disabled:opacity-40 cursor-pointer"
                    >
                      Previous
                    </button>
                    <span className="font-mono-tech tabular-nums">
                      Page {safeEnqPage} / {enqTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeEnqPage >= enqTotalPages}
                      onClick={() => setEnqPage((p) => Math.min(enqTotalPages, p + 1))}
                      className="px-4 py-2 rounded-full bg-white/10 disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                ) : null}
              </div>
            )}

            {/* Client Mail Dispatch History inside CRM */}
            {crmMail?.logs && crmMail.logs.length > 0 ? (
              <div className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3">
                <h3 className="text-sm font-semibold text-white">Recent Client Mail Dispatch History</h3>
                <div className="space-y-1.5 text-xs max-h-56 overflow-y-auto">
                  {crmMail.logs.slice(0, 15).map((l) => (
                    <div key={l.id} className="p-2.5 rounded-xl bg-white/[0.025] flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`font-mono-tech text-[11px] mr-2 px-2 py-0.5 rounded-full ${
                            l.status === "SENT"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {l.status}
                        </span>
                        <span className="text-white">{l.subject}</span>
                        <span className="text-[#89AACC] font-mono-tech ml-2">→ {l.recipient_email}</span>
                      </div>
                      <span className="text-neutral-400 font-mono-tech text-[11px]">
                        {formatIstShort(l.created_at)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* TAB 3: SUPPORT TICKETS */}
        {tab === "tickets" && (
          <SupportTicketsPanel
            initialTickets={tickets}
            onOpenCustomer360={(key) => setCustomer360Key(key)}
            onTicketsChanged={() => void refreshLiveQueues()}
          />
        )}

        {/* TAB 4: SERVICES & SEO METADATA */}
        {tab === "services" && !cms && !dashboardLoading ? (
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span>Services catalog is unavailable right now.</span>
            <button type="button" onClick={() => void loadAll(user.role)} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Retry CMS Sync
            </button>
          </div>
        ) : null}
        {tab === "services" && cms && (
          <div className="space-y-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newService.slug.trim() || !newService.title.trim()) return;
                const cleanSlug = newService.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
                await saveCms("service", {
                  slug: cleanSlug,
                  title: newService.title.trim(),
                  divisionSlug: newService.divisionSlug,
                  divisionTitle: newService.divisionTitle,
                  tagline: newService.tagline.trim() || newService.title.trim(),
                  primaryKeyword: newService.title.trim().toLowerCase(),
                  secondaryKeywords: [],
                  seoTitle: `${newService.title.trim()} | Karvion Technologies`,
                  seoDescription: newService.tagline.trim() || newService.whatItIs.trim() || newService.title.trim(),
                  whatItIs: newService.whatItIs.trim() || newService.tagline.trim(),
                  problemsSolved: ["Architectural complexity and security risks"],
                  whoNeedsIt: ["Startups", "Growing Businesses", "Enterprises"],
                  whatWeProvide: newService.whatWeProvide.trim() || newService.whatItIs.trim(),
                  capabilities: ["Architecture", "Implementation", "Verification"],
                  technologies: ["TypeScript", "Next.js", "PostgreSQL"],
                  deliverables: ["Production source code", "Deployment runbook"],
                  commonQuestions: [],
                  ctaLabel: "Discuss This Service",
                  relatedSlugs: [],
                  isFeatured: false,
                  isPublished: true,
                });
                setNewService({ slug: "", title: "", divisionSlug: "software-development", divisionTitle: "Software Development", tagline: "", whatItIs: "", whatWeProvide: "" });
              }}
              className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3"
            >
              <h2 className="text-base font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#89AACC]" /> Create New Service Page
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newService.title}
                  onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                  placeholder="Service Title"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  value={newService.slug}
                  onChange={(e) => setNewService({ ...newService, slug: e.target.value })}
                  placeholder="slug-name (e.g. cloud-waf-setup)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono-tech text-white"
                />
                <input
                  type="text"
                  value={newService.tagline}
                  onChange={(e) => setNewService({ ...newService, tagline: e.target.value })}
                  placeholder="Short tagline"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <textarea
                rows={2}
                value={newService.whatItIs}
                onChange={(e) => setNewService({ ...newService, whatItIs: e.target.value })}
                placeholder="Overview / What this service delivers..."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button type="submit" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                + Publish Service Page
              </button>
            </form>

            {cms.services.map((svc) => (
              <div key={svc.slug} className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono-tech text-[#89AACC]">/services/{svc.slug}/</div>
                    <h3 className="text-base font-semibold text-white">{svc.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveCms("service", { ...svc, isPublished: svc.isPublished === false })}
                    className={`px-3 py-1 rounded-full text-xs cursor-pointer ${
                      svc.isPublished !== false
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-neutral-700 text-neutral-300"
                    }`}
                  >
                    {svc.isPublished !== false ? "Published" : "Unpublished"}
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <input
                    type="text"
                    defaultValue={svc.seoTitle}
                    onBlur={(e) => {
                      if (e.target.value !== svc.seoTitle) saveCms("service", { ...svc, seoTitle: e.target.value });
                    }}
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    aria-label={`SEO Title for ${svc.title}`}
                  />
                  <input
                    type="text"
                    defaultValue={svc.seoDescription}
                    onBlur={(e) => {
                      if (e.target.value !== svc.seoDescription) {
                        saveCms("service", { ...svc, seoDescription: e.target.value });
                      }
                    }}
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    aria-label={`SEO Description for ${svc.title}`}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: PRODUCTS & PROJECTS */}
        {tab === "products" && !cms && !dashboardLoading ? (
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span>Products &amp; projects catalog could not be loaded.</span>
            <button type="button" onClick={() => void loadAll(user.role)} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Retry CMS Sync
            </button>
          </div>
        ) : null}
        {tab === "products" && cms && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newProduct.slug.trim() || !newProduct.name.trim()) return;
                  const cleanSlug = newProduct.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
                  await saveCms("product", {
                    slug: cleanSlug,
                    name: newProduct.name.trim(),
                    tagline: newProduct.tagline.trim() || newProduct.name.trim(),
                    status: newProduct.status,
                    overview: newProduct.overview.trim() || newProduct.tagline.trim(),
                    problemSolved: newProduct.overview.trim() || "Operational efficiency & security",
                    capabilities: ["API-first architecture", "Hardened runtime"],
                    features: ["Role-based access control", "Audit telemetry"],
                    intendedUsers: ["Engineering teams", "Businesses"],
                    techStack: ["TypeScript", "Next.js", "PostgreSQL"],
                    seoTitle: `${newProduct.name.trim()} | Karvion Technologies`,
                    seoDescription: newProduct.tagline.trim() || newProduct.overview.trim(),
                    isPublished: true,
                  });
                  setNewProduct({ slug: "", name: "", tagline: "", status: "In Development", overview: "" });
                }}
                className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3"
              >
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#89AACC]" /> Create New Product
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    placeholder="Product Name"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={newProduct.slug}
                    onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
                    placeholder="product-slug"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono-tech text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newProduct.tagline}
                    onChange={(e) => setNewProduct({ ...newProduct, tagline: e.target.value })}
                    placeholder="Tagline"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <select
                    value={newProduct.status}
                    onChange={(e) => setNewProduct({ ...newProduct, status: e.target.value as ProductStatus })}
                    className="bg-[#141414] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  >
                    {PRODUCT_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={newProduct.overview}
                  onChange={(e) => setNewProduct({ ...newProduct, overview: e.target.value })}
                  placeholder="Product overview..."
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button type="submit" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                  + Add Product
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newProject.slug.trim() || !newProject.title.trim()) return;
                  const cleanSlug = newProject.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
                  await saveCms("project", {
                    slug: cleanSlug,
                    title: newProject.title.trim(),
                    subtitle: newProject.subtitle.trim() || newProject.title.trim(),
                    category: newProject.category,
                    designation: "Verified Engineering Build",
                    status: "Active",
                    description: newProject.description.trim() || newProject.subtitle.trim(),
                    problemStatement: newProject.problemStatement.trim() || newProject.description.trim(),
                    solutionProvided: newProject.solutionProvided.trim() || newProject.description.trim(),
                    features: ["Hardened architecture", "Automated verification"],
                    technologies: ["TypeScript", "Next.js", "PostgreSQL", "Docker"],
                    imageUrl: "/images/projects/cloud-devops.svg",
                    caseStudySections: [
                      {
                        heading: "Architecture Summary",
                        body: newProject.solutionProvided.trim() || newProject.description.trim(),
                      },
                    ],
                    clientName: newProject.clientName.trim() || undefined,
                    resultsSummary: newProject.resultsSummary.trim() || undefined,
                    completionDate: newProject.completionDate.trim() || undefined,
                    screenshots: newProject.screenshots
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                    isFeatured: false,
                    isPublished: true,
                  });
                  setNewProject({
                    slug: "",
                    title: "",
                    subtitle: "",
                    category: "Cloud & Infrastructure",
                    description: "",
                    problemStatement: "",
                    solutionProvided: "",
                    clientName: "",
                    resultsSummary: "",
                    completionDate: "",
                    screenshots: "",
                  });
                }}
                className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-3"
              >
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#89AACC]" /> Create New Project / Case Study
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    placeholder="Project Title"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    value={newProject.slug}
                    onChange={(e) => setNewProject({ ...newProject, slug: e.target.value })}
                    placeholder="project-slug"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono-tech text-white"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newProject.subtitle}
                    onChange={(e) => setNewProject({ ...newProject, subtitle: e.target.value })}
                    placeholder="Subtitle"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={newProject.category}
                    onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                    placeholder="Category"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  placeholder="Description & engineered solution..."
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={newProject.clientName}
                    onChange={(e) => setNewProject({ ...newProject, clientName: e.target.value })}
                    placeholder="Authorized Client Name (optional)"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={newProject.completionDate}
                    onChange={(e) => setNewProject({ ...newProject, completionDate: e.target.value })}
                    placeholder="Completion Date (e.g. Q4 2025)"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={newProject.screenshots}
                    onChange={(e) => setNewProject({ ...newProject, screenshots: e.target.value })}
                    placeholder="Screenshot URLs (comma-separated)"
                    className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={newProject.resultsSummary}
                  onChange={(e) => setNewProject({ ...newProject, resultsSummary: e.target.value })}
                  placeholder="Measured Results Summary (e.g. Reduced p95 latency by 42%)"
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button type="submit" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                  + Publish Project
                </button>
              </form>
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Proprietary Products</h2>
              {cms.products.map((prod) => (
                <div key={prod.slug} className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-white">{prod.name}</div>
                    <div className="text-xs text-neutral-400">{prod.tagline}</div>
                  </div>
                  <select
                    value={prod.status}
                    onChange={(e) => saveCms("product", { ...prod, status: e.target.value as ProductStatus })}
                    className="bg-[#141414] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                  >
                    {PRODUCT_STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Projects &amp; Case Studies</h2>
              {cms.projects.map((proj) => (
                <div key={proj.slug} className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-semibold text-white">{proj.title}</div>
                    <div className="text-xs text-neutral-400">{proj.category} · {proj.designation}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveCms("project", { ...proj, isPublished: !proj.isPublished })}
                    className={`px-3 py-1 rounded-full text-xs cursor-pointer ${
                      proj.isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-neutral-700 text-neutral-300"
                    }`}
                  >
                    {proj.isPublished ? "Published" : "Hidden"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: BLOG & FAQS */}
        {tab === "content" && !cms && !dashboardLoading ? (
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span>Blog, FAQ &amp; testimonials data could not be loaded.</span>
            <button type="button" onClick={() => void loadAll(user.role)} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Retry CMS Sync
            </button>
          </div>
        ) : null}
        {tab === "content" && cms && (
          <div className="space-y-8">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newPost.slug.trim() || !newPost.title.trim()) return;
                const cleanSlug = newPost.slug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-");
                const today = new Date().toISOString().slice(0, 10);
                await saveCms("blog", {
                  slug: cleanSlug,
                  title: newPost.title.trim(),
                  subtitle: newPost.subtitle.trim() || newPost.title.trim(),
                  excerpt: newPost.excerpt.trim() || newPost.body.trim().slice(0, 160),
                  category: newPost.category,
                  contentType: "Technical Guide",
                  tags: [newPost.category],
                  authorName: user.fullName || "Karvion Engineering",
                  authorRole: "Engineering Team",
                  readingTime: "4 min read",
                  publishedAt: today,
                  updatedAt: today,
                  status: "Published",
                  isFeatured: false,
                  relatedServiceSlugs: [],
                  sections: [
                    {
                      heading: "Overview",
                      paragraphs: newPost.body
                        .split(/\n\n+/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    },
                  ],
                  seoTitle: `${newPost.title.trim()} | Karvion Technologies`,
                  seoDescription: newPost.excerpt.trim() || newPost.title.trim(),
                }, { notifySubscribers: newPost.notifySubscribers });
                setNewPost({ slug: "", title: "", subtitle: "", category: "Cybersecurity", excerpt: "", body: "", notifySubscribers: true });
              }}
              className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#89AACC]" /> Publish New Blog Article
                </h2>
                <button
                  type="button"
                  disabled={aiDrafting}
                  onClick={async () => {
                    setAiDrafting(true);
                    try {
                      const res = await fetch("/api/admin/ai-ops/", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "draftBlogMeta",
                          subject: newPost.title.trim() || newPost.excerpt.trim() || `${newPost.category} Engineering Guide`,
                          category: newPost.category,
                        }),
                      });
                      const d = await res.json().catch(() => null);
                      if (res.ok && d?.ok && d.data) {
                        setNewPost((prev) => ({
                          ...prev,
                          title: d.data.title || prev.title,
                          slug: d.data.slug || prev.slug,
                          excerpt: d.data.excerpt || prev.excerpt,
                          body: d.data.body || prev.body,
                        }));
                        setStatusMsg("AI drafted SEO title, slug, summary & outline.");
                        setTimeout(() => setStatusMsg(""), 3500);
                      }
                    } finally {
                      setAiDrafting(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#4E85BF]/20 border border-[#89AACC]/40 text-xs text-[#a8c6e5] hover:text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {aiDrafting ? "Drafting..." : "AI Draft Title, SEO & Outline"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  placeholder="Article Title"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  value={newPost.slug}
                  onChange={(e) => setNewPost({ ...newPost, slug: e.target.value })}
                  placeholder="article-url-slug"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs font-mono-tech text-white"
                />
                <input
                  type="text"
                  value={newPost.category}
                  onChange={(e) => setNewPost({ ...newPost, category: e.target.value })}
                  placeholder="Category (e.g. Cybersecurity)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>
              <input
                type="text"
                value={newPost.excerpt}
                onChange={(e) => setNewPost({ ...newPost, excerpt: e.target.value })}
                placeholder="Short excerpt / meta summary..."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <textarea
                rows={3}
                value={newPost.body}
                onChange={(e) => setNewPost({ ...newPost, body: e.target.value })}
                placeholder="Article body paragraphs (separate paragraphs with blank line)..."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <label className="flex items-center gap-2 text-xs text-neutral-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newPost.notifySubscribers}
                  onChange={(e) => setNewPost({ ...newPost, notifySubscribers: e.target.checked })}
                  className="accent-[#89AACC]"
                />
                Notify confirmed subscribers immediately via email upon publishing
              </label>
              <button type="submit" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                + Publish Article
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Blog Articles</h2>
              {cms.posts.map((post) => (
                <div key={post.slug} className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono-tech text-[#89AACC]">{post.category} · {post.publishedAt}</div>
                    <div className="font-semibold text-white">{post.title}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {post.status === "Published" ? (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await fetch("/api/admin/newsletter/", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ action: "broadcastBlog", slug: post.slug }),
                          });
                          const json = await res.json().catch(() => null);
                          if (res.ok && json?.ok) {
                            const n = json.data || {};
                            setStatusMsg(
                              n.skippedReason
                                ? `Article alert skipped (${n.skippedReason}). Open Subscribers & Alerts to force resend.`
                                : `Dispatched blog email to ${n.sentCount ?? 0} subscribers.`
                            );
                          } else {
                            setStatusMsg(json?.error?.message || "Failed to send blog notification.");
                          }
                          setTimeout(() => setStatusMsg(""), 4000);
                        }}
                        className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 hover:border-[#89AACC]/60 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3 h-3 text-[#89AACC]" />
                        Email Subscribers
                      </button>
                    ) : null}
                    <select
                      aria-label={`Publication status for ${post.title}`}
                      value={post.status}
                      onChange={(e) => saveCms("blog", { ...post, status: e.target.value })}
                      className="bg-[#141414] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                      <option value="Scheduled">Scheduled</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#89AACC]" /> Manage FAQs ({cms.faqs.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newFaq.category}
                  onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                  placeholder="Category"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  placeholder="New Question"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white md:col-span-2"
                />
              </div>
              <textarea
                rows={2}
                value={newFaq.answer}
                onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                placeholder="Answer..."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newFaq.question.trim() || !newFaq.answer.trim()) return;
                  saveCms("faq", {
                    id: "",
                    ...newFaq,
                    displayOrder: cms.faqs.length + 1,
                    isPublished: true,
                  });
                  setNewFaq({ category: "General", question: "", answer: "" });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>

              <div className="space-y-2 pt-3 max-h-72 overflow-y-auto">
                {cms.faqs.map((f) => (
                  <div key={f.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.025] text-xs">
                    <span className="text-neutral-200 truncate">{f.question}</span>
                    <button
                      type="button"
                      onClick={() => saveCms("deleteFaq", null, { id: f.id })}
                      className="text-red-300 hover:text-red-200 cursor-pointer shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Verified Client Testimonials Manager */}
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#89AACC]" /> Verified Client Testimonials ({(cms.testimonials || []).length})
                </h2>
                <span className="text-[11px] font-mono-tech text-neutral-400">
                  Public site shows entries with Permission + Verified + Published
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newTestimonial.clientName}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, clientName: e.target.value })}
                  placeholder="Client Full Name *"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newTestimonial.role}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, role: e.target.value })}
                  placeholder="Role (e.g. Founder, CTO)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newTestimonial.organization}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, organization: e.target.value })}
                  placeholder="Company / Organization"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newTestimonial.projectCategory}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, projectCategory: e.target.value })}
                  placeholder="Project Category"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
              </div>

              <textarea
                rows={3}
                value={newTestimonial.feedback}
                onChange={(e) => setNewTestimonial({ ...newTestimonial, feedback: e.target.value })}
                placeholder="Authentic client feedback quote..."
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="url"
                  value={newTestimonial.avatarUrl}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, avatarUrl: e.target.value })}
                  placeholder="Authorized Photo / Logo URL (optional)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="url"
                  value={newTestimonial.externalReviewUrl}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, externalReviewUrl: e.target.value })}
                  placeholder="External Review Link (optional)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <select
                  value={newTestimonial.approvalStatus}
                  onChange={(e) => setNewTestimonial({ ...newTestimonial, approvalStatus: e.target.value as "Pending" | "Approved" | "Rejected" })}
                  aria-label="Testimonial approval status"
                  className="bg-[#121318] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending Review</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs text-neutral-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTestimonial.hasPermission}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, hasPermission: e.target.checked })}
                    className="accent-[#89AACC]"
                  />
                  Written Permission
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTestimonial.isVerified}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, isVerified: e.target.checked })}
                    className="accent-[#89AACC]"
                  />
                  Verified Engagement
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTestimonial.isPublished}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, isPublished: e.target.checked })}
                    className="accent-[#89AACC]"
                  />
                  Publish Live
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newTestimonial.isFeatured}
                    onChange={(e) => setNewTestimonial({ ...newTestimonial, isFeatured: e.target.checked })}
                    className="accent-[#89AACC]"
                  />
                  Featured on Trust Center
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!newTestimonial.clientName.trim() || !newTestimonial.feedback.trim()) return;
                  saveCms("testimonial", {
                    id: "",
                    ...newTestimonial,
                    avatarUrl: newTestimonial.avatarUrl.trim() || undefined,
                    externalReviewUrl: newTestimonial.externalReviewUrl.trim() || undefined,
                  });
                  setNewTestimonial({
                    clientName: "",
                    organization: "",
                    role: "",
                    projectCategory: "Custom Software",
                    feedback: "",
                    avatarUrl: "",
                    externalReviewUrl: "",
                    approvalStatus: "Approved",
                    isFeatured: false,
                    hasPermission: true,
                    isVerified: true,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Verified Testimonial
              </button>

              <div className="space-y-2 pt-3 max-h-72 overflow-y-auto">
                {(cms.testimonials || []).map((t) => (
                  <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.025] text-xs">
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-white truncate">
                        {t.clientName} — {t.role} · {t.organization}
                        <span className="ml-2 text-[10px] font-mono-tech text-[#89AACC]">
                          [{t.approvalStatus || (t.isPublished ? "Approved" : "Pending")}]
                        </span>
                      </div>
                      <p className="text-neutral-400 truncate mt-0.5">{t.feedback}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => saveCms("testimonial", { ...t, approvalStatus: "Approved", isPublished: true })}
                        className="px-2.5 py-1 rounded-full border border-emerald-500/30 text-emerald-300 text-[11px] cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCms("testimonial", { ...t, approvalStatus: "Rejected", isPublished: false })}
                        className="px-2.5 py-1 rounded-full border border-amber-500/30 text-amber-300 text-[11px] cursor-pointer"
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCms("testimonial", { ...t, isFeatured: !t.isFeatured })}
                        className={`px-2.5 py-1 rounded-full border text-[11px] cursor-pointer ${
                          t.isFeatured ? "border-[#89AACC]/50 text-[#a8c6e5] bg-[#89AACC]/15" : "border-white/15 text-neutral-300"
                        }`}
                      >
                        {t.isFeatured ? "Featured" : "Feature"}
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCms("testimonial", { ...t, isPublished: !t.isPublished })}
                        className={`px-2.5 py-1 rounded-full border text-[11px] cursor-pointer ${
                          t.isPublished && t.isVerified && t.hasPermission
                            ? "border-emerald-500/40 text-emerald-300 bg-emerald-500/10"
                            : "border-white/15 text-neutral-300"
                        }`}
                      >
                        {t.isPublished ? "Published" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => saveCms("deleteTestimonial", null, { id: t.id })}
                        className="text-red-300 hover:text-red-200 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3B: REAL-TIME ANNOUNCEMENTS */}
        {tab === "announcements" && (
          <AdminAnnouncementsPanel
            announcements={announcements}
            onChanged={setAnnouncements}
            onNotify={(msg) => {
              setStatusMsg(msg);
              setTimeout(() => setStatusMsg(""), 3500);
            }}
          />
        )}

        {/* TAB 3B-2: SUBSCRIBERS & INSTANT BROADCASTS */}
        {tab === "newsletter" && (
          <AdminNewsletterPanel
            onStatusMessage={(msg) => {
              setStatusMsg(msg);
              setTimeout(() => setStatusMsg(""), 4000);
            }}
          />
        )}

        {/* TAB 3B-3: KARVION SMART POPUP STUDIO */}
        {tab === "popups" && (
          <AdminPopupStudioPanel
            onStatusMessage={(msg) => {
              setStatusMsg(msg);
              setTimeout(() => setStatusMsg(""), 4000);
            }}
          />
        )}

        {/* TAB 3B-4: KARVION AI CONTROL CENTER & KNOWLEDGE BASE */}
        {tab === "ai_control" && (
          <AdminAiControlPanel
            onStatusMessage={(msg) => {
              setStatusMsg(msg);
              setTimeout(() => setStatusMsg(""), 4000);
            }}
          />
        )}

        {/* TAB 3C: CLIENT PORTAL & DELIVERY ECOSYSTEM */}
        {tab === "portal" && (
          <AdminPortalEcosystemPanel
            prefillInvite={prefillPortalInvite}
            onNotify={(msg) => {
              setStatusMsg(msg);
              setTimeout(() => setStatusMsg(""), 3500);
            }}
          />
        )}

        {/* TAB 7: AUTOMATED SEO AUDIT & KEYWORDS */}
        {tab === "seo" && !cms && !dashboardLoading ? (
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span>SEO audit &amp; keywords data could not be loaded.</span>
            <button type="button" onClick={() => void loadAll(user.role)} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Retry CMS Sync
            </button>
          </div>
        ) : null}
        {tab === "seo" && cms && (
          <div className="space-y-8">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Digital Authority &amp; Search Infrastructure Status</h2>
                  <p className="text-xs text-neutral-400">
                    Live crawlability endpoints, Knowledge Graph schema coverage, and webmaster verification readiness.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-[#89AACC] hover:text-white font-mono-tech"
                  >
                    /sitemap.xml ↗
                  </a>
                  <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-[#89AACC] hover:text-white font-mono-tech"
                  >
                    /robots.txt ↗
                  </a>
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-[#89AACC] hover:text-white font-mono-tech"
                  >
                    /llms.txt ↗
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] font-mono-tech uppercase text-neutral-400">Canonical Origin</div>
                  <div className="font-mono-tech text-[#89AACC] truncate">https://www.karviontechnologies.in/</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] font-mono-tech uppercase text-neutral-400">Indexed Catalog Items</div>
                  <div className="text-white font-semibold">
                    {cms.services.filter((s) => s.isPublished !== false).length} Services ·{" "}
                    {cms.products.filter((p) => p.isPublished).length} Products ·{" "}
                    {cms.projects.filter((p) => p.isPublished).length} Projects ·{" "}
                    {cms.posts.filter((b) => b.status === "Published").length} Articles
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] font-mono-tech uppercase text-neutral-400">Knowledge Graph</div>
                  <div className="text-emerald-300 font-medium">
                    Organization · Person (Arjun Kahar) · WebSite · Service · BlogPosting
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] font-mono-tech uppercase text-neutral-400">Webmaster Verification</div>
                  <div className="text-neutral-200 font-mono-tech">
                    GSC: {cms.config.googleVerification ? "Set" : "Pending"} · Bing:{" "}
                    {cms.config.bingVerification ? "Set" : "Pending"} · Yandex:{" "}
                    {cms.config.yandexVerification ? "Set" : "Pending"}
                  </div>
                </div>
              </div>
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Automated SEO Health Auditor</h2>
                  <p className="text-xs text-neutral-400">
                    Scans titles, descriptions, keyword cannibalization, visuals, and Search Console/Bing verification.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => saveCms("pingIndexNow", {})}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-neutral-200 hover:text-white hover:border-[#89AACC]/60 font-semibold text-xs cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-[#89AACC]" /> Ping IndexNow
                  </button>
                  <button
                    type="button"
                    onClick={() => saveCms("runSeoAudit", {})}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" /> Run Automated SEO Audit
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {cms.auditIssues.length === 0 ? (
                  <p className="text-xs text-neutral-400">No audit issues recorded. Run an audit to inspect live catalog health.</p>
                ) : (
                  cms.auditIssues.map((iss) => (
                    <div key={iss.id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-start gap-3">
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          iss.severity === "Critical"
                            ? "text-red-400"
                            : iss.severity === "High"
                              ? "text-amber-400"
                              : "text-[#89AACC]"
                        }`}
                      />
                      <div className="text-xs space-y-1">
                        <div className="font-semibold text-white">
                          [{iss.severity}] {iss.issue_type} — <span className="font-mono-tech text-[#89AACC]">{iss.affected_url}</span>
                        </div>
                        <p className="text-neutral-300">{iss.description}</p>
                        <p className="text-neutral-400">Fix: {iss.recommendation}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold">Keyword-to-Page Mapping Database</h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  type="text"
                  value={newKw.keyword}
                  onChange={(e) => setNewKw({ ...newKw, keyword: e.target.value })}
                  placeholder="Keyword cluster"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  value={newKw.targetUrl}
                  onChange={(e) => setNewKw({ ...newKw, targetUrl: e.target.value })}
                  placeholder="/services/..."
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <select
                  value={newKw.intent}
                  onChange={(e) => setNewKw({ ...newKw, intent: e.target.value })}
                  className="bg-[#141414] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Commercial investigation">Commercial investigation</option>
                  <option value="Transactional">Transactional</option>
                  <option value="Informational">Informational</option>
                  <option value="Navigational">Navigational</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (!newKw.keyword.trim()) return;
                    saveCms("keyword", {
                      id: "",
                      ...newKw,
                      market: "Global",
                      monthlyVolume: null,
                      difficulty: null,
                      competition: "Not sourced",
                      currentRanking: null,
                      impressions: null,
                      clicks: null,
                      conversionValue: "Organic Lead",
                      lastReviewedDate: new Date().toISOString().slice(0, 10),
                      dataSource: "Admin Manual Entry",
                    });
                    setNewKw({ ...newKw, keyword: "" });
                  }}
                  className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs cursor-pointer"
                >
                  + Map Keyword
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-neutral-400 border-b border-white/10">
                    <tr>
                      <th className="py-2 pr-4">Keyword</th>
                      <th className="py-2 pr-4">Intent</th>
                      <th className="py-2 pr-4">Target URL</th>
                      <th className="py-2">Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cms.keywords.map((k) => (
                      <tr key={k.id} className="border-b border-white/5">
                        <td className="py-2 pr-4 text-white">{k.keyword}</td>
                        <td className="py-2 pr-4 text-neutral-400">{k.intent}</td>
                        <td className="py-2 pr-4 font-mono-tech text-[#89AACC]">{k.targetUrl}</td>
                        <td className="py-2">{k.priority}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: BUSINESS CONFIG & EMAIL LOGS */}
        {tab === "config" && !cms && !dashboardLoading ? (
          <div className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span>Business &amp; security settings could not be loaded.</span>
            <button type="button" onClick={() => void loadAll(user.role)} className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
              Retry CMS Sync
            </button>
          </div>
        ) : null}
        {tab === "config" && cms && (
          <div className="space-y-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCms("siteConfig", cms.config);
              }}
              className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4"
            >
              <h2 className="text-lg font-semibold">Business &amp; Search Console Configuration</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Company Name</label>
                  <input
                    type="text"
                    value={cms.config.companyName}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, companyName: e.target.value } })}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Official Business Email</label>
                  <input
                    type="email"
                    value={cms.config.officialEmail}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, officialEmail: e.target.value } })}
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Google Site Verification Token</label>
                  <input
                    type="text"
                    value={cms.config.googleVerification}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, googleVerification: e.target.value } })}
                    placeholder="google-site-verification content token"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Bing Webmaster Token</label>
                  <input
                    type="text"
                    value={cms.config.bingVerification}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, bingVerification: e.target.value } })}
                    placeholder="msvalidate.01 token"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">Yandex Webmaster Token</label>
                  <input
                    type="text"
                    value={cms.config.yandexVerification || ""}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, yandexVerification: e.target.value } })}
                    placeholder="yandex-verification content token"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">LinkedIn URL</label>
                  <input
                    type="text"
                    value={cms.config.socialLinks.linkedin}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        config: { ...cms.config, socialLinks: { ...cms.config.socialLinks, linkedin: e.target.value } },
                      })
                    }
                    placeholder="https://www.linkedin.com/company/..."
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                    Announcement Banner Text
                  </label>
                  <input
                    type="text"
                    value={cms.config.announcementText}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, announcementText: e.target.value } })}
                    placeholder="Optional top-bar announcement message"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">
                    Announcement Target Path
                  </label>
                  <input
                    type="text"
                    value={cms.config.announcementHref}
                    onChange={(e) => setCms({ ...cms, config: { ...cms.config, announcementHref: e.target.value } })}
                    placeholder="/contact/"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-neutral-200 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(cms.config.maintenanceMode)}
                  onChange={(e) => setCms({ ...cms, config: { ...cms.config, maintenanceMode: e.target.checked } })}
                  className="rounded border-white/20"
                />
                <span>
                  Enable Public Maintenance Mode <span className="text-neutral-400">(keeps this private admin console accessible)</span>
                </span>
              </label>

              <button type="submit" className="px-6 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                Save Configuration
              </button>
            </form>

            {/* Two-Factor Authentication (TOTP MFA) & Audit Logs */}
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#89AACC]" /> Two-Factor Authentication (TOTP MFA)
                  </h2>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Protect admin sign-ins using any RFC 6238 authenticator app (Google Authenticator, 1Password, Aegis).
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-mono-tech ${
                    user.totpEnabled
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  }`}
                >
                  {user.totpEnabled ? "MFA Enabled" : "MFA Not Enabled"}
                </span>
              </div>

              {mfaFeedback ? (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#89AACC]">
                  {mfaFeedback}
                </div>
              ) : null}

              {!user.totpEnabled ? (
                <div className="space-y-3">
                  {!mfaSetup ? (
                    <button
                      type="button"
                      onClick={async () => {
                        setMfaFeedback("");
                        const res = await fetch("/api/admin/auth/mfa/", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "setup" }),
                        });
                        const d = await res.json().catch(() => null);
                        if (res.ok && d?.ok) setMfaSetup(d.data);
                        else setMfaFeedback(d?.error?.message || "Could not start MFA setup.");
                      }}
                      className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                    >
                      Generate TOTP Secret
                    </button>
                  ) : (
                    <div className="p-4 rounded-2xl bg-black/50 border border-white/15 space-y-3 text-xs">
                      <div>
                        <span className="text-neutral-400 block mb-1">Manual Secret Key (Base32):</span>
                        <code className="block p-2.5 rounded-xl bg-black/80 border border-white/10 font-mono-tech text-[#89AACC] select-all">
                          {mfaSetup.secret}
                        </code>
                      </div>
                      <div>
                        <span className="text-neutral-400 block mb-1">OTPAuth URI:</span>
                        <code className="block p-2.5 rounded-xl bg-black/80 border border-white/10 font-mono-tech text-[11px] text-neutral-300 break-all select-all">
                          {mfaSetup.otpauthUri}
                        </code>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <input
                          type="text"
                          inputMode="numeric"
                          value={mfaVerifyCode}
                          onChange={(e) => setMfaVerifyCode(e.target.value)}
                          placeholder="Enter 6-digit verification code"
                          className="bg-white/5 border border-white/15 rounded-full px-4 py-2 text-xs font-mono-tech text-white"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/admin/auth/mfa/", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "enable", code: mfaVerifyCode }),
                            });
                            const d = await res.json().catch(() => null);
                            if (res.ok && d?.ok) {
                              setUser({ ...user, totpEnabled: true });
                              setMfaSetup(null);
                              setMfaVerifyCode("");
                              setMfaFeedback("TOTP MFA enabled for this administrator account.");
                              void loadAll(user.role);
                            } else {
                              setMfaFeedback(d?.error?.message || "Verification failed.");
                            }
                          }}
                          className="px-5 py-2 rounded-full bg-emerald-500 text-black font-semibold text-xs cursor-pointer"
                        >
                          Verify &amp; Enable MFA
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="password"
                    value={mfaDisablePass}
                    onChange={(e) => setMfaDisablePass(e.target.value)}
                    placeholder="Confirm admin password to disable MFA"
                    className="bg-white/5 border border-white/15 rounded-full px-4 py-2 text-xs text-white min-w-[240px]"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch("/api/admin/auth/mfa/", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "disable", password: mfaDisablePass }),
                      });
                      const d = await res.json().catch(() => null);
                      if (res.ok && d?.ok) {
                        setUser({ ...user, totpEnabled: false });
                        setMfaDisablePass("");
                        setMfaFeedback("TOTP MFA disabled.");
                        void loadAll(user.role);
                      } else {
                        setMfaFeedback(d?.error?.message || "Could not disable MFA.");
                      }
                    }}
                    className="px-4 py-2 rounded-full bg-red-500/20 border border-red-500/35 text-red-300 text-xs cursor-pointer"
                  >
                    Disable MFA
                  </button>
                </div>
              )}

              {cms.auditLogs && cms.auditLogs.length > 0 ? (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <div className="text-xs font-mono-tech uppercase text-neutral-400">
                    Recent Security &amp; Admin Audit Logs
                  </div>
                  <div className="space-y-1.5 max-h-56 overflow-y-auto text-xs">
                    {cms.auditLogs.map((log) => (
                      <div key={log.id} className="p-2.5 rounded-xl bg-white/[0.025] flex flex-wrap justify-between gap-2">
                        <div>
                          <span className="font-mono-tech text-[#89AACC] mr-2">[{log.action}]</span>
                          <span className="text-neutral-200">{log.entity_type}</span>
                          {log.entity_id ? <span className="text-neutral-400 ml-1">({log.entity_id})</span> : null}
                        </div>
                        <span className="text-neutral-400 font-mono-tech tabular-nums">
                          {formatIstDateTime(log.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold">Team Accounts &amp; RBAC Management</h2>
              <p className="text-xs text-neutral-400">
                Manage Administrator, Editor, and Client Portal user accounts. Only SUPER_ADMIN and ADMIN roles can create or toggle accounts.
              </p>
              {userFeedback ? (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#89AACC]">{userFeedback}</div>
              ) : null}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setUserFeedback("");
                  const res = await fetch("/api/admin/users/", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newUser),
                  });
                  const d = await res.json().catch(() => null);
                  if (res.ok && d?.ok) {
                    setNewUser({ email: "", fullName: "", password: "", role: "EDITOR" });
                    setUserFeedback("Account created.");
                    void loadAll(user.role);
                  } else {
                    setUserFeedback(d?.error?.message || "Could not create account.");
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-5 gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  placeholder="Full Name"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="user@karviontechnologies.in"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Password (min 8 chars)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="bg-[#141414] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="EDITOR">EDITOR</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="CLIENT">CLIENT (Portal)</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-xl accent-gradient text-black font-semibold text-xs cursor-pointer">
                  + Create User
                </button>
              </form>

              <div className="space-y-2 text-xs max-h-60 overflow-y-auto">
                {teamUsers.map((u) => (
                  <div key={u.id} className="p-3 rounded-xl bg-white/[0.025] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-white">{u.full_name}</span>
                      <span className="text-neutral-400 ml-2">{u.email}</span>
                      <span className="ml-2 px-2 py-0.5 rounded-full bg-[#89AACC]/15 text-[#89AACC] font-mono-tech text-[10px]">
                        {u.role}
                      </span>
                      {u.totp_enabled === 1 ? (
                        <span className="ml-1.5 text-[10px] font-mono-tech text-emerald-300">MFA</span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      disabled={u.email === user.email}
                      onClick={async () => {
                        await fetch("/api/admin/users/", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ userId: u.id, isActive: u.is_active !== 1 }),
                        });
                        void loadAll(user.role);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] cursor-pointer disabled:opacity-40 ${
                        u.is_active === 1
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {u.is_active === 1 ? "Active" : "Disabled"}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold">Change Admin Password &amp; Rotate Sessions</h2>
              <p className="text-xs text-neutral-400">
                Requires your current password and a strong replacement (10+ characters with uppercase, lowercase, and a digit). Changing your password immediately invalidates all other active sessions.
              </p>
              {pwdFeedback ? (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#89AACC]">{pwdFeedback}</div>
              ) : null}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setPwdFeedback("");
                  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
                    setPwdFeedback("New password and confirmation do not match.");
                    return;
                  }
                  setPwdSaving(true);
                  try {
                    const res = await fetch("/api/admin/auth/password/", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        currentPassword: pwdForm.currentPassword,
                        newPassword: pwdForm.newPassword,
                      }),
                    });
                    const d = await res.json().catch(() => null);
                    if (res.ok && d?.ok) {
                      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                      setPwdFeedback("Password updated and all prior sessions rotated.");
                      void loadAll(user.role);
                    } else {
                      setPwdFeedback(d?.error?.message || "Could not update password.");
                    }
                  } finally {
                    setPwdSaving(false);
                  }
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2.5"
              >
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  placeholder="Current password"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  placeholder="New password (10+ mixed)"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <input
                  type="password"
                  required
                  minLength={10}
                  autoComplete="new-password"
                  value={pwdForm.confirmPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                  placeholder="Confirm new password"
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  disabled={pwdSaving}
                  className="px-4 py-2 rounded-xl accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
                >
                  {pwdSaving ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <h2 className="text-lg font-semibold">External Integration Setup Checklist (Zero-Cost First)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { name: "SMTP Transactional Email", env: "Mail server host, user & credentials in .env", status: smtpStatus?.configured ? "Configured" : "Logged to DB until mail credentials set", cost: "Free w/ existing mailbox" },
                  { name: "Google Search Console", env: "Verification token in Business Config or env", status: cms.config.googleVerification ? "Token Configured" : "Awaiting Verification Token", cost: "Free" },
                  { name: "Bing Webmaster Tools", env: "Google Search Console Import or Bing token", status: cms.config.bingVerification ? "Token Configured" : "Import via GSC + Sitemap", cost: "Free" },
                  { name: "Yandex Webmaster", env: "Verification token in Business Config or env", status: cms.config.yandexVerification ? "Token Configured" : "Awaiting Verification Token", cost: "Free" },
                  { name: "Paid LLM Assistant Upgrade", env: "Disabled (Rule/FAQ Zero-Cost Mode Active)", status: "Requires Explicit Approval", cost: "Optional Paid API" },
                ].map((item) => (
                  <div key={item.name} className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                    <div className="flex justify-between font-semibold text-white">
                      <span>{item.name}</span>
                      <span className="text-[#89AACC] font-mono-tech text-[10px]">{item.cost}</span>
                    </div>
                    <div className="text-neutral-400">Requires: <span className="font-mono-tech text-neutral-300">{item.env}</span></div>
                    <div className="text-amber-300 text-[11px]">Status: {item.status}</div>
                  </div>
                ))}
              </div>
            </div>

            <AdminEmailPreviewPanel
              smtpStatus={smtpStatus}
              emailLogs={cms.emailLogs}
              onReload={() => loadAll(user.role)}
            />
          </div>
        )}
        </motion.div>
      </main>

      <Customer360Drawer
        customerKey={customer360Key}
        onClose={() => setCustomer360Key(null)}
        onDataChanged={() => loadAll(user.role)}
      />
    </div>
  );
}
