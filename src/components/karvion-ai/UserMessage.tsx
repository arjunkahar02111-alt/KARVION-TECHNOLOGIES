"use client";

import React from "react";
import { motion } from "framer-motion";

interface UserMessageProps {
  text: string;
  reducedMotion: boolean;
}

export function UserMessage({ text, reducedMotion }: UserMessageProps) {
  return (
    <motion.div
      initial={reducedMotion ? undefined : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      className="flex justify-end"
    >
      <div className="max-w-[84%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-br from-[#087CFF] to-[#0663D1] text-white text-[13.5px] leading-[1.55] font-medium shadow-[0_8px_22px_rgba(8,124,255,0.22)] break-words">
        <p className="whitespace-pre-line">{text}</p>
      </div>
    </motion.div>
  );
}
