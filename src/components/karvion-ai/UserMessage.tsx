"use client";

import React from "react";
import { motion } from "framer-motion";
import { Paperclip } from "lucide-react";
import { formatMessageTimestamp } from "@/components/karvion-ai/supportStatus";

interface UserMessageProps {
  text: string;
  createdAt?: string;
  status?: "sending" | "sent" | "error";
  attachmentName?: string;
  grouped?: boolean;
  reducedMotion: boolean;
}

export function UserMessage({
  text,
  createdAt,
  status,
  attachmentName,
  grouped = false,
  reducedMotion,
}: UserMessageProps) {
  const timeText = createdAt ? formatMessageTimestamp(createdAt) : "";

  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className={`flex flex-col items-end ${grouped ? "-mt-3" : ""}`}
    >
      <div className="max-w-[84%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#e0f2fe] via-[#bae6fd] to-[#7cc4fa] text-slate-950 text-[13.5px] leading-[1.55] font-medium shadow-[0_8px_24px_rgba(56,189,248,0.2),inset_0_1px_0_rgba(255,255,255,0.75)] break-words space-y-1.5">
        {attachmentName ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-950/10 border border-slate-950/15 text-[11px] font-medium text-slate-900">
            <Paperclip className="w-3 h-3 shrink-0" />
            <span className="truncate max-w-[180px]">{attachmentName}</span>
          </div>
        ) : null}
        <p className="whitespace-pre-line">{text}</p>
      </div>

      {!grouped && (timeText || status) ? (
        <div className="mt-1 px-1 flex items-center gap-1.5 text-[10.5px] text-slate-400">
          {timeText ? <span>{timeText}</span> : null}
          {timeText && status ? <span aria-hidden="true">·</span> : null}
          {status === "sending" ? (
            <span className="text-sky-300">Sending...</span>
          ) : status === "error" ? (
            <span className="text-red-400">Failed to send</span>
          ) : status === "sent" ? (
            <span>Sent</span>
          ) : null}
        </div>
      ) : null}
    </motion.div>
  );
}
