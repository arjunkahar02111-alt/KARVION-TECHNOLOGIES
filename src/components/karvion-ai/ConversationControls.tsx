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
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#0f1116] border-b border-white/10 text-xs"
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
    <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#0c0e13] border-b border-white/10 text-[11px]">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onNewConversation}
          disabled={!hasMessages}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/[0.04] border border-white/10 hover:border-[#89AACC]/60 text-neutral-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          title="Start a fresh conversation thread without deleting stored sessions"
        >
          <RotateCcw className="w-3 h-3 text-[#89AACC]" />
          <span>New Thread</span>
        </button>

        {hasMessages ? (
          <button
            type="button"
            onClick={() => onConfirmingDeleteChange(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/[0.04] border border-white/10 hover:border-[#C83B45] text-neutral-400 hover:text-white transition-colors cursor-pointer"
            title={
              hasStoredConversation && storeConversations
                ? "Delete this conversation from server storage"
                : "Clear visible messages"
            }
          >
            <Trash2 className="w-3 h-3" />
            <span>Delete History</span>
          </button>
        ) : null}
      </div>

      <span className="font-mono-tech text-[10px] text-neutral-500 truncate">
        {storeConversations ? `${retentionDays}d session retention` : "Stateless · Not stored"}
      </span>
    </div>
  );
}
