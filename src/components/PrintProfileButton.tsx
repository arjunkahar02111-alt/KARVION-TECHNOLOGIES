"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintProfileButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs cursor-pointer print:hidden"
    >
      <Printer className="w-4 h-4" /> Print / Save as PDF
    </button>
  );
}
