"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BellRing, Check, Loader2, Mail, Sparkles } from "lucide-react";

type TopicChoice = "all" | "blog" | "updates";

const TOPIC_OPTIONS: Array<{ value: TopicChoice; label: string; hint: string }> = [
  { value: "all", label: "All Updates", hint: "Blog articles + website & product releases" },
  { value: "blog", label: "Blog Only", hint: "New engineering & security articles" },
  { value: "updates", label: "Site Updates", hint: "Platform launches, advisories & offers" },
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
        "Subscription confirmed! Your welcome briefing and latest updates have been queued for your inbox."
      );
    } else if (params.get("unsubscribed") === "1") {
      setState("sent");
      setMsg("You have been unsubscribed cleanly. You can re-subscribe anytime.");
    } else if (params.get("newsletter_error") === "invalid") {
      setState("error");
      setMsg("That confirmation link is invalid or expired. Enter your email below for a fresh link.");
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
    <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <div className="text-xs font-mono-tech uppercase tracking-wider text-[#89AACC] mb-1.5 flex items-center gap-1.5">
            <BellRing className="w-3.5 h-3.5" />
            Instant Engineering &amp; Release Alerts
          </div>
          <h3 className="text-xl sm:text-2xl font-display italic text-white mb-1.5">
            Get notified immediately on new blogs &amp; website updates
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Receive rich technical breakdowns, security advisories, and platform updates straight to your inbox.
            Double opt-in verified—one-click preference control anytime.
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
                  className={`px-3 py-1.5 rounded-full text-[11px] font-mono-tech transition-colors border cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-[#89AACC]/20 text-white border-[#89AACC]/60"
                      : "bg-white/5 text-neutral-400 border-white/10 hover:text-white hover:border-white/25"
                  }`}
                >
                  {active ? <Sparkles className="w-3 h-3 text-[#89AACC]" /> : <Mail className="w-3 h-3" />}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {state === "sent" ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3.5 rounded-2xl max-w-md"
            >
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
                className="self-start text-[11px] font-mono-tech text-emerald-200/80 hover:text-white underline cursor-pointer"
              >
                Subscribe another email
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onSubmit={submit}
              className="flex flex-col gap-2.5 w-full lg:w-auto lg:min-w-[340px]"
            >
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  aria-label="Your name (optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="First name (optional)"
                  maxLength={60}
                  className="bg-white/5 border border-white/15 focus:border-[#89AACC] rounded-full px-4 py-2.5 text-xs text-white placeholder-neutral-500 sm:w-40 transition-colors duration-150"
                />
                <input
                  type="email"
                  required
                  aria-label="Email address for instant notifications"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="bg-white/5 border border-white/15 focus:border-[#89AACC] rounded-full px-4 py-2.5 text-xs text-white placeholder-neutral-500 sm:w-56 transition-colors duration-150"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-neutral-500 font-mono-tech">
                  {TOPIC_OPTIONS.find((item) => item.value === topics)?.hint}
                </span>
                <motion.button
                  type="submit"
                  disabled={state === "loading"}
                  whileTap={{ scale: 0.97 }}
                  className="interactive-press px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
                >
                  {state === "loading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  Notify Me
                </motion.button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {state === "error" && msg ? (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="text-xs text-red-400 mt-3"
          >
            {msg}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

