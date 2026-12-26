"use client";

import React, { useState } from "react";
import { RotateCcw, Trash2, Check, X } from "lucide-react";

interface ConversationControlsProps {
  hasMessages: boolean;
  hasStoredConversation: boolean;
  storeConversations: boolean;
  retentionDays: number;
  onNewConversation: () => void;
  onDeleteStoredHistory: () => void;
}

export function ConversationControls({
  hasMessages,
  hasStoredConversation,
  storeConversations,
  retentionDays,
  onNewConversation,
  onDeleteStoredHistory,
}: ConversationControlsProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  if (confirmingDelete) {
    return (
      <div
        role="alertdialog"
        aria-label="Confirm clearing conversation history"
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#111318] border-b border-white/10 text-xs"
      >
        <span className="text-neutral-300">
          {hasStoredConversation && storeConversations
            ? `Delete this stored session (${retentionDays}-day window)?`
            : "Clear current conversation?"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setConfirmingDelete(false);
              onDeleteStoredHistory();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-medium cursor-pointer"
          >
            <Check className="w-3 h-3" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151821] border border-white/10 text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-3 h-3" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#09090b] border-b border-white/10 text-[11px]">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onNewConversation}
          disabled={!hasMessages}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#111318] border border-white/10 hover:border-white/25 text-neutral-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          title="Start a new conversation"
        >
          <RotateCcw className="w-3 h-3 text-[#93c5fd]" />
          <span>New Thread</span>
        </button>

        {hasMessages ? (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#111318] border border-white/10 hover:border-red-400/50 text-neutral-400 hover:text-white transition-colors cursor-pointer"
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

      <span className="text-[11px] text-neutral-500 truncate">
        {storeConversations ? `${retentionDays}d retention` : "Not stored"}
      </span>
    </div>
  );
}
