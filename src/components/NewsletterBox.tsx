"use client";

import React, { useEffect, useState } from "react";
import { Bell, Check, Loader2, Mail } from "lucide-react";

type TopicChoice = "all" | "blog" | "updates";

const TOPIC_OPTIONS: Array<{ value: TopicChoice; label: string; hint: string }> = [
  { value: "all", label: "All Updates", hint: "Articles, security notes, and product updates" },
  { value: "blog", label: "Articles Only", hint: "New engineering and security guides" },
  { value: "updates", label: "Product Updates", hint: "Service launches and platform releases" },
];

export function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [topics, setTopics] = useState<TopicChoice>("all");
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("subscribed") === "1") {
      setState("sent");
      setMsg(
        "Subscription confirmed. Future engineering guides and updates will be sent to your inbox."
      );
    } else if (params.get("unsubscribed") === "1") {
      setState("sent");
      setMsg("You have been unsubscribed. You can re-subscribe anytime.");
    } else if (params.get("newsletter_error") === "invalid") {
      setState("error");
      setMsg("That confirmation link is invalid or expired. Enter your email below for a new link.");
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setMsg("");
    try {
      const res = await fetch("/api/newsletter/subscribe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || undefined,
          topics,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setState("error");
        setMsg(data.error?.message || "Subscription failed.");
      } else {
        setState("sent");
        setMsg(data.data?.message || "Please check your inbox to confirm your subscription.");
        setEmail("");
        setName("");
      }
    } catch {
      setState("error");
      setMsg("Network error.");
    }
  };

  return (
    <div className="rounded-2xl bg-[#111318] p-6 sm:p-8 border border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="text-xs font-medium uppercase tracking-wider text-[#93c5fd] mb-1.5 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" />
            Engineering &amp; Security Newsletter
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold text-white mb-1.5">
            Stay informed on new guides and platform releases
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
            Receive practical technical guides, security checklists, and release notes by email.
            Double opt-in verified with one-click preference control.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-4" role="group" aria-label="Notification topics">
            {TOPIC_OPTIONS.map((option) => {
              const active = topics === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTopics(option.value)}
                  title={option.hint}
                  aria-pressed={active}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-colors border cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-white/10 text-white border-white/30"
                      : "bg-white/[0.03] text-neutral-400 border-white/10 hover:text-white"
                  }`}
                >
                  <Mail className="w-3 h-3" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {state === "sent" ? (
          <div className="flex flex-col gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3.5 rounded-xl max-w-md">
            <div className="flex items-start gap-2">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{msg}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setState("idle");
                setMsg("");
              }}
              className="self-start text-xs text-emerald-200 hover:text-white underline cursor-pointer"
            >
              Subscribe another email
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-2.5 w-full lg:w-auto lg:min-w-[340px]">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                aria-label="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First name (optional)"
                maxLength={60}
                className="bg-[#09090b] border border-white/15 focus:border-[#60a5fa] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 sm:w-40 focus:outline-none"
              />
              <input
                type="email"
                required
                aria-label="Email address for instant notifications"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="bg-[#09090b] border border-white/15 focus:border-[#60a5fa] rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 sm:w-56 focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-neutral-400">
                {TOPIC_OPTIONS.find((item) => item.value === topics)?.hint}
              </span>
              <button
                type="submit"
                disabled={state === "loading"}
                className="px-5 py-2.5 rounded-lg bg-white text-black hover:bg-neutral-200 font-semibold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0 transition-colors"
              >
                {state === "loading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                Subscribe
              </button>
            </div>
          </form>
        )}
      </div>
      {state === "error" && msg ? <p className="text-xs text-red-400 mt-3">{msg}</p> : null}
    </div>
  );
}
