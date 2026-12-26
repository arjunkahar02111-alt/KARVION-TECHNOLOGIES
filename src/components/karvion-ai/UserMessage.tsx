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
      initial={reducedMotion ? undefined : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className={`flex flex-col items-end ${grouped ? "-mt-3" : ""}`}
    >
      <div className="max-w-[84%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#4E85BF] to-[#3B6DA3] text-white text-[13.5px] leading-[1.55] font-medium shadow-md break-words space-y-1.5">
        {attachmentName ? (
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-black/20 border border-white/20 text-[11px] font-normal text-white/95">
            <Paperclip className="w-3 h-3 shrink-0" />
            <span className="truncate max-w-[180px]">{attachmentName}</span>
          </div>
        ) : null}
        <p className="whitespace-pre-line">{text}</p>
      </div>

      {!grouped && (timeText || status) ? (
        <div className="mt-1 px-1 flex items-center gap-1.5 text-[10.5px] text-neutral-500">
          {timeText ? <span>{timeText}</span> : null}
          {timeText && status ? <span aria-hidden="true">·</span> : null}
          {status === "sending" ? (
            <span className="text-[#89AACC]">Sending...</span>
          ) : status === "error" ? (
            <span className="text-red-400">Failed to send</span>
          ) : status === "sent" ? (
            <span>Delivered</span>
          ) : null}
        </div>
      ) : null}
    </motion.div>
  );
}
