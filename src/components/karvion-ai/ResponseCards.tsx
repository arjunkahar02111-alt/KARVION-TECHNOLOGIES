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
          className="px-1.5 py-0.5 rounded bg-[#151821] border border-white/10 font-mono-tech text-[11.5px] text-[#93c5fd]"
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
          className="text-[#93c5fd] hover:underline font-medium"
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
          className="text-[#93c5fd] hover:underline font-mono-tech text-[12px] break-all"
        >
          {part}
        </Link>
      );
    }
    if (/^KT-(?:ENQ|TKT)-\d{4}-\d{4}/.test(part)) {
      return (
        <span
          key={idx}
          className="inline-block px-2 py-0.5 rounded bg-[#151821] border border-white/10 font-mono-tech text-[11.5px] font-semibold text-[#93c5fd] whitespace-nowrap"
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
    <div className="my-2.5 rounded-lg bg-[#09090b] border border-white/10 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#111318] border-b border-white/10">
        <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-neutral-400">
          <Terminal className="w-3 h-3 text-[#93c5fd]" />
          {language || "code"}
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(code).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-neutral-300 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? "COPIED" : "COPY"}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto font-mono-tech text-[11.5px] leading-[1.55] text-neutral-200">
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
  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[13.5px] leading-[1.65] text-neutral-300">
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
                        className="mt-[9px] w-1.5 h-1.5 rounded-full bg-[#60a5fa] shrink-0"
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
                        className="mt-[9px] w-1.5 h-1.5 rounded-full bg-[#60a5fa] shrink-0"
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
      className="group block p-3.5 rounded-xl bg-[#111318] border border-white/10 hover:border-white/25 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#93c5fd]">
            <Cpu className="w-3 h-3" />
            <span>Service</span>
          </div>
          <div className="text-[13px] font-semibold text-white group-hover:text-[#93c5fd] transition-colors">
            {title}
          </div>
          {description ? (
            <p className="text-xs leading-relaxed text-neutral-400 line-clamp-2">{description}</p>
          ) : null}
        </div>
        <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-white shrink-0 mt-0.5" />
      </div>
      <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#93c5fd] group-hover:text-white">
        <span>View details</span>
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
    <div className="p-3.5 rounded-xl bg-[#111318] border border-white/10 border-l-2 border-l-[#60a5fa] space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#93c5fd]">
          <ShieldCheck className="w-3.5 h-3.5" />
          Technical Scope
        </span>
        <Link
          href={href}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 text-xs text-[#93c5fd] hover:text-white"
        >
          <span>Details</span>
          <ArrowUpRight className="w-3 h-3" />
        </Link>
      </div>
      <div className="text-[12.5px] font-semibold text-white">{title}</div>
      <p className="text-xs leading-relaxed text-neutral-400">{summary}</p>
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
      className="group flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-[#111318] border border-white/10 hover:border-white/25 transition-colors"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <FileText className="w-3 h-3 text-[#93c5fd] shrink-0" />
          <span className="text-[10.5px] text-neutral-400">
            {source.type}
          </span>
        </div>
        <div className="text-xs font-medium text-neutral-200 group-hover:text-white truncate mt-0.5">
          {source.title}
        </div>
      </div>
      <span className="inline-flex items-center gap-1 text-xs text-[#93c5fd] group-hover:text-white shrink-0">
        Open <ArrowRight className="w-3 h-3" />
      </span>
    </Link>
  );
}

export function ContactCard({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="p-3.5 rounded-xl bg-[#111318] border border-white/10 space-y-2.5">
      <div className="text-xs font-medium text-[#93c5fd]">
        Direct Contact
      </div>
      <div className="space-y-1.5 text-xs text-neutral-300">
        <div className="flex items-center gap-2">
          <Mail className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
          <a href="mailto:admin@karviontechnologies.in" className="text-white hover:text-[#93c5fd] font-mono-tech">
            admin@karviontechnologies.in
          </a>
        </div>
        <div className="flex items-center gap-2 text-neutral-400">
          <Clock className="w-3.5 h-3.5 text-[#93c5fd] shrink-0" />
          <span>Mon – Sat · 09:30 – 19:00 IST (UTC +5:30)</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pt-1">
        <Link
          href="/contact/"
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#09090b] border border-white/10 hover:border-white/25 text-xs text-white"
        >
          Contact Form <ArrowUpRight className="w-3 h-3 text-[#93c5fd]" />
        </Link>
        <Link
          href="/track-enquiry/"
          onClick={onNavigate}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#09090b] border border-white/10 hover:border-white/25 text-xs text-neutral-300"
        >
          Track Enquiry <ArrowUpRight className="w-3 h-3 text-[#93c5fd]" />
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
    <div className="p-3.5 rounded-xl bg-[#111318] border border-white/10 border-l-2 border-l-emerald-400 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-emerald-400">
          Enquiry Reference Recorded
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(referenceCode).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          }}
          className="inline-flex items-center gap-1 text-xs text-neutral-300 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : "Copy Ref"}
        </button>
      </div>
      <div className="font-mono-tech text-sm font-semibold text-white tracking-wider">
        {referenceCode}
      </div>
      <Link
        href={`/track-enquiry/?ref=${encodeURIComponent(referenceCode)}`}
        onClick={onNavigate}
        className="inline-flex items-center gap-1 text-xs text-[#93c5fd] hover:underline"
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
      className="group w-full flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#111318] border border-white/15 hover:border-white/30 text-left transition-colors cursor-pointer"
    >
      <div className="flex items-start gap-2.5 min-w-0">
        {isBrief ? (
          <Briefcase className="w-4 h-4 text-[#93c5fd] shrink-0 mt-0.5" />
        ) : (
          <Headphones className="w-4 h-4 text-[#93c5fd] shrink-0 mt-0.5" />
        )}
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold text-white">{label}</div>
          <div className="text-xs text-neutral-400 truncate">{subtitle}</div>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-white shrink-0" />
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
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#111318] border border-white/10 hover:border-white/25 text-xs text-neutral-200 hover:text-white transition-colors"
        >
          <span>{l.label}</span>
          <ArrowUpRight className="w-3 h-3 text-[#93c5fd]" />
        </Link>
      ))}
    </div>
  );
}
