"use client";

import React from "react";
import { RotateCcw, Trash2, Check, X } from "lucide-react";

interface ConversationControlsProps {
  hasMessages: boolean;
  hasStoredConversation: boolean;
  storeConversations: boolean;
  retentionDays: number;
  confirmingDelete: boolean;
  onConfirmingDeleteChange: (v: boolean) => void;
  onNewConversation: () => void;
  onDeleteStoredHistory: () => void;
}

export function ConversationControls({
  hasMessages,
  hasStoredConversation,
  storeConversations,
  retentionDays,
  confirmingDelete,
  onConfirmingDeleteChange,
  onNewConversation,
  onDeleteStoredHistory,
}: ConversationControlsProps) {
  if (confirmingDelete) {
    return (
      <div
        role="alertdialog"
        aria-label="Confirm clearing conversation history"
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#0b101b]/95 border-b border-white/[0.08] text-xs"
      >
        <span className="text-neutral-300">
          {hasStoredConversation && storeConversations
            ? `Delete this stored session from the backend (${retentionDays}-day window)?`
            : "Clear current conversation from view?"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onConfirmingDeleteChange(false);
              onDeleteStoredHistory();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#C83B45] hover:bg-[#d84852] text-white font-medium cursor-pointer"
          >
            <Check className="w-3 h-3" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => onConfirmingDeleteChange(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-3 h-3" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-2 bg-[#080c14]/90 border-b border-white/[0.07] text-[11px] shrink-0">
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onNewConversation}
          disabled={!hasMessages}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-sky-400/50 text-slate-200 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer whitespace-nowrap shrink-0"
          title="Start a fresh conversation thread without deleting stored sessions"
        >
          <RotateCcw className="w-3 h-3 text-sky-300 shrink-0" />
          <span>New Thread</span>
        </button>

        {hasMessages ? (
          <button
            type="button"
            onClick={() => onConfirmingDeleteChange(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#C83B45] text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title={
              hasStoredConversation && storeConversations
                ? "Delete this conversation from server storage"
                : "Clear visible messages"
            }
          >
            <Trash2 className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">Delete History</span>
            <span className="sm:hidden">Clear</span>
          </button>
        ) : null}
      </div>

      <span className="font-mono-tech text-[10px] text-slate-400 whitespace-nowrap shrink-0">
        {storeConversations ? (
          <>
            <span className="hidden sm:inline">{retentionDays}d session retention</span>
            <span className="sm:hidden">{retentionDays}d retention</span>
          </>
        ) : (
          <>
            <span className="hidden sm:inline">Stateless · Not stored</span>
            <span className="sm:hidden">Stateless</span>
          </>
        )}
      </span>
    </div>
  );
}
