"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowUpRight } from "lucide-react";
import { contactHref } from "@/lib/links";

export function ProjectEstimatorClient() {
  const [baseType, setBaseType] = useState<"website" | "webapp" | "mobile" | "saas">("webapp");
  const [modules, setModules] = useState(5);
  const [opts, setOpts] = useState({
    backend: true,
    auth: true,
    database: true,
    payments: false,
    ai: false,
    customApis: true,
    securityAudit: false,
    maintenance: false,
  });

  const baseRates = { website: 600, webapp: 1400, mobile: 1800, saas: 2400 };
  let low = baseRates[baseType] + modules * 120;
  if (opts.backend) low += 500;
  if (opts.auth) low += 300;
  if (opts.database) low += 350;
  if (opts.payments) low += 450;
  if (opts.ai) low += 700;
  if (opts.customApis) low += 450;
  if (opts.securityAudit) low += 650;
  if (opts.maintenance) low += 300;
  const high = Math.round(low * 1.45);

  const toggle = (k: keyof typeof opts) => setOpts((p) => ({ ...p, [k]: !p[k] }));

  return (
    <div className="space-y-8">
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-100 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Indicative Estimate Notice:</strong> Figures below are rough planning ranges only—not a binding commercial quotation. Final pricing depends on detailed requirement analysis (Step 02).
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div>
            <label className="block text-xs font-mono-tech uppercase text-neutral-400 mb-2">1. Solution Foundation</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { id: "website", label: "Business Site" },
                { id: "webapp", label: "Web App" },
                { id: "mobile", label: "Mobile App" },
                { id: "saas", label: "SaaS Platform" },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBaseType(b.id as typeof baseType)}
                  className={`py-2.5 px-3 rounded-xl text-xs cursor-pointer ${
                    baseType === b.id ? "bg-white text-black font-semibold" : "bg-white/5 border border-white/10 text-neutral-300"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono-tech uppercase text-neutral-400 mb-2">
              2. Pages / Core Modules: <span className="text-[#89AACC]">{modules}</span>
            </label>
            <input type="range" min={1} max={30} value={modules} onChange={(e) => setModules(Number(e.target.value))} className="w-full accent-[#89AACC]" />
          </div>

          <div>
            <label className="block text-xs font-mono-tech uppercase text-neutral-400 mb-2">3. Engineering Modules</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { k: "backend", l: "Custom Backend Architecture" },
                { k: "auth", l: "Authentication & RBAC" },
                { k: "database", l: "PostgreSQL / MongoDB Design" },
                { k: "payments", l: "Payment / Subscription Hooks" },
                { k: "ai", l: "AI / LLM / RAG Integration" },
                { k: "customApis", l: "Custom REST APIs & Webhooks" },
                { k: "securityAudit", l: "Authorized Security Testing" },
                { k: "maintenance", l: "Initial Maintenance Handover" },
              ].map((item) => (
                <label key={item.k} className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 cursor-pointer">
                  <input type="checkbox" checked={opts[item.k as keyof typeof opts]} onChange={() => toggle(item.k as keyof typeof opts)} className="accent-[#89AACC]" />
                  <span>{item.l}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 liquid-glass-strong rounded-3xl p-6 sm:p-8 border border-white/20 flex flex-col justify-between space-y-6 h-fit">
          <div>
            <div className="text-xs font-mono-tech uppercase text-[#89AACC] mb-2">Indicative Planning Range (USD)</div>
            <div className="text-4xl sm:text-5xl font-display italic text-white">
              ${low.toLocaleString()} – ${high.toLocaleString()}
            </div>
            <p className="text-xs text-neutral-300 mt-3 leading-relaxed">
              Includes {modules} module(s) on a {baseType} foundation. Request a formal scoping review for an exact milestone quotation.
            </p>
          </div>
          <Link
            href={contactHref({ kind: "Quote", service: `Cost Estimate (${baseType}, ${modules} modules)` })}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full accent-gradient text-black font-semibold text-xs sm:text-sm"
          >
            Request Formal Quotation <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
