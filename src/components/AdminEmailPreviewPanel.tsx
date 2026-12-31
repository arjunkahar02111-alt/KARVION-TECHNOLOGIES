"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Eye, Monitor, Moon, RefreshCw, Send, ShieldAlert, Smartphone, Sun } from "lucide-react";
import { formatIstDateTime } from "@/components/crm/crm-utils";

const TEMPLATE_OPTIONS = [
  { key: "enquiry_admin_alert", label: "01 · Admin Enquiry Notification" },
  { key: "enquiry_acknowledgement", label: "02 · Customer Enquiry Acknowledgement" },
  { key: "enquiry_status_update", label: "03 · Enquiry Status Update" },
  { key: "additional_info_request", label: "04 · Additional Information Request" },
  { key: "project_communication", label: "05 · Project Communication" },
  { key: "crm_client_reply", label: "06 · Direct CRM Client Reply" },
  { key: "ticket_confirmation", label: "07 · Support Ticket Confirmation" },
];

const STATUS_PREVIEW_OPTIONS = [
  "Received",
  "Under Review",
  "Additional Information Required",
  "Discussion Required",
  "Proposal Prepared",
  "In Progress",
  "Completed",
  "Closed",
];

interface PreviewPayload {
  templateKey: string;
  subject: string;
  preheader: string;
  html: string;
  text: string;
  htmlBytes: number;
  gmailClipRisk: boolean;
  validation: {
    passed: boolean;
    containsRawJson: boolean;
    unresolvedPlaceholders: string[];
    hasPlainTextAlternative: boolean;
    hasLogoAltText: boolean;
    hasOutlookVmlFallback: boolean;
  };
}

interface DnsAudit {
  domain: string;
  dnsReachable: boolean;
  mxRecords: string[];
  spf: { present: boolean; record: string | null };
  dmarc: { present: boolean; record: string | null };
  dkim: { checkedSelectors: string[]; detectedSelectors: string[]; note: string };
}

