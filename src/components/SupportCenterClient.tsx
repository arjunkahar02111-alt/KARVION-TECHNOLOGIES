"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, LifeBuoy, Loader2, RefreshCw, Search, Send, ShieldCheck } from "lucide-react";

const CATEGORIES = [
  "General Inquiry",
  "Technical Support",
  "Website Development",
  "Application Development",
  "Cybersecurity",
  "API Support",
  "Billing",
  "Maintenance",
  "Other",
];

export function SupportCenterClient() {
  const [form, setForm] = useState({
    requesterName: "",
    requesterEmail: "",
    category: "Technical Support",
    priority: "Medium",
    subject: "",
    messageText: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<{ ticketNumber: string; accessToken: string } | null>(null);
  const [error, setError] = useState("");

  const [lookup, setLookup] = useState({ ticketNumber: "", email: "", token: "" });
  const [lookupResult, setLookupResult] = useState<{
    ticket: Record<string, string>;
    messages: Array<{ id: string; sender_type: string; sender_name: string; message_text: string; created_at: string }>;
  } | null>(null);
  const [lookupError, setLookupError] = useState("");
  const [trackBusy, setTrackBusy] = useState(false);
  const [clientReply, setClientReply] = useState("");
  const [clientReplySending, setClientReplySending] = useState(false);

  const fetchTrackedTicket = useCallback(
    async (silent = false) => {
      if (!lookup.ticketNumber.trim() || !lookup.email.trim() || !lookup.token.trim()) return;
      if (!silent) {
        setLookupError("");
      }
      try {
        const url = `/api/tickets/?ticketNumber=${encodeURIComponent(lookup.ticketNumber)}&email=${encodeURIComponent(
          lookup.email
        )}&token=${encodeURIComponent(lookup.token)}`;
        const res = await fetch(url, { cache: "no-store" });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          if (!silent) {
            setLookupResult(null);
            setLookupError(data.error?.message || "Ticket not found or token invalid.");
          }
        } else {
          setLookupResult(data.data);
        }
      } catch {
        if (!silent) setLookupError("Unable to retrieve ticket.");
      }
    },
    [lookup.ticketNumber, lookup.email, lookup.token]
  );

  useEffect(() => {
    if (!lookupResult) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void fetchTrackedTicket(true);
      }
    }, 10000);
    return () => window.clearInterval(id);
  }, [lookupResult, fetchTrackedTicket]);

  const submitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/tickets/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error?.message || "Failed to open ticket.");
      } else {
        setCreated(data.data);
        setLookup({
          ticketNumber: data.data.ticketNumber,
          email: form.requesterEmail,
          token: data.data.accessToken,
        });
      }
    } catch {
      setError("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const checkTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupResult(null);
    setTrackBusy(true);
    try {
      await fetchTrackedTicket(false);
    } finally {
      setTrackBusy(false);
    }
  };

  const sendClientReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientReply.trim() || !lookupResult) return;
    setClientReplySending(true);
    setLookupError("");
    try {
      const res = await fetch("/api/tickets/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketNumber: lookup.ticketNumber.trim(),
          email: lookup.email.trim(),
          token: lookup.token.trim(),
          messageText: clientReply.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok && data.data) {
        setLookupResult(data.data);
        setClientReply("");
      } else {
        setLookupError(data.error?.message || "Could not send reply.");
      }
    } catch {
      setLookupError("Network error while sending reply.");
    } finally {
      setClientReplySending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-7 liquid-glass rounded-2xl p-5 sm:p-7 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-5"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-400/10 border border-sky-400/25 flex items-center justify-center shrink-0">
            <LifeBuoy className="w-4 h-4 text-sky-300" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
              Submit a Support Ticket
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Describe your issue or request and receive a private ticket number &amp; tracking token.
            </p>
          </div>
        </div>

        {created ? (
          <div className="p-5 sm:p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
              <Check className="w-4 h-4 shrink-0" /> Ticket Created: {created.ticketNumber}
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed">
              Save your secure access token to track replies anytime:{" "}
              <code className="px-2 py-0.5 rounded bg-black/60 text-[#89AACC] font-mono-tech break-all">
                {created.accessToken}
              </code>
            </p>
            <button
              type="button"
              onClick={() => setCreated(null)}
              className="interactive-press px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs text-white cursor-pointer"
            >
              Open Another Ticket
            </button>
          </div>
        ) : (
          <form onSubmit={submitTicket} className="space-y-4">
            {error ? <p className="text-xs text-red-400 rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2">{error}</p> : null}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                aria-label="Your Name"
                value={form.requesterName}
                onChange={(e) => setForm({ ...form, requesterName: e.target.value })}
                placeholder="Your Name *"
                className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
              />
              <input
                type="email"
                required
                aria-label="Your Email"
                value={form.requesterEmail}
                onChange={(e) => setForm({ ...form, requesterEmail: e.target.value })}
                placeholder="Your Email *"
                className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <select
                aria-label="Ticket Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                aria-label="Ticket Priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
              >
                <option value="Low">Priority: Low</option>
                <option value="Medium">Priority: Medium</option>
                <option value="High">Priority: High</option>
                <option value="Urgent">Priority: Urgent</option>
              </select>
            </div>
            <input
              type="text"
              required
              aria-label="Ticket Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Ticket Subject *"
              className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
            />
            <textarea
              rows={4}
              required
              aria-label="Issue description"
              value={form.messageText}
              onChange={(e) => setForm({ ...form, messageText: e.target.value })}
              placeholder="Describe the issue, environment, or request..."
              className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs resize-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="interactive-press w-full sm:w-auto px-6 py-3 rounded-full accent-gradient text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(56,189,248,0.22)] hover:opacity-95 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{submitting ? "Submitting Ticket..." : "Submit Support Ticket"}</span>
              {!submitting ? <ArrowRight className="w-3.5 h-3.5 shrink-0" /> : null}
            </button>
          </form>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="lg:col-span-5 space-y-5"
      >
        <div className="liquid-glass rounded-2xl p-5 sm:p-7 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/15 flex items-center justify-center shrink-0">
              <Search className="w-4 h-4 text-[#89AACC]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                Track Existing Ticket
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Enter your reference number, email, and private access token.
              </p>
            </div>
          </div>

          <form onSubmit={checkTicket} className="space-y-3">
            <input
              type="text"
              required
              aria-label="Ticket Number"
              value={lookup.ticketNumber}
              onChange={(e) => setLookup({ ...lookup, ticketNumber: e.target.value })}
              placeholder="Ticket Number (e.g. KT-TKT-2026-0001)"
              className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs font-mono-tech"
            />
            <input
              type="email"
              required
              aria-label="Requester Email"
              value={lookup.email}
              onChange={(e) => setLookup({ ...lookup, email: e.target.value })}
              placeholder="Requester Email"
              className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs"
            />
            <input
              type="text"
              required
              aria-label="Ticket Access Token"
              value={lookup.token}
              onChange={(e) => setLookup({ ...lookup, token: e.target.value })}
              placeholder="Ticket Access Token"
              className="input-surface w-full rounded-xl px-3.5 py-2.5 text-base sm:text-xs font-mono-tech"
            />
            <button
              type="submit"
              disabled={trackBusy}
              className="interactive-press w-full py-2.5 rounded-full bg-white hover:bg-slate-100 text-slate-950 font-semibold text-xs inline-flex items-center justify-center gap-2 cursor-pointer transition-colors disabled:opacity-60"
            >
              {trackBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              <span>{trackBusy ? "Checking Status..." : "Check Ticket Status"}</span>
            </button>
          </form>

          {lookupError ? <p className="text-xs text-red-400 rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2">{lookupError}</p> : null}

          {lookupResult && (
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono-tech text-[#89AACC]">{lookupResult.ticket.ticket_number}</span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono-tech text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> LIVE
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white">{lookupResult.ticket.status}</span>
                  <button
                    type="button"
                    onClick={() => void fetchTrackedTicket(false)}
                    aria-label="Refresh ticket status"
                    className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-neutral-200 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>
                </div>
              </div>
              <div className="text-sm font-semibold text-white">{lookupResult.ticket.subject}</div>
              <div className="space-y-2 max-h-56 overflow-y-auto pt-2 border-t border-white/10">
                {lookupResult.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`text-xs p-2.5 rounded-xl border ${
                      m.sender_type === "ADMIN"
                      ? "bg-[#89AACC]/10 border-[#89AACC]/25 text-neutral-100"
                      : "bg-black/40 border-white/10 text-neutral-300"
                  }`}
                >
                  <span className="font-mono-tech text-[10px] text-[#89AACC] block mb-0.5">
                    {m.sender_type} · {m.sender_name}
                  </span>
                  <span className="whitespace-pre-wrap">{m.message_text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={sendClientReply} className="flex gap-2 pt-2 border-t border-white/10">
              <input
                type="text"
                aria-label="Follow-up reply"
                value={clientReply}
                onChange={(e) => setClientReply(e.target.value)}
                placeholder="Send follow-up reply..."
                className="input-surface flex-1 min-w-0 rounded-full px-3.5 py-2 text-base sm:text-xs"
              />
              <button
                type="submit"
                disabled={clientReplySending || !clientReply.trim()}
                className="interactive-press inline-flex items-center gap-1 px-4 py-2 rounded-full accent-gradient text-slate-950 font-semibold text-xs cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Send className="w-3 h-3 shrink-0" />
                <span>{clientReplySending ? "..." : "Reply"}</span>
              </button>
            </form>
          </div>
        )}
        </div>

        <div className="rounded-2xl bg-white/[0.025] border border-white/[0.09] px-5 py-4 flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-slate-300 leading-relaxed space-y-1">
            <div className="font-semibold text-white">Private token-gated access</div>
            <p>
              Replies are locked behind your unique ticket number, email, and access token. Never share credentials or live secrets inside ticket notes.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
