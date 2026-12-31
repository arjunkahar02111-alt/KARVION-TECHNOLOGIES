"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronDown, ChevronUp, Copy, RefreshCw, RotateCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { KarvionBrandEmblem } from "@/components/karvion-ai/KarvionBrandEmblem";
import { formatMessageTimestamp } from "@/components/karvion-ai/supportStatus";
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
  assistantName,
  isLatest,
  loading,
  reducedMotion,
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
  const displayedText = useMemo(() => {
    if (!isLong || expandedText) return message.text;
    const maxLen = 620;
    const slice = message.text.slice(0, maxLen);
    // Prefer cutting cleanly at a paragraph break, newline, or sentence end so markdown never slices mid-token.
    const paraBreak = slice.lastIndexOf("\n\n");
    const lineBreak = slice.lastIndexOf("\n");
    const sentenceBreak = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("? "), slice.lastIndexOf("! "));
    let cut = slice.length;
    if (paraBreak > maxLen * 0.45) {
      cut = paraBreak;
    } else if (lineBreak > maxLen * 0.55) {
      cut = lineBreak;
    } else if (sentenceBreak > maxLen * 0.55) {
      cut = sentenceBreak + 1;
    } else {
      const lastSpace = slice.lastIndexOf(" ");
      if (lastSpace > maxLen * 0.5) cut = lastSpace;
    }
    let trimmed = message.text.slice(0, cut).trimEnd();
    // Avoid leaving an unclosed bold marker like "**C..."
    const boldMatches = trimmed.match(/\*\*/g);
    if (boldMatches && boldMatches.length % 2 === 1) {
      const lastOpen = trimmed.lastIndexOf("**");
      trimmed = trimmed.slice(0, lastOpen).replace(/[•\-*]\s*$/, "").trimEnd();
    }
    return `${trimmed}…`;
  }, [isLong, expandedText, message.text]);

  // Detect any genuine reference code embedded in the assistant message
  const detectedRef = useMemo(() => {
    const m = message.text.match(/KT-(?:ENQ|TKT)-\d{4}-\d{4}(?:-[A-F0-9]+)?/);
    return m ? m[0] : null;
  }, [message.text]);

  // Select at most 1 primary contextual card (Service or Technical Capability) + up to 2 relevant Source Cards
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
    <motion.article
      initial={reducedMotion ? undefined : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-2.5 min-w-0"
      aria-label={`${assistantName} response`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <KarvionBrandEmblem size={22} state="complete" active={false} reducedMotion={reducedMotion} />
          <span className="font-tech text-[12px] font-bold tracking-[0.04em] text-white truncate">
            KARVION CONCIERGE
          </span>
        </div>
        {message.createdAt ? (
          <span className="text-[10.5px] text-slate-400 shrink-0">
            {formatMessageTimestamp(message.createdAt)}
          </span>
        ) : null}
      </div>

      <div className="pl-3.5 py-2.5 pr-3 rounded-r-xl border-l-2 border-sky-400/45 bg-[#0b101b]/55 space-y-3">
        <EditorialMarkdown text={displayedText} onNavigate={onNavigate} />

        {isLong ? (
          <button
            type="button"
            onClick={() => setExpandedText((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#89AACC] hover:text-white cursor-pointer"
          >
            {expandedText ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" /> Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" /> Read full response
              </>
            )}
          </button>
        ) : null}

        {/* Retry button on failed response */}
        {message.isError && message.retryPrompt && onRetry ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => onRetry(message.retryPrompt!)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.05] border border-[#89AACC]/45 hover:border-[#89AACC] text-xs font-medium text-white cursor-pointer disabled:opacity-50"
          >
            <RotateCw className="w-3.5 h-3.5 text-[#89AACC]" />
            Retry Request
          </button>
        ) : null}

        {/* Contextual Cards (curated, non-cluttered) */}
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
            summary="Review verified engineering specifications and architecture standards."
            href={message.links[0].href}
            onNavigate={onNavigate}
          />
        ) : null}

        {showContactCard ? <ContactCard onNavigate={onNavigate} /> : null}

        {relevantSources.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {relevantSources.map((src) => (
              <SourceCard key={src.id} source={src} onNavigate={onNavigate} />
            ))}
          </div>
        ) : message.links && message.links.length > 0 && !primaryServiceSource ? (
          <ResponseLinksRow links={message.links} onNavigate={onNavigate} />
        ) : null}

        {/* Contextual Next-Step Action Card */}
        {message.suggestedAction === "open_project_brief" ||
        message.suggestedAction === "offer_lead_capture" ? (
          <ActionCard
            mode="project_brief"
            label={
              /security|pentest/i.test(message.text)
                ? "Discuss a security assessment"
                : "Start a project brief"
            }
            subtitle="Prepare a structured 5-step brief for our engineers"
            onTrigger={onOpenProjectBrief}
          />
        ) : message.suggestedAction === "offer_human_handoff" && !showContactCard ? (
          <ActionCard
            mode="human_support"
            label="Connect with our team"
            subtitle="Reach out via email or share your context directly"
            onTrigger={onOpenHumanSupport}
          />
        ) : null}

        {/* Subtle Message Interaction Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[#94A3B8]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy AI response"
              className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-[#151D2B] text-[10.5px] font-mono-tech transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-[#16865B]" />
                  <span className="text-[#16865B]">COPIED</span>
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
                aria-label="Regenerate response"
                className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-[#151D2B] text-[10.5px] font-mono-tech transition-colors cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Regenerate</span>
              </button>
            ) : null}
          </div>

          {message.id ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onFeedback(message.id!, 1)}
                aria-label="Mark response helpful"
                className={`p-1.5 rounded hover:bg-[#151D2B] transition-colors cursor-pointer ${
                  message.feedback === 1 ? "text-[#16865B]" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onFeedback(message.id!, -1)}
                aria-label="Mark response not helpful"
                className={`p-1.5 rounded hover:bg-[#151D2B] transition-colors cursor-pointer ${
                  message.feedback === -1 ? "text-[#C83B45]" : "text-[#94A3B8] hover:text-white"
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}