export function AdminEmailPreviewPanel({
  smtpStatus,
  emailLogs,
  onReload,
}: {
  smtpStatus: {
    configured?: boolean;
    host?: string | null;
    port?: number;
    userMasked?: string | null;
    adminNotificationEmail?: string;
    dnsAudit?: DnsAudit | null;
  } | null;
  emailLogs: Array<Record<string, string | number | null>>;
  onReload: () => void;
}) {
  const [templateKey, setTemplateKey] = useState("enquiry_acknowledgement");
  const [statusOverride, setStatusOverride] = useState("Under Review");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [appearance, setAppearance] = useState<"light" | "dark">("light");
  const [viewTab, setViewTab] = useState<"html" | "text">("html");
  const [preview, setPreview] = useState<PreviewPayload | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const [testEmailTo, setTestEmailTo] = useState("");
  const [sendingTest, setSendingTest] = useState(false);
  const [testMsg, setTestMsg] = useState("");

  const loadPreview = useCallback(async () => {
    setLoadingPreview(true);
    try {
      const res = await fetch("/api/admin/email-preview/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateKey,
          statusOverride: templateKey === "enquiry_status_update" ? statusOverride : undefined,
        }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok && json.data) {
        setPreview(json.data as PreviewPayload);
      }
    } finally {
      setLoadingPreview(false);
    }
  }, [templateKey, statusOverride]);

  useEffect(() => {
    void loadPreview();
  }, [loadPreview]);

  const darkModeSimHtml =
    preview && appearance === "dark"
      ? preview.html.replace(
          "</head>",
          `<style>
            body, .email-bg { background-color: #080D16 !important; }
            .email-card { background-color: #0B1424 !important; border-color: #1F2D45 !important; }
            .email-surface { background-color: #111C31 !important; border-color: #1F2D45 !important; }
            .email-border { border-color: #1F2D45 !important; }
            .email-text { color: #FFFFFF !important; }
            .email-muted { color: #C8D1DC !important; }
            .email-footer { background-color: #080D16 !important; border-top-color: #1F2D45 !important; }
          </style></head>`
        )
      : preview?.html || "";

  const sendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sendingTest) return;
    setSendingTest(true);
    setTestMsg("");
    try {
      const res = await fetch("/api/admin/email-test/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toEmail: testEmailTo, templateKey }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok || !d?.ok) {
        setTestMsg(d?.error?.message || "Test email failed.");
      } else if (d.data?.sent) {
        setTestMsg(`Delivered ${templateKey} test email to ${d.data.recipient}.`);
      } else if (d.data?.logged) {
        setTestMsg("SMTP not configured in .env yet — enterprise email logged to database.");
      } else {
        setTestMsg(`Delivery error (${d.data?.failureCategory || "SMTP"}): ${d.data?.error || "Check credentials."}`);
      }
      onReload();
    } finally {
      setSendingTest(false);
    }
  };

  const dnsAudit = smtpStatus?.dnsAudit;

  return (
    <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Enterprise Email Studio &amp; Deliverability</h2>
          <p className="text-xs text-neutral-400">
            Preview responsive corporate templates (desktop/mobile, light/dark), validate payloads, and test live SMTP dispatch.
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-mono-tech ${
            smtpStatus?.configured
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
          }`}
        >
          {smtpStatus?.configured ? `SMTP Active (${smtpStatus.host}:${smtpStatus.port})` : "SMTP Not Set in .env"}
        </span>
      </div>

      {/* SMTP & DNS Authentication Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
          <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#89AACC]">
            Transport Configuration
          </div>
          <div className="text-neutral-300">
            Admin Alerts Target:{" "}
            <span className="font-mono-tech text-white">{smtpStatus?.adminNotificationEmail || "admin@karviontechnologies.in"}</span>
          </div>
          <div className="text-neutral-300">
            SMTP Auth User:{" "}
            <span className="font-mono-tech text-neutral-200">{smtpStatus?.userMasked || "Not configured"}</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5">
          <div className="font-mono-tech text-[11px] uppercase tracking-wider text-[#89AACC]">
            Live Domain Authentication ({dnsAudit?.domain || "karviontechnologies.in"})
          </div>
          {dnsAudit?.dnsReachable ? (
            <div className="space-y-1 text-neutral-300">
              <div>
                SPF: <span className={dnsAudit.spf.present ? "text-emerald-300" : "text-amber-300"}>{dnsAudit.spf.present ? "Present" : "Missing"}</span>
                {" · "}
                DKIM: <span className={dnsAudit.dkim.detectedSelectors.length > 0 ? "text-emerald-300" : "text-amber-300"}>{dnsAudit.dkim.detectedSelectors.length > 0 ? "Active" : "Verify"}</span>
                {" · "}
                DMARC: <span className={dnsAudit.dmarc.present ? "text-emerald-300" : "text-amber-300"}>{dnsAudit.dmarc.present ? "Present" : "Missing"}</span>
                {" · "}
                MX: <span className={dnsAudit.mxRecords.length > 0 ? "text-emerald-300" : "text-amber-300"}>{dnsAudit.mxRecords.length} record(s)</span>
              </div>
              <div className="text-[11px] text-neutral-400">{dnsAudit.dkim.note}</div>
            </div>
          ) : (
            <div className="text-neutral-400">
              DNS lookup unavailable in current offline/sandbox runtime. Verify SPF, DKIM, and DMARC in GoDaddy DNS.
            </div>
          )}
        </div>
      </div>

      {/* Preview Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Select email template to preview"
            value={templateKey}
            onChange={(e) => setTemplateKey(e.target.value)}
            className="bg-[#121318] border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white min-h-[40px]"
          >
            {TEMPLATE_OPTIONS.map((t) => (
              <option key={t.key} value={t.key}>
                {t.label}
              </option>
            ))}
          </select>

          {templateKey === "enquiry_status_update" ? (
            <select
              aria-label="Select sample status"
              value={statusOverride}
              onChange={(e) => setStatusOverride(e.target.value)}
              className="bg-[#121318] border border-white/20 rounded-xl px-3.5 py-2 text-xs text-white min-h-[40px]"
            >
              {STATUS_PREVIEW_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          ) : null}

          <button
            type="button"
            onClick={() => void loadPreview()}
            className="px-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-neutral-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingPreview ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-black/50 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer ${
                viewport === "desktop" ? "bg-[#087CFF] text-white" : "text-neutral-300"
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer ${
                viewport === "mobile" ? "bg-[#087CFF] text-white" : "text-neutral-300"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>

          <div className="inline-flex rounded-xl bg-black/50 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setAppearance("light")}
              className={`px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer ${
                appearance === "light" ? "bg-white text-black font-semibold" : "text-neutral-300"
              }`}
            >
              <Sun className="w-3.5 h-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => setAppearance("dark")}
              className={`px-2.5 py-1 rounded-lg text-xs inline-flex items-center gap-1 cursor-pointer ${
                appearance === "dark" ? "bg-[#0B1424] text-white border border-white/20" : "text-neutral-300"
              }`}
            >
              <Moon className="w-3.5 h-3.5" /> Dark
            </button>
          </div>

          <button
            type="button"
            onClick={() => setViewTab(viewTab === "html" ? "text" : "html")}
            className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/15 text-xs text-neutral-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-[#89AACC]" />
            {viewTab === "html" ? "Plain Text" : "HTML View"}
          </button>
        </div>
      </div>

      {/* Rendered Subject, Preheader & QA Validation */}
      {preview ? (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-black/45 border border-white/10 text-xs space-y-1.5">
            <div className="text-neutral-300">
              <span className="font-mono-tech text-[#89AACC]">Subject:</span>{" "}
              <span className="text-white font-medium">{preview.subject}</span>
            </div>
            <div className="text-neutral-400">
              <span className="font-mono-tech text-[#89AACC]">Preheader:</span> {preview.preheader}
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="inline-flex items-center gap-1 text-emerald-300 font-mono-tech">
                {preview.validation.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />}
                {preview.validation.passed ? "Template Validation Passed" : "Check Template Warnings"}
              </span>
              <span className="font-mono-tech text-neutral-400">
                Payload: {(preview.htmlBytes / 1024).toFixed(1)} KB / 102 KB Gmail limit
              </span>
              <span className="font-mono-tech text-neutral-400">
                Raw JSON: {preview.validation.containsRawJson ? "DETECTED" : "None"}
              </span>
              <span className="font-mono-tech text-neutral-400">
                Outlook VML CTA: {preview.validation.hasOutlookVmlFallback ? "Yes" : "No"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#05080f] border border-white/15 p-4 flex justify-center overflow-x-auto">
            {viewTab === "html" ? (
              <iframe
                title={`Email Preview: ${templateKey}`}
                sandbox=""
                srcDoc={darkModeSimHtml}
                style={{
                  width: viewport === "mobile" ? "375px" : "660px",
                  maxWidth: "100%",
                  height: "620px",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "12px",
                  backgroundColor: appearance === "dark" ? "#080D16" : "#F5F7FA",
                }}
              />
            ) : (
              <pre className="w-full max-h-[520px] overflow-auto p-4 rounded-xl bg-black/70 border border-white/10 text-xs font-mono-tech text-neutral-200 whitespace-pre-wrap">
                {preview.text}
              </pre>
            )}
          </div>
        </div>
      ) : null}

      {/* Send Test Email for Selected Template */}
      <form onSubmit={sendTestEmail} className="flex flex-wrap gap-2.5">
        <input
          type="email"
          required
          value={testEmailTo}
          onChange={(e) => setTestEmailTo(e.target.value)}
          placeholder="Enter recipient email to test selected template"
          className="flex-1 min-w-[240px] min-h-[44px] bg-white/5 border border-white/15 rounded-full px-4 py-2 text-xs text-white"
        />
        <button
          type="submit"
          disabled={sendingTest}
          className="min-h-[44px] px-5 py-2 rounded-full bg-[#087CFF] hover:bg-[#1a88ff] text-white font-semibold text-xs inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          {sendingTest ? "Sending..." : "Send Selected Template Test"}
        </button>
      </form>
      {testMsg ? <div className="text-xs text-[#89AACC]">{testMsg}</div> : null}

      {/* Structured Delivery & Failure Log */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-white">Transactional Email Dispatch Log</h3>
        <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
          {emailLogs.length === 0 ? (
            <p className="text-neutral-400">No email events logged yet.</p>
          ) : (
            emailLogs.map((l) => (
              <div
                key={String(l.id)}
                className="p-3 rounded-xl bg-white/[0.025] border border-white/5 flex flex-wrap justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div>
                    <span className="font-mono-tech text-[#89AACC] mr-2">[{String(l.status)}]</span>
                    <span className="text-white font-medium">{String(l.subject)}</span>
                    <span className="text-neutral-400 ml-2">&rarr; {String(l.recipient_email)}</span>
                  </div>
                  <div className="text-[11px] font-mono-tech text-neutral-400">
                    Template: {String(l.template_key)}
                    {l.reference_code ? ` · Ref: ${String(l.reference_code)}` : ""}
                    {l.failure_category ? ` · Category: ${String(l.failure_category)}` : ""}
                    {l.attempt_count ? ` · Attempts: ${String(l.attempt_count)}` : ""}
                  </div>
                </div>
                <span className="text-slate-400 font-mono-tech tabular-nums">
                  {formatIstDateTime(String(l.created_at || ""))}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
