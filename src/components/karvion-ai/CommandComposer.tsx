"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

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
    <div className="px-3.5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#111318] border-t border-white/10 shrink-0">
      {errorMessage ? (
        <div
          role="alert"
          className="mb-2 px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/35 text-xs text-red-200"
        >
          {errorMessage}
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          triggerSubmit();
        }}
        className={`flex items-end gap-2 rounded-xl bg-[#09090b] border px-3 py-2 transition-colors ${
          focused ? "border-[#60a5fa]" : "border-white/15"
        }`}
      >
        <label htmlFor="karvion-ai-composer" className="sr-only">
          Ask a question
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
          placeholder={disabled ? "Help desk is in maintenance mode" : "Ask about services, security, VPS, or pricing..."}
          className="flex-1 bg-transparent resize-none text-[13.5px] sm:text-[13px] leading-[1.45] text-white placeholder-neutral-500 focus:outline-none py-1.5 max-h-[112px] overflow-y-auto"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className={`shrink-0 inline-flex items-center justify-center min-w-[38px] min-h-[38px] rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa] ${
            canSend
              ? "bg-white hover:bg-neutral-200 text-black"
              : "bg-white/5 text-neutral-600 border border-white/10 cursor-not-allowed"
          }`}
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-neutral-500 px-0.5">
        <span>Enter to send · Shift+Enter for new line</span>
        <span className="font-mono-tech">{value.length}/800</span>
      </div>
    </div>
  );
}
