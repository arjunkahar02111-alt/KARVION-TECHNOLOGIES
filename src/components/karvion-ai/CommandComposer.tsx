"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2, Paperclip, Smile, X } from "lucide-react";

export interface UploadedComposerAttachment {
  id: string;
  originalName: string;
  sizeBytes: number;
}

interface CommandComposerProps {
  value: string;
  loading: boolean;
  disabled?: boolean;
  errorMessage?: string;
  attachment?: UploadedComposerAttachment | null;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (val: string) => void;
  onAttachmentChange?: (att: UploadedComposerAttachment | null) => void;
  onSubmit: (val: string) => void;
}

const QUICK_EMOJIS = ["👋", "👍", "🙏", "✅", "💡"];

export function CommandComposer({
  value,
  loading,
  disabled = false,
  errorMessage,
  attachment,
  inputRef: externalRef,
  onChange,
  onAttachmentChange,
  onSubmit,
}: CommandComposerProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = externalRef || internalRef;

  const [focused, setFocused] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);

  // Auto-resize textarea smoothly from 1 line up to ~112px (4 lines)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(112, Math.max(40, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [value, textareaRef]);

  const canSend = !loading && !disabled && !uploading && value.trim().length > 0;

  const triggerSubmit = () => {
    if (!canSend) return;
    setEmojiOpen(false);
    onSubmit(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      triggerSubmit();
    }
  };

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || uploading) return;

    setUploadError("");
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds the 10 MB limit.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads/", { method: "POST", body: fd });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok || !json.data?.id) {
        setUploadError(json?.error?.message || "Unable to attach file.");
        return;
      }
      onAttachmentChange?.({
        id: String(json.data.id),
        originalName: String(json.data.originalName || file.name),
        sizeBytes: Number(json.data.sizeBytes || file.size),
      });
    } catch {
      setUploadError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  };

  const activeError = uploadError || errorMessage;

  return (
    <div className="px-3.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#080c14]/98 border-t border-white/[0.08] shrink-0 relative">
      {activeError ? (
        <div
          role="alert"
          className="mb-2 px-3 py-1.5 rounded-lg bg-[#C83B45]/15 border border-[#C83B45]/40 text-[11px] text-[#FCA5A5]"
        >
          {activeError}
        </div>
      ) : null}

      {attachment ? (
        <div className="mb-2 inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#89AACC]/10 border border-[#89AACC]/35 text-[11.5px] text-[#c8def4]">
          <Paperclip className="w-3 h-3 shrink-0" />
          <span className="truncate max-w-[220px]">{attachment.originalName}</span>
          <button
            type="button"
            onClick={() => onAttachmentChange?.(null)}
            aria-label="Remove attachment"
            className="text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ) : null}

      {emojiOpen ? (
        <div className="mb-2 flex items-center gap-1 p-1.5 rounded-xl bg-[#0b101b]/98 backdrop-blur-xl border border-sky-400/20 w-fit shadow-xl">
          {QUICK_EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => {
                onChange(value + em);
                setEmojiOpen(false);
                textareaRef.current?.focus();
              }}
              className="w-7 h-7 rounded-lg hover:bg-white/10 text-sm flex items-center justify-center cursor-pointer transition-colors"
            >
              {em}
            </button>
          ))}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          triggerSubmit();
        }}
        className={`flex items-end gap-1.5 rounded-2xl bg-[#0d1320] border px-2.5 py-2 transition-all duration-200 ${
          focused
            ? "border-sky-400/65 shadow-[0_0_0_3px_rgba(56,189,248,0.12)]"
            : "border-white/[0.12] hover:border-white/20"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.docx"
          onChange={(e) => void handleFilePick(e)}
          className="sr-only"
          aria-hidden="true"
          tabIndex={-1}
        />

        {onAttachmentChange ? (
          <button
            type="button"
            disabled={disabled || uploading}
            onClick={() => fileInputRef.current?.click()}
            aria-label="Attach file (PDF, image, DOCX, or TXT)"
            title="Attach file"
            className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-40 cursor-pointer transition-colors"
          >
            {uploading ? <Loader2 className="w-4 h-4 animate-spin text-[#89AACC]" /> : <Paperclip className="w-4 h-4" />}
          </button>
        ) : null}

        <button
          type="button"
          disabled={disabled}
          onClick={() => setEmojiOpen((v) => !v)}
          aria-label="Insert emoji"
          title="Insert emoji"
          className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg text-neutral-400 hover:text-white hover:bg-white/[0.05] disabled:opacity-40 cursor-pointer transition-colors"
        >
          <Smile className="w-4 h-4" />
        </button>

        <label htmlFor="karvion-ai-composer" className="sr-only">
          Type your message
        </label>
        <textarea
          id="karvion-ai-composer"
          ref={textareaRef}
          rows={1}
          value={value}
          disabled={disabled}
          maxLength={800}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? "Concierge is in maintenance mode" : "Ask Karvion Engineering..."}
          className={`flex-1 bg-transparent resize-none text-base sm:text-[13px] leading-[1.45] text-white placeholder-neutral-400 focus-visible:outline-none py-1.5 px-1 max-h-[112px] ${value.length > 0 ? "overflow-y-auto" : "overflow-hidden"}`}
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className={`shrink-0 inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-xl transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
            canSend
              ? "accent-gradient hover:opacity-95 active:scale-[0.95] text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.3)]"
              : "bg-white/[0.04] text-slate-500 border border-white/10 cursor-not-allowed"
          }`}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2.5 8H13.5M13.5 8L9 3.5M13.5 8L9 12.5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
      </form>

      <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-[#94A3B8]/80 px-0.5">
        <span>Enter to send · Shift+Enter for new line</span>
        <span className="font-mono-tech">{value.length}/800</span>
      </div>
    </div>
  );
}
