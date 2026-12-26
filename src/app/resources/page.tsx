import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ResourcesClient } from "@/components/ResourcesClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free Developer Templates & Guides | Karvion Technologies",
  description:
    "Download open-source Nginx, Docker Compose, Next.js validation snippets, and Linux hardening checklists provided under clear MIT/CC terms.",
  path: "/resources/",
});

export default function ResourcesPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Developer Resources"
        title="Free code &"
        accentTitle="templates"
        description="Reusable infrastructure configs, starter snippets, and security checklists with clear open licensing."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Resources", path: "/resources/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        <ResourcesClient />

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Production Adoption &amp; Security Notes</h2>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Every template in the Karvion Technologies resource library is designed as a clean starting baseline for production Ubuntu VPS, Docker Compose, Nginx TLS, and Next.js deployments. Before applying any snippet to a live cluster, verify domain names, upstream container ports, environment secrets, and firewall policies against your target environment.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-neutral-300">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Isolate Private Services
              </div>
              <p>Keep PostgreSQL, MongoDB, and Redis bound to internal Docker networks so only HTTP/HTTPS edges are reachable externally.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Validate Configuration Syntax
              </div>
              <p>Run <code className="text-[#89AACC]">nginx -t</code> and stage Docker Compose updates in a non-production container before reloading live traffic.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Pair With Live Diagnostics
              </div>
              <p>After deploying new Nginx headers or DNS changes, verify your public hostname using our HTTP Security Header Checker.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono-tech">
            <Link href="/free-tools/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline">
              Open Free Dev Tools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/blog/linux-vps-hardening-checklist-ssh-ufw-fail2ban-and-restic-backups/" className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
              Read Linux VPS Hardening Guide <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
