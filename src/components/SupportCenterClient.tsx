"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, LifeBuoy, Loader2, RefreshCw, Search, Send } from "lucide-react";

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
    await fetchTrackedTicket(false);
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#89AACC]">
          <LifeBuoy className="w-4 h-4" /> Submit a Support Ticket
        </div>

        {created ? (
          <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-3">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold text-sm">
              <Check className="w-4 h-4" /> Ticket Created: {created.ticketNumber}
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed">
              Save your secure access token to track replies anytime:{" "}
              <code className="px-2 py-0.5 rounded bg-black/60 text-[#89AACC] font-mono-tech">
                {created.accessToken}
              </code>
            </p>
            <button
              type="button"
              onClick={() => setCreated(null)}
              className="px-4 py-2 rounded-full bg-white/10 text-xs text-white cursor-pointer"
            >
              Open Another Ticket
            </button>
          </div>
        ) : (
          <form onSubmit={submitTicket} className="space-y-4">
            {error ? <p className="text-xs text-red-400">{error}</p> : null}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={form.requesterName}
                onChange={(e) => setForm({ ...form, requesterName: e.target.value })}
                placeholder="Your Name *"
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-base sm:text-xs text-white placeholder-neutral-400"
              />
              <input
                type="email"
                required
                value={form.requesterEmail}
                onChange={(e) => setForm({ ...form, requesterEmail: e.target.value })}
                placeholder="Your Email *"
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-base sm:text-xs text-white placeholder-neutral-400"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="bg-[#141414] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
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
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="Ticket Subject *"
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
            <textarea
              rows={4}
              required
              value={form.messageText}
              onChange={(e) => setForm({ ...form, messageText: e.target.value })}
              placeholder="Describe the issue, environment, or request..."
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-full accent-gradient text-black font-semibold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Submit Support Ticket
            </button>
          </form>
        )}
      </div>

      <div className="lg:col-span-5 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono-tech uppercase text-[#89AACC]">
          <Search className="w-4 h-4" /> Track Existing Ticket
        </div>
        <form onSubmit={checkTicket} className="space-y-3">
          <input
            type="text"
            required
            value={lookup.ticketNumber}
            onChange={(e) => setLookup({ ...lookup, ticketNumber: e.target.value })}
            placeholder="Ticket Number (e.g. KT-TKT-2026-0001)"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <input
            type="email"
            required
            value={lookup.email}
            onChange={(e) => setLookup({ ...lookup, email: e.target.value })}
            placeholder="Requester Email"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <input
            type="text"
            required
            value={lookup.token}
            onChange={(e) => setLookup({ ...lookup, token: e.target.value })}
            placeholder="Ticket Access Token"
            className="w-full bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <button type="submit" className="w-full py-2.5 rounded-full bg-white text-black font-semibold text-xs cursor-pointer">
            Check Ticket Status
          </button>
        </form>

        {lookupError ? <p className="text-xs text-red-400">{lookupError}</p> : null}

        {lookupResult && (
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono-tech text-[#89AACC]">{lookupResult.ticket.ticket_number}</span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono-tech text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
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
                value={clientReply}
                onChange={(e) => setClientReply(e.target.value)}
                placeholder="Send follow-up reply..."
                className="flex-1 bg-white/5 border border-white/15 rounded-full px-3.5 py-2 text-xs text-white"
              />
              <button
                type="submit"
                disabled={clientReplySending || !clientReply.trim()}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3 h-3" /> {clientReplySending ? "..." : "Reply"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
