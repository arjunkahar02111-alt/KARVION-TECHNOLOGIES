"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function SystemHealthBadge() {
  const [status, setStatus] = useState<"checking" | "ok" | "degraded">("checking");

  useEffect(() => {
    let active = true;
    fetch("/api/health/", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setStatus(data?.ok ? "ok" : "degraded");
      })
      .catch(() => {
        if (active) setStatus("degraded");
      });
    return () => {
      active = false;
    };
  }, []);

  const dotClass =
    status === "ok"
      ? "bg-emerald-400"
      : status === "degraded"
        ? "bg-amber-400"
        : "bg-neutral-400";

  const label =
    status === "ok"
      ? "Systems Operational"
      : status === "degraded"
        ? "Status Check Pending"
        : "Checking Status";

  return (
    <Link
      href="/support/"
      className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/10 text-[11px] font-mono-tech text-neutral-300 hover:border-[#89AACC]/50 hover:text-white transition-colors"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      <span>{label}</span>
    </Link>
  );
}
