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
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#111827] border-b border-[#202B3B] text-xs"
      >
        <span className="text-[#C8D1DC]">
          {hasStoredConversation && storeConversations
            ? `Delete this stored session from the backend (${retentionDays}-day window)?`
            : "Clear current conversation from view?"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setConfirmingDelete(false);
              onDeleteStoredHistory();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#C83B45] hover:bg-[#d84852] text-white font-medium cursor-pointer"
          >
            <Check className="w-3 h-3" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => setConfirmingDelete(false)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] text-[#C8D1DC] hover:text-white cursor-pointer"
          >
            <X className="w-3 h-3" />
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-2 px-4 py-2 bg-[#0B1424]/90 border-b border-[#202B3B] text-[11px]">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onNewConversation}
          disabled={!hasMessages}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] hover:border-[#087CFF] text-[#C8D1DC] hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          title="Start a fresh conversation thread without deleting stored sessions"
        >
          <RotateCcw className="w-3 h-3 text-[#00C8FF]" />
          <span>New Thread</span>
        </button>

        {hasMessages ? (
          <button
            type="button"
            onClick={() => setConfirmingDelete(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#151D2B] border border-[#202B3B] hover:border-[#C83B45] text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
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

      <span className="font-mono-tech text-[10px] text-[#94A3B8] truncate">
        {storeConversations ? `${retentionDays}d session retention` : "Stateless · Not stored"}
      </span>
    </div>
  );
}
