"use client";

import React, { useState } from "react";
import { FileText, Loader2, Send } from "lucide-react";

export function BlogArticleAiCompanion({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const [loading, setLoading] = useState(false);
  const [tldr, setTldr] = useState<string[] | null>(null);
  const [answer, setAnswer] = useState<string>("");
  const [question, setQuestion] = useState("");
  const [err, setErr] = useState("");

  const queryArticle = async (q?: string) => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch("/api/ai/article/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, question: q || undefined }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        setErr(json?.error?.message || "Unable to summarize right now.");
      } else {
        setTldr(json.data.tldr || []);
        if (q) setAnswer(json.data.answer || "");
      }
    } catch {
      setErr("Network error loading article summary.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl p-5 sm:p-6 border border-white/10 bg-[#111318] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-[#93c5fd] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            Article Summary &amp; Q&amp;A
          </div>
          <div className="text-sm font-semibold text-white mt-0.5">
            Key takeaways and follow-up questions for &ldquo;{title}&rdquo;
          </div>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => void queryArticle()}
          className="px-4 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
        >
          {loading && !question ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
          {tldr ? "Refresh Summary" : "Summarize Article"}
        </button>
      </div>

      {tldr && tldr.length > 0 ? (
        <ul className="space-y-1.5 text-xs sm:text-sm text-neutral-200 list-disc pl-5">
          {tldr.map((pt, i) => (
            <li key={i}>{pt}</li>
          ))}
        </ul>
      ) : null}

      {answer ? (
        <div className="rounded-xl bg-[#09090b] border border-white/10 p-4 text-xs sm:text-sm text-neutral-200 leading-relaxed">
          {answer}
        </div>
      ) : null}

      {err ? <div className="text-xs text-red-400">{err}</div> : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!question.trim()) return;
          void queryArticle(question.trim());
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          aria-label="Ask a technical question about this guide"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a follow-up question about this guide..."
          className="flex-1 bg-[#09090b] border border-white/15 focus:border-[#60a5fa] rounded-lg px-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="px-4 py-2 rounded-lg bg-white/10 border border-white/15 hover:border-white/30 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
        >
          {loading && question ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5 text-[#93c5fd]" />}
          Ask
        </button>
      </form>
    </div>
  );
}
