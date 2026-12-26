"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  Clock,
  Copy,
  Cpu,
  FileText,
  Headphones,
  Mail,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { AiLinkItem, AiSourceItem } from "@/components/karvion-ai/types";

function renderInlineTokens(line: string, onNavigate?: () => void): React.ReactNode[] {
  const regex =
    /(\*\*[^*]+\*\*|`[^`]+`|https:\/\/www\.karviontechnologies\.in[^\s),]*|admin@karviontechnologies\.in|KT-(?:ENQ|TKT)-\d{4}-\d{4}(?:-[A-F0-9]+)?)/g;
  const tokens = line.split(regex);
  return tokens.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-[#151D2B] border border-[#202B3B] font-mono-tech text-[11.5px] text-[#00C8FF]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part === "admin@karviontechnologies.in") {
      return (
        <a
          key={idx}
          href="mailto:admin@karviontechnologies.in"
          className="text-[#00C8FF] hover:underline font-medium"
        >
          {part}
        </a>
      );
    }
    if (part.startsWith("https://www.karviontechnologies.in")) {
      const pathOnly = part.replace("https://www.karviontechnologies.in", "") || "/";
      return (
        <Link
          key={idx}
          href={pathOnly}
          onClick={onNavigate}
          className="text-[#00C8FF] hover:underline font-mono-tech text-[12px] break-all"
        >
          {part}
        </Link>
      );
    }
    if (/^KT-(?:ENQ|TKT)-\d{4}-\d{4}/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-block px-2 py-0.5 rounded bg-[#111827] border border-[#202B3B] font-mono-tech text-[11.5px] font-semibold text-[#00C8FF] whitespace-nowrap"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlock({ language, code }: { language?: string; code: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="my-2.5 rounded-lg bg-[#080D16] border border-[#202B3B] overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#111827] border-b border-[#202B3B]">
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#94A3B8]">
          <Terminal className="w-3 h-3 text-[#00C8FF]" />
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(code).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#C8D1DC] hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-[#16865B]" /> : <Copy className="w-3 h-3" />}
          {copied ? "COPIED" : "COPY"}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto font-mono-tech text-[11.5px] leading-[1.55] text-[#C8D1DC]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function EditorialMarkdown({
  text,
  onNavigate,
}: {
  text: string;
  onNavigate?: () => void;
}) {
  // Split fenced code blocks cleanly first
  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[13.5px] leading-[1.65] text-[#C8D1DC]">
      {segments.map((seg, sIdx) => {
        if (seg.startsWith("```") && seg.endsWith("```")) {
          const inner = seg.slice(3, -3);
          const firstNewline = inner.indexOf("\n");
          const lang = firstNewline > 0 ? inner.slice(0, firstNewline).trim() : "";
          const code = firstNewline > 0 ? inner.slice(firstNewline + 1).trimEnd() : inner.trim();
          return <CodeBlock key={sIdx} language={lang} code={code} />;
        }

        const blocks = seg.split(/\n{2,}/).filter((b) => b.trim().length > 0);
        return blocks.map((block, bIdx) => {
          const lines = block
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean);

          const isListBlock = lines.every((l) => /^(?:[•\-*]|\d+[.)])\s+/.test(l));
          if (isListBlock) {
            return (
              <ul key={`${sIdx}-${bIdx}`} className="space-y-1.5 pl-0.5 py-0.5">
                {lines.map((l, lIdx) => {
                  const cleaned = l.replace(/^(?:[•\-*]|\d+[.)])\s+/, "");
                  return (
                    <li key={lIdx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-[9px] w-1.5 h-1.5 rounded-sm bg-[#087CFF] shrink-0"
                      />
                      <span className="flex-1 min-w-0 break-words">
                        {renderInlineTokens(cleaned, onNavigate)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            );
          }

          return (
            <div key={`${sIdx}-${bIdx}`} className="space-y-1.5">
              {lines.map((l, lIdx) => {
                if (/^#{1,3}\s+/.test(l)) {
                  return (
                    <h4 key={lIdx} className="text-[13px] font-semibold text-white tracking-tight pt-1">
                      {l.replace(/^#{1,3}\s+/, "")}
                    </h4>
                  );
                }
                if (/^(?:[•\-*]|\d+[.)])\s+/.test(l)) {
                  const cleaned = l.replace(/^(?:[•\-*]|\d+[.)])\s+/, "");
                  return (
                    <div key={lIdx} className="flex items-start gap-2.5 pl-0.5">
                      <span
                        aria-hidden="true"
                        className="mt-[9px] w-1.5 h-1.5 rounded-sm bg-[#087CFF] shrink-0"
                      />
                      <span className="flex-1 min-w-0 break-words">
                        {renderInlineTokens(cleaned, onNavigate)}
                      </span>
                    </div>
                  );
                }
                return (
                  <p key={lIdx} className="break-words">
                    {renderInlineTokens(l, onNavigate)}
                  </p>
                );
              })}
            </div>
          );
        });
      })}
    </div>
  );
}

export function ServiceCard({
  title,
  description,
  href,
  onNavigate,
}: {
  title: string;
  description: string;
  href: string;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="group block p-3.5 rounded-xl bg-[#0B1424] border border-[#202B3B] hover:border-[#087CFF] transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5 font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#00C8FF]">
            <Cpu className="w-3 h-3" />
            <span>Service</span>
          </div>
          <div className="text-[13px] font-semibold text-white group-hover:text-[#00C8FF] transition-colors">
            {title}
          </div>
          {description ? (
            <p className="text-[11.5px] leading-[1.5] text-[#94A3B8] line-clamp-2">{description}</p>
          ) : null}
        </div>
        <ArrowUpRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#00C8FF] shrink-0 mt-0.5" />
      </div>
      <div className="mt-2.5 inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#087CFF] group-hover:text-[#00C8FF]">
        <span>Learn more</span>
        <ArrowRight className="w-3 h-3" />
      </div>
    </Link>
  );
}

export function TechnicalCapabilityCard({
  title,
  summary,
  href,
  onNavigate,
}: {
  title: string;
  summary: string;
  href: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="p-3.5 rounded-xl bg-[#0B1424] border border-[#202B3B] border-l-2 border-l-[#087CFF] space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#00C8FF]">
          <ShieldCheck className="w-3.5 h-3.5" />
          Technical Scope
        </span>
        <Link
          href={href}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#087CFF] hover:text-[#00C8FF]"
        >
          <span>Details</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="text-[12.5px] font-semibold text-white">{title}</div>
      <p className="text-[11.5px] leading-[1.55] text-[#94A3B8]">{summary}</p>
    </div>
  );
}

export function SourceCard({
  source,
  onNavigate,
}: {
  source: AiSourceItem;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={source.url}
      onClick={onNavigate}
      className="group flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#080D16] border border-[#202B3B] hover:border-[#087CFF] transition-colors"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <FileText className="w-3 h-3 text-[#00C8FF] shrink-0" />
          <span className="font-mono-tech text-[9px] uppercase tracking-[0.14em] text-[#94A3B8]">
            SOURCE · {source.type}
          </span>
        </div>
        <div className="text-[12px] font-medium text-[#C8D1DC] group-hover:text-white truncate mt-0.5">
          {source.title}
        </div>
      </div>
      <span className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#087CFF] group-hover:text-[#00C8FF] shrink-0">
        OPEN <ArrowRight className="w-3 h-3" />
      </span>
    </Link>
  );
}

export function ContactCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="p-3.5 rounded-xl bg-[#0B1424] border border-[#202B3B] space-y-2.5">
      <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#00C8FF]">
        VERIFIED COMPANY CONTACT
      </div>
      <div className="space-y-1.5 text-[12px] text-[#C8D1DC]">
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-[#087CFF] shrink-0" />
          <a href="mailto:admin@karviontechnologies.in" className="text-white hover:text-[#00C8FF] font-mono-tech">
            admin@karviontechnologies.in
          </a>
        </div>
        <div className="flex items-center gap-2 text-[#94A3B8]">
          <Clock className="w-3.5 h-3.5 text-[#087CFF] shrink-0" />
          <span>Mon – Sat · 09:30 – 19:00 IST (UTC +5:30)</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Link
          href="/contact/"
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] hover:border-[#087CFF] text-[11px] text-white"
        >
          Contact Form <ArrowUpRight className="w-3 h-3 text-[#00C8FF]" />
        </Link>
        <Link
          href="/track-enquiry/"
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] hover:border-[#087CFF] text-[11px] text-[#C8D1DC]"
        >
          Track Enquiry <ArrowUpRight className="w-3 h-3 text-[#00C8FF]" />
        </Link>
      </div>
    </div>
  );
}

export function StatusCard({
  referenceCode,
  onNavigate,
}: {
  referenceCode: string;
  onNavigate?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="p-3.5 rounded-xl bg-[#0B1424] border border-[#202B3B] border-l-2 border-l-[#16865B] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#16865B]">
          ENQUIRY REFERENCE RECORDED
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(referenceCode).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#C8D1DC] hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-[#16865B]" /> : <Copy className="w-3 h-3" />}
          {copied ? "COPIED" : "COPY REF"}
        </button>
      </div>
      <div className="font-mono-tech text-[13.5px] font-bold text-white tracking-wider">
        {referenceCode}
      </div>
      <Link
        href={`/track-enquiry/?ref=${encodeURIComponent(referenceCode)}`}
        onClick={onNavigate}
        className="inline-flex items-center gap-1 font-mono-tech text-[10.5px] text-[#00C8FF] hover:underline"
      >
        Open Enquiry Status Tracker <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}

export function ActionCard({
  mode,
  label,
  subtitle,
  onTrigger,
}: {
  mode: "project_brief" | "human_support";
  label: string;
  subtitle: string;
  onTrigger: () => void;
}) {
  const isBrief = mode === "project_brief";
  return (
    <button
      type="button"
      onClick={onTrigger}
      className="group w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#111827] border border-[#087CFF]/45 hover:border-[#087CFF] hover:bg-[#151D2B] text-left transition-colors cursor-pointer"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isBrief ? (
          <Briefcase className="w-4 h-4 text-[#00C8FF] shrink-0 mt-0.5" />
        ) : (
          <Headphones className="w-4 h-4 text-[#00C8FF] shrink-0 mt-0.5" />
        )}
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-white">{label}</div>
          <div className="text-[11px] text-[#94A3B8] truncate">{subtitle}</div>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-[#087CFF] group-hover:text-[#00C8FF] group-hover:translate-x-0.5 transition-all shrink-0" />
    </button>
  );
}

export function ResponseLinksRow({
  links,
  onNavigate,
}: {
  links: AiLinkItem[];
  onNavigate?: () => void;
}) {
  if (!links || links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-1">
      {links.slice(0, 3).map((l) => (
        <Link
          key={`${l.href}-${l.label}`}
          href={l.href}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#111827] border border-[#202B3B] hover:border-[#087CFF] text-[11px] font-medium text-[#C8D1DC] hover:text-white transition-colors"
        >
          <span>{l.label}</span>
          <ArrowUpRight className="w-3 h-3 text-[#00C8FF]" />
        </Link>
      ))}
    </div>
  );
}
