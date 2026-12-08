"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Download,
  FileText,
  Globe,
  HelpCircle,
  Inbox,
  LifeBuoy,
  Lock,
  LogOut,
  Play,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
} from "lucide-react";
import type {
  BlogPost,
  EnquiryStatus,
  FaqItem,
  KeywordEntry,
  ProductItem,
  ProductStatus,
  ProjectItem,
  ServiceItem,
  SiteConfig,
} from "@/lib/types";

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  "New",
  "Under Review",
  "Contacted",
  "Discussion",
  "Proposal Sent",
  "Negotiation",
  "Approved",
  "Rejected",
  "Completed",
];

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

type TabKey = "overview" | "enquiries" | "tickets" | "services" | "products" | "content" | "seo" | "config";

export function AdminDashboardClient() {
  const [user, setUser] = useState<{ email: string; fullName: string; role: string } | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [tab, setTab] = useState<TabKey>("overview");
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);
  const [enquiries, setEnquiries] = useState<Array<Record<string, unknown>>>([]);
  const [tickets, setTickets] = useState<Array<Record<string, unknown>>>([]);
  const [cms, setCms] = useState<{
    config: SiteConfig;
    services: ServiceItem[];
    products: ProductItem[];
    projects: ProjectItem[];
    posts: BlogPost[];
    faqs: FaqItem[];
    keywords: KeywordEntry[];
    auditIssues: Array<Record<string, string>>;
    emailLogs: Array<Record<string, string>>;
  } | null>(null);

  const [statusMsg, setStatusMsg] = useState("");
  const [enqFilter, setEnqFilter] = useState("All");
  const [enqSearch, setEnqSearch] = useState("");
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({});
  const [newFaq, setNewFaq] = useState({ category: "General", question: "", answer: "" });
  const [newKw, setNewKw] = useState({ keyword: "", intent: "Commercial investigation", serviceCategory: "Cybersecurity", targetUrl: "/services/cybersecurity/", priority: "High" });

  const loadAll = useCallback(async () => {
    const [ovRes, enqRes, tktRes, cmsRes] = await Promise.all([
      fetch("/api/admin/overview/"),
      fetch("/api/admin/enquiries/"),
      fetch("/api/admin/tickets/"),
      fetch("/api/admin/cms/"),
    ]);
    if (ovRes.ok) setOverview((await ovRes.json()).data);
    if (enqRes.ok) setEnquiries((await enqRes.json()).data);
    if (tktRes.ok) setTickets((await tktRes.json()).data);
    if (cmsRes.ok) setCms((await cmsRes.json()).data);
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth/me/")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) {
          setUser(d.data.user);
          loadAll();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    const res = await fetch("/api/admin/auth/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password: loginPass }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setLoginErr(data.error?.message || "Authentication failed.");
      return;
    }
    setUser(data.data.user);
    setLoginPass("");
    loadAll();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout/", { method: "POST" });
    setUser(null);
  };

  const saveCms = async (entity: string, payload: unknown, extra?: Record<string, unknown>) => {
    const res = await fetch("/api/admin/cms/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity, payload, ...extra }),
    });
    if (res.ok) {
      setStatusMsg("Changes saved.");
      await loadAll();
      setTimeout(() => setStatusMsg(""), 2500);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-neutral-400 flex items-center justify-center text-xs font-mono-tech">
        Verifying admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-6">
        <form
          onSubmit={handleLogin}
          className="liquid-glass-strong w-full max-w-md rounded-3xl p-8 border border-white/15 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl accent-gradient flex items-center justify-center text-black">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-display italic text-white">Karvion Admin Console</h1>
              <p className="text-[11px] font-mono-tech text-neutral-400">Authorized Personnel Only</p>
            </div>
          </div>

          {loginErr ? (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300">
              {loginErr}
            </div>
          ) : null}

          <div>
            <label className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">Admin Email</label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="admin@karviontechnologies.in"
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="Enter password"
              className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white"
            />
          </div>

          <button type="submit" className="w-full py-3 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
            Sign In to Dashboard
          </button>

          <div className="text-center">
            <Link href="/" className="text-xs text-neutral-400 hover:text-white">
              ← Return to Public Website
            </Link>
          </div>
        </form>
      </div>
    );
  }

  const filteredEnquiries = enquiries.filter((e) => {
    if (enqFilter !== "All" && e.status !== enqFilter) return false;
    if (enqSearch.trim()) {
      const hay = `${e.reference_code} ${e.full_name} ${e.email} ${e.required_service} ${e.project_title}`.toLowerCase();
      if (!hay.includes(enqSearch.trim().toLowerCase())) return false;
    }
    return true;
  });

  const navTabs: Array<{ id: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "enquiries", label: "Enquiry CRM", icon: Inbox },
    { id: "tickets", label: "Support Tickets", icon: LifeBuoy },
    { id: "services", label: "Services & SEO", icon: Shield },
    { id: "products", label: "Products & Projects", icon: Globe },
    { id: "content", label: "Blog & FAQs", icon: FileText },
    { id: "seo", label: "SEO Audit & Keywords", icon: Search },
    { id: "config", label: "Business & Security", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#0f0f11] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="font-display italic text-xl text-white">Karvion Admin</div>
              <div className="text-[10px] font-mono-tech text-[#89AACC]">{user.email}</div>
            </div>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navTabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs whitespace-nowrap cursor-pointer transition-colors ${
                    tab === t.id ? "bg-white/15 text-white font-semibold" : "text-neutral-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#89AACC]" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-6 border-t border-white/10 space-y-2">
          <Link href="/" className="block text-xs text-neutral-400 hover:text-white">
            View Live Website ↗
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-xs text-red-300 hover:text-red-200 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-display italic text-white">
            {navTabs.find((n) => n.id === tab)?.label}
          </h1>
          <div className="flex items-center gap-3">
            {statusMsg ? (
              <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-300">
                {statusMsg}
              </span>
            ) : null}
            <button onClick={handleLogout} className="lg:hidden px-3 py-1.5 rounded-full bg-white/10 text-xs">
              Sign Out
            </button>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {tab === "overview" && overview && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Total Enquiries", val: overview.totalEnquiries },
                { label: "New Enquiries", val: overview.newEnquiries },
                { label: "Pending Pipeline", val: overview.pendingEnquiries },
                { label: "Open Tickets", val: overview.openTickets },
                { label: "Published Services", val: overview.publishedServices },
                { label: "Published Products", val: overview.publishedProducts },
                { label: "Active Projects", val: overview.activeProjects },
                { label: "Published Articles", val: overview.publishedArticles },
              ].map((kpi) => (
                <div key={kpi.label} className="liquid-glass rounded-2xl p-5 border border-white/10">
                  <div className="text-[11px] font-mono-tech uppercase text-neutral-400">{kpi.label}</div>
                  <div className="text-3xl font-display italic text-white mt-2">{String(kpi.val ?? 0)}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="liquid-glass rounded-3xl p-6 border border-white/10">
                <h2 className="text-base font-semibold mb-4">Top Viewed Routes (First-Party Analytics)</h2>
                <div className="space-y-2 text-xs">
                  {((overview.topPages as Array<{ path: string; views: number }>) || []).length === 0 ? (
                    <p className="text-neutral-400">No analytics events recorded yet.</p>
                  ) : (
                    (overview.topPages as Array<{ path: string; views: number }>).map((p) => (
                      <div key={p.path} className="flex justify-between py-1.5 border-b border-white/5">
                        <span className="font-mono-tech text-[#89AACC]">{p.path}</span>
                        <span>{p.views} views</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="liquid-glass rounded-3xl p-6 border border-white/10">
                <h2 className="text-base font-semibold mb-4">Recent Security &amp; Admin Audit Logs</h2>
                <div className="space-y-2 text-xs max-h-60 overflow-y-auto">
                  {((overview.recentAudit as Array<Record<string, string>>) || []).map((a) => (
                    <div key={a.id} className="py-1.5 border-b border-white/5 flex justify-between gap-2">
                      <span className="font-mono-tech text-neutral-200">{a.action}</span>
                      <span className="text-neutral-500 shrink-0">{a.created_at?.slice(0, 19).replace("T", " ")}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ENQUIRY CRM */}
        {tab === "enquiries" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="text"
                  value={enqSearch}
                  onChange={(e) => setEnqSearch(e.target.value)}
                  placeholder="Search reference, name, email, service..."
                  className="bg-[#141414] border border-white/15 rounded-full px-4 py-2 text-xs text-white w-64"
                />
                <select
                  value={enqFilter}
                  onChange={(e) => setEnqFilter(e.target.value)}
                  className="bg-[#141414] border border-white/15 rounded-full px-4 py-2 text-xs text-white"
                >
                  <option value="All">All Statuses</option>
                  {ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <a
                href="/api/admin/enquiries/export"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </a>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="liquid-glass rounded-2xl p-8 text-center text-xs text-neutral-400">
                No enquiries match your filter.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnquiries.map((enq) => {
                  const id = String(enq.id);
                  const notes = (enq.notes as Array<Record<string, string>>) || [];
                  const lead = computeLeadScore(enq);
                  return (
                    <div key={id} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech text-[#89AACC] mb-1">
                            <span>{String(enq.reference_code)}</span>
                            <span>·</span>
                            <span>{String(enq.kind)}</span>
                            <span>·</span>
                            <span>{String(enq.client_type)}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] border ${lead.cls}`}>
                              Lead Score: {lead.score} ({lead.label})
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold text-white">{String(enq.project_title)}</h3>
                          <p className="text-xs text-neutral-400">
                            {String(enq.full_name)} ({String(enq.organization_name || "Individual")}) · {String(enq.email)} · Service: {String(enq.required_service)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={String(enq.status)}
                            onChange={async (e) => {
                              await fetch("/api/admin/enquiries/", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id, status: e.target.value }),
                              });
                              loadAll();
                            }}
                            className="bg-[#141414] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                          >
                            {ENQUIRY_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/enquiries/?id=${encodeURIComponent(id)}`, { method: "DELETE" });
                              loadAll();
                            }}
                            className="p-2 rounded-full bg-red-500/10 text-red-300 hover:bg-red-500/20 cursor-pointer"
                            title="Delete enquiry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed bg-white/[0.025] p-3.5 rounded-2xl border border-white/5">
                        {String(enq.project_description)}
                      </p>

                      <div className="flex flex-wrap gap-4 text-[11px] font-mono-tech text-neutral-400">
                        <span>Budget: {String(enq.estimated_budget || "Unspecified")}</span>
                        <span>Timeline: {String(enq.expected_timeline || "Unspecified")}</span>
                        <span>Channel: {String(enq.preferred_channel)}</span>
                      </div>

                      {/* Internal Notes */}
                      <div className="pt-3 border-t border-white/10 space-y-2">
                        {notes.map((n) => (
                          <div key={n.id} className="text-xs text-neutral-300 bg-black/30 px-3 py-2 rounded-xl">
                            <span className="text-[#89AACC] font-mono-tech text-[10px] mr-2">{n.author_email}:</span>
                            {n.note_text}
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={noteInputs[id] || ""}
                            onChange={(e) => setNoteInputs({ ...noteInputs, [id]: e.target.value })}
                            placeholder="Add private internal note..."
                            className="flex-1 bg-white/5 border border-white/15 rounded-full px-4 py-1.5 text-xs text-white"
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
                              loadAll();
                            }}
                            className="px-4 py-1.5 rounded-full bg-white text-black font-semibold text-xs cursor-pointer"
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
          </div>
        )}

        {/* TAB 3: SUPPORT TICKETS */}
        {tab === "tickets" && (
          <div className="space-y-4">
            {tickets.length === 0 ? (
              <div className="liquid-glass rounded-2xl p-8 text-center text-xs text-neutral-400">No support tickets logged.</div>
            ) : (
              tickets.map((t) => {
                const tid = String(t.id);
                return (
                  <div key={tid} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
                    <div className="flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="text-xs font-mono-tech text-[#89AACC]">
                          {String(t.ticket_number)} · {String(t.category)} · {String(t.priority)}
                        </span>
                        <h3 className="text-base font-semibold text-white">{String(t.subject)}</h3>
                        <p className="text-xs text-neutral-400">
                          {String(t.requester_name)} ({String(t.requester_email)})
                        </p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white/10 text-xs h-fit">{String(t.status)}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <input
                        type="text"
                        value={replyInputs[tid] || ""}
                        onChange={(e) => setReplyInputs({ ...replyInputs, [tid]: e.target.value })}
                        placeholder="Write support response..."
                        className="flex-1 bg-white/5 border border-white/15 rounded-full px-4 py-2 text-xs text-white min-w-[220px]"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!replyInputs[tid]?.trim()) return;
                          await fetch("/api/admin/tickets/", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ ticketId: tid, messageText: replyInputs[tid], status: "In Progress" }),
                          });
                          setReplyInputs({ ...replyInputs, [tid]: "" });
                          loadAll();
                        }}
                        className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                      >
                        Send Reply
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch("/api/admin/tickets/", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              ticketId: tid,
                              messageText: replyInputs[tid]?.trim() || "Marked resolved by Karvion Support.",
                              status: "Resolved",
                            }),
                          });
                          loadAll();
                        }}
                        className="px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 4: SERVICES & SEO METADATA */}
        {tab === "services" && cms && (
          <div className="space-y-4">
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
        {tab === "products" && cms && (
          <div className="space-y-8">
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
        {tab === "content" && cms && (
          <div className="space-y-8">
            <div className="space-y-3">
              <h2 className="text-lg font-semibold">Blog Articles</h2>
              {cms.posts.map((post) => (
                <div key={post.slug} className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono-tech text-[#89AACC]">{post.category} · {post.publishedAt}</div>
                    <div className="font-semibold text-white">{post.title}</div>
                  </div>
                  <select
                    value={post.status}
                    onChange={(e) => saveCms("blog", { ...post, status: e.target.value })}
                    className="bg-[#141414] border border-white/20 rounded-full px-3 py-1.5 text-xs text-white"
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                    <option value="Scheduled">Scheduled</option>
                  </select>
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
          </div>
        )}

        {/* TAB 7: AUTOMATED SEO AUDIT & KEYWORDS */}
        {tab === "seo" && cms && (
          <div className="space-y-8">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold">Automated SEO Health Auditor</h2>
                  <p className="text-xs text-neutral-400">
                    Scans titles, descriptions, keyword cannibalization, visuals, and Search Console/Bing verification.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => saveCms("runSeoAudit", {})}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" /> Run Automated SEO Audit
                </button>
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
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono-tech text-neutral-400 mb-1">GitHub URL</label>
                  <input
                    type="text"
                    value={cms.config.socialLinks.github}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        config: { ...cms.config, socialLinks: { ...cms.config.socialLinks, github: e.target.value } },
                      })
                    }
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button type="submit" className="px-6 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
                Save Configuration
              </button>
            </form>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <h2 className="text-lg font-semibold">External Integration Setup Checklist (Zero-Cost First)</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {[
                  { name: "SMTP Transactional Email", env: "SMTP_HOST, SMTP_USER, SMTP_PASS", status: "Logged to DB until SMTP set", cost: "Free w/ existing mailbox" },
                  { name: "Google Search Console", env: "GOOGLE_SITE_VERIFICATION or Admin Field", status: cms.config.googleVerification ? "Token Configured" : "Awaiting Verification Token", cost: "Free" },
                  { name: "Bing Webmaster Tools", env: "BING_SITE_VERIFICATION or Admin Field", status: cms.config.bingVerification ? "Token Configured" : "Awaiting Verification Token", cost: "Free" },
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

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <h2 className="text-lg font-semibold">Transactional Email Dispatch Log</h2>
              <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
                {cms.emailLogs.length === 0 ? (
                  <p className="text-neutral-400">No email events logged yet.</p>
                ) : (
                  cms.emailLogs.map((l) => (
                    <div key={l.id} className="p-3 rounded-xl bg-white/[0.025] flex flex-wrap justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[#89AACC] mr-2">[{l.status}]</span>
                        <span className="text-white">{l.subject}</span>
                        <span className="text-neutral-400 ml-2">→ {l.recipient_email}</span>
                      </div>
                      <span className="text-neutral-500">{l.created_at?.slice(0, 19).replace("T", " ")}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
