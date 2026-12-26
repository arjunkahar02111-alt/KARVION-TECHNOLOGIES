"use client";

import React from "react";

interface UserMessageProps {
  text: string;
  reducedMotion: boolean;
}

export function UserMessage({ text }: UserMessageProps) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[84%] px-4 py-2.5 rounded-2xl rounded-br-sm bg-[#2563eb] text-white text-[13.5px] leading-[1.55] font-medium break-words">
        <p className="whitespace-pre-line">{text}</p>
      </div>
    </div>
  );
}
