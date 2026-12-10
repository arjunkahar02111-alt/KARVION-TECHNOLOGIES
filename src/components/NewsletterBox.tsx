"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Loader2, Mail } from "lucide-react";

export function NewsletterBox() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    setMsg("");
    try {
      const res = await fetch("/api/newsletter/subscribe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setState("error");
        setMsg(data.error?.message || "Subscription failed.");
      } else {
        setState("sent");
        setMsg(data.data?.message || "Please check your inbox to confirm your subscription.");
        setEmail("");
      }
    } catch {
      setState("error");
      setMsg("Network error.");
    }
  };

  return (
    <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-lg">
          <div className="text-xs font-mono-tech uppercase tracking-wider text-[#89AACC] mb-1.5 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            Engineering &amp; Security Digest
          </div>
          <h3 className="text-xl sm:text-2xl font-display italic text-white mb-1">
            Receive original technical guides &amp; security advisories
          </h3>
          <p className="text-xs text-neutral-400">
            Double opt-in confirmation required. Zero spam—only practical research and engineering notes.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {state === "sent" ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, scale: 0.96, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-2xl"
            >
              <Check className="w-4 h-4 shrink-0" />
              <span>{msg}</span>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onSubmit={submit}
              className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto"
            >
              <input
                type="email"
                required
                aria-label="Business email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter business email..."
                className="bg-white/5 border border-white/15 focus:border-[#89AACC] rounded-full px-4 py-2.5 text-xs text-white placeholder-neutral-500 sm:w-64 transition-colors duration-150"
              />
              <motion.button
                type="submit"
                disabled={state === "loading"}
                whileTap={{ scale: 0.97 }}
                className="interactive-press px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {state === "loading" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                Subscribe
              </motion.button>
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
            className="text-xs text-red-400 mt-2"
          >
            {msg}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
