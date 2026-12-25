"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

interface CommandComposerProps {
  value: string;
  loading: boolean;
  disabled?: boolean;
  errorMessage?: string;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (val: string) => void;
  onSubmit: (val: string) => void;
}

export function CommandComposer({
  value,
  loading,
  disabled = false,
  errorMessage,
  inputRef: externalRef,
  onChange,
  onSubmit,
}: CommandComposerProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const textareaRef = externalRef || internalRef;
  const [focused, setFocused] = useState(false);

  // Auto-resize textarea smoothly from 1 line up to ~112px (4 lines)
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(112, Math.max(40, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [value, textareaRef]);

  const canSend = !loading && !disabled && value.trim().length > 0;

  const triggerSubmit = () => {
    if (!canSend) return;
    onSubmit(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      triggerSubmit();
    }
  };

  return (
    <div className="px-3.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#080D16] border-t border-[#202B3B] shrink-0">
      {errorMessage ? (
        <div
          role="alert"
          className="mb-2 px-3 py-1.5 rounded-lg bg-[#C83B45]/15 border border-[#C83B45]/40 text-[11px] text-[#FCA5A5]"
        >
          {errorMessage}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          triggerSubmit();
        }}
        className={`flex items-end gap-2 rounded-xl bg-[#111827] border px-3 py-2 transition-colors ${
          focused ? "border-[#087CFF]" : "border-[#202B3B]"
        }`}
      >
        <label htmlFor="karvion-ai-composer" className="sr-only">
          Ask KARVION AI anything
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
          placeholder={disabled ? "Assistant is in maintenance mode" : "Ask KARVION AI anything..."}
          className="flex-1 bg-transparent resize-none text-[13.5px] sm:text-[13px] leading-[1.45] text-white placeholder-[#94A3B8]/80 focus:outline-none py-1.5 max-h-[112px] overflow-y-auto"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message to KARVION AI"
          className={`shrink-0 inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00C8FF] ${
            canSend
              ? "bg-[#087CFF] hover:bg-[#1989FF] active:scale-[0.97] text-white shadow-[0_6px_18px_rgba(8,124,255,0.28)]"
              : "bg-[#151D2B] text-[#94A3B8]/50 border border-[#202B3B] cursor-not-allowed"
          }`}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            /* Custom minimal vector send arrow */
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

      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#94A3B8]/75 px-0.5">
        <span>Enter to send · Shift+Enter for new line</span>
        <span className="font-mono-tech">{value.length}/800</span>
      </div>
    </div>
  );
}
