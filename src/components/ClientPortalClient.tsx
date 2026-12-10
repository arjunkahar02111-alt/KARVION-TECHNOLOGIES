"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, FileCheck, LifeBuoy, Lock, LogOut, Receipt } from "lucide-react";

interface Engagement {
  id: string;
  projectCode: string;
  title: string;
  division: string;
  status: string;
  progressPct: number;
  details: {
    milestones: Array<{ title: string; state: string; targetDate: string }>;
    deliverables: Array<{ name: string; type: string; status: string }>;
    invoices: Array<{ invoiceNo: string; description: string; amount: string; status: string }>;
  };
}

export function ClientPortalClient() {
  const [user, setUser] = useState<{ email: string; fullName: string; role: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("client@karviontechnologies.in");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [engagements, setEngagements] = useState<Engagement[]>([]);
  const [tickets, setTickets] = useState<Array<Record<string, string>>>([]);

  const loadWorkspace = useCallback(async () => {
    const res = await fetch("/api/portal/overview/");
    if (res.ok) {
      const d = await res.json();
      setEngagements(d.data?.engagements || []);
      setTickets(d.data?.tickets || []);
    }
  }, []);

  useEffect(() => {
    fetch("/api/portal/auth/me/")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok && d?.data?.user) {
          setUser(d.data.user);
          loadWorkspace();
        }
      })
      .finally(() => setChecking(false));
  }, [loadWorkspace]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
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
    loadWorkspace();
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
              <h1 className="text-xl font-display italic text-white">Karvion Client Portal</h1>
              <p className="text-[11px] font-mono-tech text-neutral-400">
                Milestones, Deliverables &amp; Billing Workspace
              </p>
            </div>
          </div>

          {err ? (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-300">{err}</div>
          ) : null}

          <div>
            <label htmlFor="portal-email" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">Client Email</label>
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
            <label htmlFor="portal-pass" className="block text-[11px] font-mono-tech uppercase text-neutral-400 mb-1.5">Password</label>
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

          <button type="submit" className="w-full py-3 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer">
            Access Client Workspace
          </button>

          <div className="flex items-center justify-between text-xs text-neutral-400 pt-1">
            <Link href="/" className="hover:text-white">
              ← Public Website
            </Link>
            <Link href="/support/" className="text-[#89AACC] hover:underline">
              Support Center
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-20">
      <header className="border-b border-white/10 bg-[#0f0f11] px-6 md:px-12 py-5">
        <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono-tech text-[#89AACC] uppercase tracking-wider">
              KARVION CLIENT PORTAL
            </div>
            <h1 className="text-2xl font-display italic text-white">Welcome, {user.fullName}</h1>
            <p className="text-xs text-neutral-400">
              {user.email} · {user.role}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/support/" className="px-4 py-2 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white">
              Open Support Ticket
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
      </header>

      <main className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-8">
        {engagements.length === 0 ? (
          <div className="liquid-glass rounded-3xl p-8 border border-white/10 text-center text-sm text-neutral-400">
            No active project engagements assigned to this client account yet.
          </div>
        ) : (
          engagements.map((eng) => (
            <section key={eng.id} className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span className="text-[11px] font-mono-tech text-[#89AACC]">
                    {eng.projectCode} · {eng.division}
                  </span>
                  <h2 className="text-2xl font-display italic text-white mt-1">{eng.title}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono-tech">
                    {eng.status} · {eng.progressPct}%
                  </span>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                <div className="h-full accent-gradient rounded-full" style={{ width: `${eng.progressPct}%` }} />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3">
                  <h3 className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Delivery Milestones
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {eng.details.milestones.map((m) => (
                      <div key={m.title} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-start justify-between gap-2">
                        <div>
                          <div className="text-white font-medium">{m.title}</div>
                          <div className="text-[10px] font-mono-tech text-neutral-400 mt-0.5">Target: {m.targetDate}</div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 ${
                            m.state === "Completed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : m.state === "In Progress"
                                ? "bg-[#89AACC]/20 text-[#a8c6e5]"
                                : "bg-white/10 text-neutral-300"
                          }`}
                        >
                          {m.state}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3">
                  <h3 className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                    <FileCheck className="w-3.5 h-3.5" /> Deliverables
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {eng.details.deliverables.map((d) => (
                      <div key={d.name} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-start justify-between gap-2">
                        <div>
                          <div className="text-white font-medium">{d.name}</div>
                          <div className="text-[10px] font-mono-tech text-neutral-400 mt-0.5">{d.type}</div>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 shrink-0">
                          <CheckCircle2 className="w-3 h-3" /> {d.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-black/50 border border-white/10 space-y-3">
                  <h3 className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5" /> Invoices &amp; Statements
                  </h3>
                  <div className="space-y-2.5 text-xs">
                    {eng.details.invoices.map((inv) => (
                      <div key={inv.invoiceNo} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-[#89AACC]">{inv.invoiceNo}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] ${
                              inv.status === "Paid"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-amber-500/20 text-amber-300"
                            }`}
                          >
                            {inv.status}
                          </span>
                        </div>
                        <div className="text-neutral-200">{inv.description}</div>
                        <div className="text-white font-semibold">{inv.amount}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ))
        )}

        <section className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <LifeBuoy className="w-4 h-4 text-[#89AACC]" /> Recent Support Tickets
            </h2>
            <Link href="/support/" className="text-xs text-[#89AACC] hover:underline">
              Open Support Center →
            </Link>
          </div>
          {tickets.length === 0 ? (
            <p className="text-xs text-neutral-400">No support tickets submitted for this account yet.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {tickets.map((t) => (
                <div key={t.id} className="p-3 rounded-xl bg-white/[0.025] flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="font-mono-tech text-[#89AACC] mr-2">{t.ticket_number}</span>
                    <span className="text-white">{t.subject}</span>
                  </div>
                  <span className="text-neutral-400">{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
