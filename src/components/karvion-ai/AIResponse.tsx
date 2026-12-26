"use client";

import React, { useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Copy, RefreshCw, RotateCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import {
  ActionCard,
  ContactCard,
  EditorialMarkdown,
  ResponseLinksRow,
  ServiceCard,
  SourceCard,
  StatusCard,
  TechnicalCapabilityCard,
} from "@/components/karvion-ai/ResponseCards";
import type { ChatMessage } from "@/components/karvion-ai/types";

interface AIResponseProps {
  message: ChatMessage;
  assistantName: string;
  isLatest: boolean;
  loading: boolean;
  reducedMotion: boolean;
  onNavigate: () => void;
  onOpenProjectBrief: () => void;
  onOpenHumanSupport: () => void;
  onFeedback: (msgId: string, value: 1 | -1) => void;
  onRegenerate?: () => void;
  onRetry?: (prompt: string) => void;
}

export function AIResponse({
  message,
  isLatest,
  loading,
  onNavigate,
  onOpenProjectBrief,
  onOpenHumanSupport,
  onFeedback,
  onRegenerate,
  onRetry,
}: AIResponseProps) {
  const [copied, setCopied] = useState(false);
  const [expandedText, setExpandedText] = useState(false);

  const isLong = message.text.length > 680;
  const displayedText =
    isLong && !expandedText ? `${message.text.slice(0, 620).trimEnd()}...` : message.text;

  const detectedRef = useMemo(() => {
    const m = message.text.match(/KT-(?:ENQ|TKT)-\d{4}-\d{4}(?:-[A-F0-9]+)?/);
    return m ? m[0] : null;
  }, [message.text]);

  const primaryServiceSource = useMemo(
    () => (message.sources || []).find((s) => s.type === "Service" || s.type === "Product"),
    [message.sources]
  );

  const relevantSources = useMemo(() => {
    const all = message.sources || [];
    if (primaryServiceSource) {
      return all.filter((s) => s.id !== primaryServiceSource.id).slice(0, 2);
    }
    return all.slice(0, 2);
  }, [message.sources, primaryServiceSource]);

  const showContactCard = message.intent === "contact_request";
  const showSecurityCapabilityCard =
    !primaryServiceSource &&
    message.intent === "technical_question" &&
    message.links &&
    message.links[0];

  const handleCopy = () => {
    navigator.clipboard?.writeText(message.text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className="space-y-3" aria-label="Karvion reply">
      <div className="flex items-center gap-2">
        <KarvionBrandEmblem size={22} />
        <span className="text-xs font-semibold text-white">Karvion</span>
      </div>

      <div className="pl-3.5 border-l border-white/10 space-y-3">
        <EditorialMarkdown text={displayedText} onNavigate={onNavigate} />

        {isLong ? (
          <button
            type="button"
            onClick={() => setExpandedText((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#93c5fd] hover:text-white cursor-pointer"
          >
            {expandedText ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Read full answer
              </>
            )}
          </button>
        ) : null}

        {message.isError && message.retryPrompt && onRetry ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => onRetry(message.retryPrompt!)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#151821] border border-white/15 hover:border-white/30 text-xs font-medium text-white cursor-pointer disabled:opacity-50"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#93c5fd]" />
            Retry
          </button>
        ) : null}

        {detectedRef ? <StatusCard referenceCode={detectedRef} onNavigate={onNavigate} /> : null}

        {primaryServiceSource ? (
          <ServiceCard
            title={primaryServiceSource.title}
            description={primaryServiceSource.excerpt}
            href={primaryServiceSource.url}
            onNavigate={onNavigate}
          />
        ) : showSecurityCapabilityCard && message.links?.[0] ? (
          <TechnicalCapabilityCard
            title={message.links[0].label}
            summary="Review service scope and engineering details."
            href={message.links[0].href}
            onNavigate={onNavigate}
          />
        ) : null}

        {showContactCard ? <ContactCard onNavigate={onNavigate} /> : null}

        {relevantSources.length > 0 ? (
          <div className="space-y-1.5 pt-0.5">
            {relevantSources.map((src) => (
              <SourceCard key={src.id} source={src} onNavigate={onNavigate} />
            ))}
          </div>
        ) : message.links && message.links.length > 0 && !primaryServiceSource ? (
          <ResponseLinksRow links={message.links} onNavigate={onNavigate} />
        ) : null}

        {message.suggestedAction === "open_project_brief" ||
        message.suggestedAction === "offer_lead_capture" ? (
          <ActionCard
            mode="project_brief"
            label={
              /security|pentest/i.test(message.text)
                ? "Discuss a security assessment"
                : "Open project brief form"
            }
            subtitle="Prepare a structured brief for our engineering team"
            onTrigger={onOpenProjectBrief}
          />
        ) : message.suggestedAction === "offer_human_handoff" && !showContactCard ? (
          <ActionCard
            mode="human_support"
            label="Connect with our team"
            subtitle="See contact channels or send your notes directly"
            onTrigger={onOpenHumanSupport}
          />
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-neutral-400">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy reply"
              className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/[0.06] text-[11px] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>

            {isLatest && onRegenerate && !message.isError ? (
              <button
                type="button"
                disabled={loading}
                onClick={onRegenerate}
                aria-label="Retry reply"
                className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white/[0.06] text-[11px] transition-colors cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Refresh</span>
              </button>
            ) : null}
          </div>

          {message.id ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onFeedback(message.id!, 1)}
                aria-label="Mark reply helpful"
                className={`p-1.5 rounded hover:bg-white/[0.06] transition-colors cursor-pointer ${
                  message.feedback === 1 ? "text-emerald-400" : "text-neutral-400 hover:text-white"
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id!, -1)}
                aria-label="Mark reply not helpful"
                className={`p-1.5 rounded hover:bg-white/[0.06] transition-colors cursor-pointer ${
                  message.feedback === -1 ? "text-red-400" : "text-neutral-400 hover:text-white"
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
