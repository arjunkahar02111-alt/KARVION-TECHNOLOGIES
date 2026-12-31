"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  BookOpen,
  Bot,
  Briefcase,
  Check,
  Download,
  Edit3,
  FileText,
  KeyRound,
  Loader2,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Sliders,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { formatIstDateTime } from "@/components/crm/crm-utils";
import type {
  AiConciergeConfig,
  AiControlCenterOverview,
  AiConversationMessage,
  AiConversationRecord,
  AiKnowledgeCategory,
  AiKnowledgeDocument,
  AiKnowledgeEntry,
  AiSourceCitation,
} from "@/lib/types";

type SubTab = "overview" | "knowledge" | "conversations" | "settings" | "leads";

const KB_CATEGORIES: AiKnowledgeCategory[] = [
  "Company Info",
  "Services",
  "Products",
  "Technical",
  "Business & Process",
  "Guidelines",
  "FAQs",
];

export function AdminAiControlPanel({
  onStatusMessage,
}: {
  onStatusMessage: (msg: string) => void;
}) {
  const [subTab, setSubTab] = useState<SubTab>("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [config, setConfig] = useState<AiConciergeConfig | null>(null);
  const [geminiStatus, setGeminiStatus] = useState<{ configured: boolean; source: string; model: string } | null>(null);
  const [overview, setOverview] = useState<AiControlCenterOverview | null>(null);
  const [conversations, setConversations] = useState<AiConversationRecord[]>([]);
  const [unanswered, setUnanswered] = useState<Array<{ messageId: string; conversationId: string; question: string; assistantReply: string; askedAt: string }>>([]);
  const [leads, setLeads] = useState<Array<Record<string, unknown>>>([]);

  const [selectedConvId, setSelectedConvId] = useState<string>("");
  const [convMessages, setConvMessages] = useState<AiConversationMessage[]>([]);

  // Knowledge Center state
  const [kbEntries, setKbEntries] = useState<AiKnowledgeEntry[]>([]);
  const [kbDocs, setKbDocs] = useState<AiKnowledgeDocument[]>([]);
  const [kbFilterCat, setKbFilterCat] = useState<"ALL" | AiKnowledgeCategory>("ALL");
  const [kbSearch, setKbSearch] = useState("");
  const [kbForm, setKbForm] = useState<{
    id: string;
    category: AiKnowledgeCategory;
    title: string;
    content: string;
    source: string;
    sourceUrl: string;
    status: "Active" | "Inactive";
  }>({
    id: "",
    category: "Services",
    title: "",
    content: "",
    source: "Admin Entry",
    sourceUrl: "/services/",
    status: "Active",
  });
  const [ragPreviewQuery, setRagPreviewQuery] = useState("");
  const [ragPreviewResults, setRagPreviewResults] = useState<AiSourceCitation[]>([]);

  // Encrypted Gemini Key state
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savingKey, setSavingKey] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ctrlRes, kbRes] = await Promise.all([
        fetch("/api/admin/ai-concierge/", { cache: "no-store" }),
        fetch("/api/admin/ai-knowledge/", { cache: "no-store" }),
      ]);
      const ctrlJson = await ctrlRes.json().catch(() => null);
      const kbJson = await kbRes.json().catch(() => null);
      if (ctrlRes.ok && ctrlJson?.ok) {
        setConfig(ctrlJson.data.config);
        setGeminiStatus(ctrlJson.data.gemini);
        setOverview(ctrlJson.data.overview);
        setConversations(ctrlJson.data.conversations || []);
        setUnanswered(ctrlJson.data.unanswered || []);
        setLeads(ctrlJson.data.leads || []);
      }
      if (kbRes.ok && kbJson?.ok) {
        setKbEntries(kbJson.data.entries || []);
        setKbDocs(kbJson.data.documents || []);
      }
    } catch {
      onStatusMessage("Failed to load KARVION AI Control Center.");
    } finally {
      setLoading(false);
    }
  }, [onStatusMessage]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const loadConversationMessages = async (id: string) => {
    setSelectedConvId(id);
    const res = await fetch(`/api/admin/ai-concierge/?conversationId=${encodeURIComponent(id)}`, {
      cache: "no-store",
    });
    const json = await res.json().catch(() => null);
    if (res.ok && json?.ok) {
      setConvMessages(json.data.messages || []);
    }
  };

  const handleSaveConfig = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!config) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/ai-concierge/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        onStatusMessage(json?.error?.message || "Failed to update AI configuration.");
      } else {
        setConfig(json.data);
        onStatusMessage("KARVION AI Concierge settings saved & synced live.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSaveKbEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/ai-knowledge/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(kbForm),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        onStatusMessage(json?.error?.message || "Failed to save knowledge entry.");
        return;
      }
      onStatusMessage(`Knowledge entry "${json.data.entry.title}" saved.`);
      setKbForm({
        id: "",
        category: "Services",
        title: "",
        content: "",
        source: "Admin Entry",
        sourceUrl: "/services/",
        status: "Active",
      });
      await loadAll();
    } finally {
      setSaving(false);
    }
  };

  const handleDocUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/ai-knowledge/", { method: "POST", body: fd });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      onStatusMessage(json?.error?.message || "Document upload failed.");
      return;
    }
    onStatusMessage(`Extracted text from "${file.name}". Review & click Approve to publish into RAG.`);
    await loadAll();
  };

  const handleApproveDoc = async (doc: AiKnowledgeDocument) => {
    const res = await fetch("/api/admin/ai-knowledge/", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "approveDocument",
        docId: doc.id,
        category: "Technical",
        title: doc.fileName.replace(/\.[^.]+$/, ""),
        extractedText: doc.extractedText,
        sourceUrl: "/docs/",
      }),
    });
    if (res.ok) {
      onStatusMessage(`Document "${doc.fileName}" approved & indexed into Knowledge Base.`);
      await loadAll();
    }
  };

  const filteredKbEntries = useMemo(() => {
    const q = kbSearch.trim().toLowerCase();
    return kbEntries.filter((e) => {
      if (kbFilterCat !== "ALL" && e.category !== kbFilterCat) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.source.toLowerCase().includes(q)
      );
    });
  }, [kbEntries, kbFilterCat, kbSearch]);

  if (loading && !overview) {
    return (
      <div className="liquid-glass rounded-3xl p-8 border border-white/10 text-xs text-neutral-400 font-mono-tech flex items-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#89AACC]" />
        Loading KARVION AI Control Center &amp; Knowledge Base...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Studio Banner */}
      <div className="relative rounded-3xl p-6 border border-sky-400/20 bg-gradient-to-br from-[#0b101b] to-[#06080d] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-wrap items-center justify-between gap-4 overflow-hidden">
        <div className="laser-divider absolute top-0 inset-x-0 pointer-events-none" aria-hidden="true" />
        <div>
          <div className="text-[10.5px] font-tech font-semibold uppercase tracking-[0.18em] text-sky-300 flex items-center gap-1.5">
            <Bot className="w-4 h-4" />
            KARVION AI CONTROL CENTER &amp; KNOWLEDGE CENTER
          </div>
          <h2 className="font-tech text-xl sm:text-2xl font-bold tracking-tight text-white mt-1">
            Enterprise AI Concierge, Grounded RAG Docs &amp; Governance
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Control assistant behavior, upload verified documents, inspect conversation sources, eliminate unanswered gaps, and manage AI leads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-full text-[11px] font-mono-tech border ${
              geminiStatus?.configured
                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 border-amber-500/30"
            }`}
          >
            {geminiStatus?.configured
              ? `${config?.model || "gemini-2.5-flash"} (${geminiStatus.source})`
              : "Fallback RAG Active (Add Gemini Key)"}
          </span>
          <button
            type="button"
            onClick={() => void loadAll()}
            className="px-3.5 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-[#090e18]/90 border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
        {[
          { id: "overview" as const, label: "Overview & Telemetry", icon: Activity },
          { id: "knowledge" as const, label: `Knowledge Center (${kbEntries.length})`, icon: BookOpen },
          { id: "conversations" as const, label: `Conversations & Unanswered (${conversations.length})`, icon: MessageSquare },
          { id: "settings" as const, label: "AI Config & Appearance", icon: Sliders },
          { id: "leads" as const, label: `AI Leads (${leads.length})`, icon: Briefcase },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`relative px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                active ? "text-white font-semibold" : "text-slate-400 hover:text-slate-100"
              }`}
            >
              {active ? (
                <motion.span
                  layoutId="ai-subtab-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-xl bg-sky-400/[0.16] border border-sky-400/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                />
              ) : null}
              <Icon className={`relative w-3.5 h-3.5 ${active ? "text-sky-300" : "text-slate-400"}`} />
              <span className="relative">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW & TELEMETRY */}
      {subTab === "overview" && overview ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Total Conversations", value: overview.totalConversations, tone: "text-white" },
              { label: "Active (30m)", value: overview.activeConversations, tone: "text-[#89AACC]" },
              { label: "Avg Response (ms)", value: `${overview.avgLatencyMs} ms`, tone: "text-[#C8D1DC]" },
              { label: "24h AI Requests", value: overview.requests24h, tone: "text-white" },
              { label: "Est. 24h Cost", value: `$${overview.estimatedCostUsd}`, tone: "text-emerald-300" },
              { label: "Gemini Calls (24h)", value: overview.geminiCalls24h, tone: "text-[#4E85BF]" },
              { label: "Failed Requests", value: overview.failedRequests24h, tone: overview.failedRequests24h > 0 ? "text-red-400" : "text-neutral-400" },
              { label: "Unanswered", value: overview.unansweredCount, tone: overview.unansweredCount > 0 ? "text-amber-300" : "text-emerald-300" },
              { label: "Leads Generated", value: overview.leadsGenerated, tone: "text-emerald-300" },
              { label: "Tokens (24h)", value: overview.tokens24h, tone: "text-[#89AACC]" },
            ].map((kpi) => (
              <div key={kpi.label} className="kinetic-card rounded-2xl p-4 bg-[#0b101b]/90 border border-white/[0.09] hover:border-sky-400/35 transition-all">
                <div className="text-[10.5px] font-mono-tech uppercase tracking-wider text-slate-400">{kpi.label}</div>
                <div className={`font-tech text-2xl font-bold tabular-nums mt-1.5 ${kpi.tone}`}>{kpi.value}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-mono-tech text-[#89AACC] uppercase">Detected Visitor Intents</div>
              {overview.topIntents.length === 0 ? (
                <p className="text-xs text-neutral-400">No conversations logged yet.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {overview.topIntents.map((item) => (
                    <div key={item.intent} className="flex justify-between py-1.5 border-b border-white/5">
                      <span className="font-mono-tech text-neutral-200">{item.intent}</span>
                      <span className="text-[#89AACC] font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-mono-tech text-[#89AACC] uppercase">Popular Visitor Questions</div>
              {overview.popularQuestions.length === 0 ? (
                <p className="text-xs text-neutral-400">No questions recorded yet.</p>
              ) : (
                <div className="space-y-2 text-xs">
                  {overview.popularQuestions.map((q, idx) => (
                    <div key={idx} className="flex justify-between gap-3 py-1.5 border-b border-white/5">
                      <span className="text-neutral-200 truncate">{q.question}</span>
                      <span className="text-[#89AACC] font-mono-tech shrink-0">{q.count}x</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* 2. KARVION AI KNOWLEDGE CENTER */}
      {subTab === "knowledge" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Add / Edit Entry */}
            <form onSubmit={handleSaveKbEntry} className="lg:col-span-7 liquid-glass rounded-3xl p-6 border border-white/10 space-y-3 text-xs">
              <div className="text-sm font-semibold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#89AACC]" />
                {kbForm.id ? "Edit Knowledge Entry" : "Add Verified Knowledge Entry"}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  aria-label="Knowledge category"
                  value={kbForm.category}
                  onChange={(e) => setKbForm({ ...kbForm, category: e.target.value as AiKnowledgeCategory })}
                  className="bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  {KB_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Entry Title *"
                  value={kbForm.title}
                  onChange={(e) => setKbForm({ ...kbForm, title: e.target.value })}
                  className="sm:col-span-2 bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <textarea
                required
                rows={4}
                placeholder="Verified factual company/technical information..."
                value={kbForm.content}
                onChange={(e) => setKbForm({ ...kbForm, content: e.target.value })}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  placeholder="Source Label"
                  value={kbForm.source}
                  onChange={(e) => setKbForm({ ...kbForm, source: e.target.value })}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
                <input
                  placeholder="Verified Route (/services/...)"
                  value={kbForm.sourceUrl}
                  onChange={(e) => setKbForm({ ...kbForm, sourceUrl: e.target.value })}
                  className="bg-white/5 border border-white/15 rounded-xl px-3 py-2 font-mono-tech text-white"
                />
                <select
                  aria-label="Entry status"
                  value={kbForm.status}
                  onChange={(e) => setKbForm({ ...kbForm, status: e.target.value as "Active" | "Inactive" })}
                  className="bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Active">Active (Indexed)</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={saving} className="px-4 py-2 rounded-full bg-gradient-to-r from-[#4E85BF] to-[#89AACC] text-[#0A0A0A] font-semibold cursor-pointer">
                  {kbForm.id ? "Update Entry" : "Save Knowledge Entry"}
                </button>
                {kbForm.id ? (
                  <button
                    type="button"
                    onClick={() =>
                      setKbForm({ id: "", category: "Services", title: "", content: "", source: "Admin Entry", sourceUrl: "/services/", status: "Active" })
                    }
                    className="px-4 py-2 rounded-full bg-white/5 text-neutral-300 cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                ) : null}
              </div>
            </form>

            {/* Document Upload & Safe Text Extraction + RAG Test */}
            <div className="lg:col-span-5 space-y-4 text-xs">
              <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
                <div className="text-sm font-semibold text-white flex items-center gap-2">
                  <UploadCloud className="w-4 h-4 text-[#89AACC]" />
                  Upload Knowledge Document (PDF, TXT, MD)
                </div>
                <p className="text-neutral-400">
                  Safely extracts &amp; normalizes text server-side for review before indexing into RAG.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white hover:bg-white/15 cursor-pointer">
                  <FileText className="w-3.5 h-3.5 text-[#89AACC]" />
                  Choose Document (.pdf, .txt, .md)
                  <input
                    type="file"
                    accept=".pdf,.txt,.md,.markdown"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleDocUpload(f);
                      e.target.value = "";
                    }}
                  />
                </label>

                {kbDocs.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto pt-2">
                    {kbDocs.map((doc) => (
                      <div key={doc.id} className="rounded-xl bg-black/40 border border-white/10 p-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-white truncate">{doc.fileName}</span>
                          <span className="text-[10px] font-mono-tech text-[#89AACC]">{doc.status}</span>
                        </div>
                        <p className="text-[11px] text-neutral-400 line-clamp-2">{doc.extractedText}</p>
                        <div className="flex gap-2 pt-1">
                          {doc.status !== "Approved" ? (
                            <button
                              type="button"
                              onClick={() => void handleApproveDoc(doc)}
                              className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 text-[11px] cursor-pointer"
                            >
                              Approve &amp; Index
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/admin/ai-knowledge/?id=${encodeURIComponent(doc.id)}&kind=doc`, { method: "DELETE" });
                              await loadAll();
                            }}
                            className="px-2.5 py-1 rounded-full bg-red-500/15 text-red-300 text-[11px] cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* RAG Retrieval Preview Sandbox */}
              <div className="liquid-glass rounded-3xl p-5 border border-white/10 space-y-2.5">
                <div className="font-mono-tech text-[#89AACC] text-[11px] uppercase">
                  Test RAG Knowledge Retrieval
                </div>
                <div className="flex gap-2">
                  <input
                    placeholder="Ask sample question (e.g. penetration testing scope)"
                    value={ragPreviewQuery}
                    onChange={(e) => setRagPreviewQuery(e.target.value)}
                    className="flex-1 bg-white/5 border border-white/15 rounded-full px-3.5 py-1.5 text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!ragPreviewQuery.trim()) return;
                      const res = await fetch(
                        `/api/admin/ai-knowledge/?previewQuery=${encodeURIComponent(ragPreviewQuery.trim())}`
                      );
                      const j = await res.json().catch(() => null);
                      if (res.ok && j?.ok) setRagPreviewResults(j.data.previewMatches || []);
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#4E85BF] text-white font-semibold cursor-pointer"
                  >
                    Preview
                  </button>
                </div>
                {ragPreviewResults.length > 0 ? (
                  <div className="space-y-1.5 pt-1">
                    {ragPreviewResults.map((s) => (
                      <div key={s.id} className="text-[11px] bg-black/40 border border-white/10 rounded-xl px-3 py-1.5">
                        <span className="text-[#89AACC] font-mono-tech">[{s.type}]</span>{" "}
                        <strong className="text-white">{s.title}</strong>{" "}
                        <span className="text-neutral-400">({s.url})</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {/* Knowledge Entries Directory */}
          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(["ALL", ...KB_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setKbFilterCat(cat)}
                    className={`px-3 py-1 rounded-full font-mono-tech border cursor-pointer ${
                      kbFilterCat === cat
                        ? "bg-[#4E85BF]/20 text-white border-[#89AACC]"
                        : "bg-white/5 text-neutral-400 border-white/10"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2" />
                <input
                  type="search"
                  placeholder="Search knowledge..."
                  value={kbSearch}
                  onChange={(e) => setKbSearch(e.target.value)}
                  className="bg-white/5 border border-white/15 rounded-full pl-8 pr-3 py-1.5 text-white"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredKbEntries.map((entry) => (
                <div key={entry.id} className="rounded-2xl bg-[#14161B]/70 border border-white/10 p-4 flex flex-wrap justify-between gap-3">
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-white">{entry.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-[#89AACC]">
                        {entry.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono-tech ${entry.status === "Active" ? "bg-emerald-500/15 text-emerald-300" : "bg-neutral-500/20 text-neutral-400"}`}>
                        {entry.status}
                      </span>
                    </div>
                    <p className="text-neutral-300 leading-relaxed">{entry.content}</p>
                    <div className="text-[10px] font-mono-tech text-neutral-500">
                      Source: {entry.source} · Route: {entry.sourceUrl} · Updated: {entry.updatedAt.slice(0, 10)}
                    </div>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/admin/ai-knowledge/", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: entry.id, status: entry.status === "Active" ? "Inactive" : "Active" }),
                        });
                        await loadAll();
                      }}
                      className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-neutral-200 hover:text-white cursor-pointer"
                    >
                      {entry.status === "Active" ? "Disable" : "Activate"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setKbForm({
                          id: entry.id,
                          category: entry.category,
                          title: entry.title,
                          content: entry.content,
                          source: entry.source,
                          sourceUrl: entry.sourceUrl,
                          status: entry.status,
                        })
                      }
                      className="p-2 rounded-xl bg-white/5 border border-white/15 text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/ai-knowledge/?id=${encodeURIComponent(entry.id)}`, { method: "DELETE" });
                        await loadAll();
                      }}
                      className="p-2 rounded-xl bg-red-500/10 border border-red-500/25 text-red-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* 3. CONVERSATIONS, CITATIONS & UNANSWERED QUEUE */}
      {subTab === "conversations" ? (
        <div className="space-y-6 text-xs">
          {unanswered.length > 0 ? (
            <div className="liquid-glass rounded-3xl p-5 border border-amber-400/30 bg-amber-500/5 space-y-3">
              <div className="text-amber-300 font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Unanswered Questions Queue ({unanswered.length}) — Add verified answers to close gaps
              </div>
              <div className="space-y-2">
                {unanswered.slice(0, 8).map((u) => (
                  <div key={u.messageId} className="rounded-xl bg-black/40 border border-white/10 p-3 flex flex-wrap justify-between gap-2 items-center">
                    <div>
                      <div className="text-white font-medium">&ldquo;{u.question}&rdquo;</div>
                      <div className="text-[11px] text-slate-400 tabular-nums">Asked: {formatIstDateTime(u.askedAt)}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setKbForm({
                          id: "",
                          category: "FAQs",
                          title: u.question.slice(0, 120),
                          content: "",
                          source: "Unanswered Question Resolution",
                          sourceUrl: "/faq/",
                          status: "Active",
                        });
                        setSubTab("knowledge");
                      }}
                      className="px-3 py-1.5 rounded-full bg-[#4E85BF] text-white font-semibold cursor-pointer"
                    >
                      Add to Knowledge Base
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 liquid-glass rounded-3xl p-5 border border-white/10 space-y-3 max-h-[540px] overflow-y-auto">
              <div className="font-mono-tech text-[#89AACC] uppercase text-[11px]">
                Recent Visitor Sessions
              </div>
              {conversations.length === 0 ? (
                <p className="text-neutral-400">No conversations recorded yet.</p>
              ) : (
                conversations.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-2xl p-3.5 border transition-colors ${
                      selectedConvId === c.id
                        ? "bg-[#4E85BF]/15 border-[#89AACC]"
                        : "bg-white/[0.03] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => void loadConversationMessages(c.id)}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <div className="font-semibold text-white truncate">{c.summary || c.pagePath}</div>
                        <div className="text-[10px] font-mono-tech text-neutral-400 mt-1 tabular-nums">
                          {c.intent} · {c.messageCount} {c.messageCount === 1 ? "msg" : "msgs"} · Lead: {c.leadStatus} {c.leadRef ? `(${c.leadRef})` : ""}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetch(`/api/admin/ai-concierge/?conversationId=${encodeURIComponent(c.id)}`, {
                            method: "DELETE",
                          });
                          if (selectedConvId === c.id) {
                            setSelectedConvId("");
                            setConvMessages([]);
                          }
                          await loadAll();
                        }}
                        aria-label="Delete conversation"
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/15 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="lg:col-span-7 liquid-glass rounded-3xl p-5 border border-white/10 space-y-3 max-h-[540px] overflow-y-auto">
              <div className="font-mono-tech text-[#89AACC] uppercase text-[11px]">
                Transcript &amp; Verified Sources Used
              </div>
              {convMessages.length === 0 ? (
                <p className="text-neutral-400">Select a conversation on the left to inspect messages and RAG source citations.</p>
              ) : (
                convMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-2xl p-3.5 border space-y-1.5 ${
                      m.role === "user"
                        ? "bg-white/5 border-white/15"
                        : "bg-[#14161B] border-[#89AACC]/25"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#89AACC]">
                      <span>{m.role === "user" ? "VISITOR" : `KARVION AI (${m.providerUsed})`}</span>
                      <span>
                        {m.latencyMs ? `${m.latencyMs}ms · ` : ""}
                        {m.createdAt.slice(11, 19)}
                        {m.isUnanswered ? " · UNANSWERED" : ""}
                      </span>
                    </div>
                    <p className="text-neutral-200 whitespace-pre-line">{m.content}</p>
                    {m.sources && m.sources.length > 0 ? (
                      <div className="pt-1.5 flex flex-wrap gap-1.5">
                        {m.sources.map((s) => (
                          <span key={s.id} className="px-2 py-0.5 rounded bg-black/50 border border-white/10 text-[10px] font-mono-tech text-neutral-300">
                            {s.type}: {s.title} ({s.url})
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* 4. AI CONFIGURATION & APPEARANCE */}
      {subTab === "settings" && config ? (
        <div className="space-y-6 text-xs">
          {/* Encrypted API Key Vault */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSavingKey(true);
              try {
                const res = await fetch("/api/admin/popup-ai/", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "saveKey", apiKey: apiKeyInput.trim() }),
                });
                const j = await res.json().catch(() => null);
                if (res.ok && j?.ok) {
                  setGeminiStatus(j.data);
                  setApiKeyInput("");
                  onStatusMessage("Google Gemini API key encrypted & saved cleanly.");
                } else {
                  onStatusMessage(j?.error?.message || "Invalid key.");
                }
              } finally {
                setSavingKey(false);
              }
            }}
            className="liquid-glass rounded-3xl p-6 border border-[#89AACC]/25 space-y-3"
          >
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#89AACC]" />
              Google Gemini API Key (AES-256-GCM Server Vault)
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="password"
                autoComplete="off"
                placeholder="Paste AIza... Gemini API key (shared across all site AI features)"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="flex-1 min-w-[260px] bg-white/5 border border-white/15 rounded-full px-4 py-2 font-mono-tech text-white"
              />
              <button
                type="submit"
                disabled={savingKey || !apiKeyInput.trim()}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#4E85BF] to-[#89AACC] text-[#0A0A0A] font-semibold cursor-pointer disabled:opacity-50"
              >
                {savingKey ? "Encrypting..." : "Save Encrypted Key"}
              </button>
            </div>
          </form>

          {/* Main Concierge Settings Form */}
          <form onSubmit={handleSaveConfig} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-5">
            <div className="text-sm font-semibold text-white flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#89AACC]" />
              Model, Behavior, Rate Limits &amp; Appearance
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
                  className="accent-[#89AACC]"
                />
                <span>Enable KARVION AI Concierge on Public Site</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.maintenanceMode}
                  onChange={(e) => setConfig({ ...config, maintenanceMode: e.target.checked })}
                  className="accent-amber-400"
                />
                <span>Activate Maintenance Mode</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.storeConversations}
                  onChange={(e) => setConfig({ ...config, storeConversations: e.target.checked })}
                  className="accent-[#89AACC]"
                />
                <span>Store Session History (With Retention Expiry)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Assistant Display Name</label>
                <input
                  value={config.assistantName}
                  onChange={(e) => setConfig({ ...config, assistantName: e.target.value })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Primary Gemini Model</label>
                <select
                  aria-label="Primary Gemini model"
                  value={config.model}
                  onChange={(e) => setConfig({ ...config, model: e.target.value as AiConciergeConfig["model"] })}
                  className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Recommended Fast)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (Deep Reasoning)</option>
                  <option value="gemini-2.0-flash">gemini-2.0-flash (Fallback Speed)</option>
                </select>
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Personality</label>
                <select
                  aria-label="Assistant personality"
                  value={config.personality}
                  onChange={(e) => setConfig({ ...config, personality: e.target.value as AiConciergeConfig["personality"] })}
                  className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="executive">Executive Enterprise</option>
                  <option value="friendly">Friendly Concierge</option>
                  <option value="technical">Technical Architect</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono-tech text-neutral-400 mb-1">Welcome Greeting</label>
              <textarea
                rows={4}
                value={config.welcomeMessage}
                onChange={(e) => setConfig({ ...config, welcomeMessage: e.target.value })}
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="block font-mono-tech text-neutral-400 mb-1">
                Suggested Welcome Prompts (comma-separated)
              </label>
              <input
                value={config.suggestedPrompts.join(", ")}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    suggestedPrompts: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Temperature ({config.temperature})</label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={config.temperature}
                  onChange={(e) => setConfig({ ...config, temperature: Number(e.target.value) })}
                  className="w-full accent-[#89AACC] mt-2"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Max Tokens</label>
                <input
                  type="number"
                  min={200}
                  max={2048}
                  value={config.maxOutputTokens}
                  onChange={(e) => setConfig({ ...config, maxOutputTokens: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Hourly IP Limit</label>
                <input
                  type="number"
                  min={5}
                  max={200}
                  value={config.rateLimitPerHour}
                  onChange={(e) => setConfig({ ...config, rateLimitPerHour: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Retention (Days)</label>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={config.retentionDays}
                  onChange={(e) => setConfig({ ...config, retentionDays: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Launcher Corner</label>
                <select
                  aria-label="Launcher corner"
                  value={config.launcherPosition}
                  onChange={(e) =>
                    setConfig({ ...config, launcherPosition: e.target.value as "bottom-right" | "bottom-left" })
                  }
                  className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                </select>
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Launcher Size</label>
                <select
                  aria-label="Launcher size"
                  value={config.launcherSize}
                  onChange={(e) =>
                    setConfig({ ...config, launcherSize: e.target.value as "compact" | "standard" | "large" })
                  }
                  className="w-full bg-[#14161B] border border-white/15 rounded-xl px-3 py-2 text-white"
                >
                  <option value="compact">Compact</option>
                  <option value="standard">Standard</option>
                  <option value="large">Large</option>
                </select>
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Width (px)</label>
                <input
                  type="number"
                  min={340}
                  max={560}
                  value={config.windowWidthPx}
                  onChange={(e) => setConfig({ ...config, windowWidthPx: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block font-mono-tech text-neutral-400 mb-1">Height (px)</label>
                <input
                  type="number"
                  min={420}
                  max={760}
                  value={config.windowHeightPx}
                  onChange={(e) => setConfig({ ...config, windowHeightPx: Number(e.target.value) })}
                  className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#4E85BF] to-[#89AACC] text-[#0A0A0A] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save AI Concierge Configuration
            </button>
          </form>
        </div>
      ) : null}

      {/* 5. AI-GENERATED LEADS & HANDOFFS */}
      {subTab === "leads" ? (
        <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-semibold text-white">
              AI Concierge Submitted Inquiries &amp; Handoffs ({leads.length})
            </div>
            <a
              href="/api/admin/ai-concierge/?export=csv"
              className="px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/15 inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#89AACC]" /> Export CSV
            </a>
          </div>
          {leads.length === 0 ? (
            <p className="text-neutral-400">No leads submitted from AI Concierge yet.</p>
          ) : (
            <div className="space-y-2.5">
              {leads.map((l) => (
                <div key={String(l.id)} className="rounded-2xl bg-[#14161B]/70 border border-white/10 p-4 flex flex-wrap justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-[#89AACC]">{String(l.reference_code)}</span>
                      <span className="font-semibold text-white">{String(l.project_title)}</span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono-tech">
                        {String(l.status)}
                      </span>
                    </div>
                    <div className="text-neutral-300 mt-1">
                      {String(l.full_name)} · {String(l.email)} · {String(l.kind)} ({String(l.source_path)})
                    </div>
                  </div>
                  <div className="text-[11px] font-mono-tech text-neutral-500">{String(l.received_at)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
