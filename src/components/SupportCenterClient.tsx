"use client";

import React, { useState } from "react";
import { Check, LifeBuoy, Loader2, Search } from "lucide-react";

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
    setLookupError("");
    setLookupResult(null);
    try {
      const url = `/api/tickets?ticketNumber=${encodeURIComponent(lookup.ticketNumber)}&email=${encodeURIComponent(
        lookup.email
      )}&token=${encodeURIComponent(lookup.token)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLookupError(data.error?.message || "Ticket not found or token invalid.");
      } else {
        setLookupResult(data.data);
      }
    } catch {
      setLookupError("Unable to retrieve ticket.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
        <div className="flex items-center gap-2 text-xs font-mono-tech uppercase text-[#89AACC]">
          <LifeBuoy className="w-4 h-4" /> Submit a Support Ticket
        </div>

        {created ? (
          <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-3">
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
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
              <input
                type="email"
                required
                value={form.requesterEmail}
                onChange={(e) => setForm({ ...form, requesterEmail: e.target.value })}
                placeholder="Your Email *"
                className="bg-white/5 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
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

      <div className="lg:col-span-5 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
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
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono-tech text-[#89AACC]">{lookupResult.ticket.ticket_number}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white">{lookupResult.ticket.status}</span>
            </div>
            <div className="text-sm font-semibold text-white">{lookupResult.ticket.subject}</div>
            <div className="space-y-2 max-h-48 overflow-y-auto pt-2 border-t border-white/10">
              {lookupResult.messages.map((m) => (
                <div key={m.id} className="text-xs text-neutral-300">
                  <span className="font-mono-tech text-[10px] text-[#89AACC] block">
                    {m.sender_type} · {m.sender_name}
                  </span>
                  {m.message_text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
