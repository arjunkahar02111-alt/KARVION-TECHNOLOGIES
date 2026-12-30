import Link from "next/link";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";
import { FreeToolsClient } from "@/components/FreeToolsClient";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free Developer & Security Tools | Karvion Technologies",
  description:
    "Free browser-based developer and security tools: password strength, JSON formatter, JWT decoder, Base64, SHA-256, subnet calc, and DNS lookup.",
  path: "/free-tools/",
});

const TOOL_GUIDES = [
  {
    title: "HTTP Security Header & TLS Audit",
    detail:
      "Verifies Strict-Transport-Security (HSTS), Content-Security-Policy (CSP), X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and HTTPS redirect hygiene with SSRF protections.",
    href: "/security-center/",
    label: "Security Knowledge Centre",
  },
  {
    title: "Local JSON, JWT & Cryptographic Helpers",
    detail:
      "Format and validate JSON payloads, inspect JWT header/claim expiry locally in your browser without transmitting secrets, and compute Web Crypto SHA-256 digests or Base64 encodings.",
    href: "/services/api-security/",
    label: "API Security Testing",
  },
  {
    title: "CIDR Subnet & Live DNS Diagnostics",
    detail:
      "Calculate IPv4 CIDR network/broadcast ranges and inspect live A, AAAA, MX, TXT, and NS DNS records when validating VPS cutovers, SPF/DMARC mail setup, or Cloudflare edge routing.",
    href: "/vps-cloud/",
    label: "VPS & Cloud Hub",
  },
];

export default function FreeToolsPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Karvion Free Tools"
        title="Developer &"
        accentTitle="security utilities"
        description="Free, fast, zero-cost engineering tools processed locally in your browser."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Free Tools", path: "/free-tools/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-12">
        <FreeToolsClient />

        <section className="space-y-5 pt-4 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2 mb-1">
                <Shield className="w-3.5 h-3.5" /> Engineering Reference Guide
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                How to Use These Developer &amp; Security Utilities Safely
              </h2>
            </div>
            <Link href="/free-seo-tools/" className="text-xs font-mono-tech text-[#89AACC] hover:underline shrink-0">
              Open Free SEO Tools →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TOOL_GUIDES.map((g) => (
              <div key={g.title} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold tracking-tight text-white">{g.title}</h3>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{g.detail}</p>
                </div>
                <Link href={g.href} className="inline-flex items-center gap-1 text-xs font-mono-tech text-[#89AACC] hover:underline">
                  {g.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="liquid-glass rounded-2xl p-6 sm:p-7 border border-white/10 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="font-semibold text-white">Are secrets, JWTs, or passwords uploaded to a server?</h3>
                <p className="text-neutral-300 leading-relaxed">
                  No. Password strength evaluation, JSON formatting, JWT inspection, Base64 conversion, UUID generation, regex testing, CIDR subnet math, and Web Crypto SHA-256 hashing run exclusively inside your browser&apos;s memory.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="font-semibold text-white">How do the Security Header Checker and DNS Lookup stay safe?</h3>
                <p className="text-neutral-300 leading-relaxed">
                  Both server-assisted probes enforce strict SSRF protections: resolving DNS first, blocking loopback, link-local, and RFC 1918 private IP ranges, and honoring explicit rate limits. Use them strictly on domains you own or administer.
                </p>
              </div>
            </div>
            <div className="pt-2 border-t border-white/10 text-xs text-neutral-300 flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                Zero registration required. Built for clean daily engineering workflows.
              </span>
              <Link href="/products/karvion-developer-tools/" className="text-[#89AACC] hover:underline font-medium">
                About Karvion Developer Tools →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
