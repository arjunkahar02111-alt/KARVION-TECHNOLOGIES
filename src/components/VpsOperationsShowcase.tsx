"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { contactHref } from "@/lib/links";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cloud,
  HardDrive,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { SecurityHeaderChecker } from "@/components/SecurityHeaderChecker";
import { VPS_CLOUD_SKILLS } from "@/data/company";

const VPS_MODES = [
  {
    id: "management",
    label: "Server Setup & Hardening",
    icon: Server,
    headline: "Clean Linux setup with locked-down access",
    summary:
      "We configure Ubuntu or Debian servers with SSH key-only login, firewall rules that block unused ports, intrusion protection, and isolated Docker networks.",
    terminalLines: [
      "$ sudo ufw status verbose",
      "Status: active  |  Default: deny (incoming), allow (outgoing)",
      "80/tcp, 443/tcp -> ALLOW IN (Edge Proxy)",
      "$ fail2ban-client status sshd",
      "|- Blocked repeated brute-force login attempts",
      "|- Databases bound to internal Docker bridge (172.20.0.0/16)",
    ],
    checks: [
      "Disable root password SSH login",
      "Restrict firewall ports with UFW / nftables",
      "Keep PostgreSQL and Redis off public interfaces",
      "Configure service auto-restart and log rotation",
    ],
  },
  {
    id: "updates",
    label: "Updates & Patching",
    icon: RefreshCw,
    headline: "Scheduled OS, runtime, and container updates",
    summary:
      "Servers stay up to date with automated CVE security patches, staged Node.js and Python runtime updates, health-checked container deploys, and quick rollbacks.",
    terminalLines: [
      "$ unattended-upgrade --dry-run --debug",
      "Checking security origins: Ubuntu ESM / security updates",
      "Staging container rebuild -> image digest verified",
      "Running /api/health/ check -> HTTP 200 OK",
      "Nginx upstream swap complete · Previous image kept for rollback",
    ],
    checks: [
      "Daily automated CVE security patch checks",
      "Staged Node.js, Python, and OpenSSL updates",
      "Health-checked Docker container rollouts",
      "Previous working image retained for rollback",
    ],
  },
  {
    id: "security-check",
    label: "Security Verification",
    icon: ShieldCheck,
    headline: "Regular checks on ports, SSL, and server health",
    summary:
      "We verify listening ports, TLS certificate expiry, security headers, SSH access lists, and system logs so misconfigurations are caught early.",
    terminalLines: [
      "$ ss -tulnp | grep LISTEN",
      "LISTEN 0.0.0.0:80, 0.0.0.0:443 (Nginx Reverse Proxy)",
      "0 exposed database or Redis ports on public interface",
      "TLS 1.3 valid · HSTS + X-Frame-Options + CSP enforced",
      "Disk and memory healthy · No unauthorized SSH keys",
    ],
    checks: [
      "Listening-port and firewall audit",
      "TLS certificate expiry and cipher checks",
      "Authorized SSH keys and sudoers review",
      "Nginx rate-limiting and header verification",
    ],
  },
  {
    id: "backups",
    label: "Backups & Recovery",
    icon: HardDrive,
    headline: "Encrypted off-site backups with restore tests",
    summary:
      "Automated daily encrypted database dumps and volume snapshots stored off-site via Restic, paired with periodic restore tests.",
    terminalLines: [
      "$ pg_dump karvion_db | restic backup --stdin --stdin-filename db.sql",
      "Encrypted snapshot created (AES-256) -> off-site vault",
      "Retention policy: 7 daily, 4 weekly, 3 monthly",
      "Test restore verified in isolated container -> checksum OK",
    ],
    checks: [
      "Client-side encrypted off-site backups",
      "Automated retention and storage cleanup",
      "CPU, RAM, disk, and uptime alerts",
      "Clear recovery steps documented for your team",
    ],
  },
];

export function VpsOperationsShowcase({ showLiveChecker = false }: { showLiveChecker?: boolean }) {
  const pathname = usePathname() || "/";
  const onHubPage = pathname.startsWith("/vps-cloud");
  const [modeId, setModeId] = useState("management");
  const active = VPS_MODES.find((m) => m.id === modeId) || VPS_MODES[0];

  return (
    <section className="relative w-full bg-[#09090b] text-white py-16 px-6 md:px-12 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.16em] text-[#93c5fd] mb-2">
              Cloud &amp; Server Operations
            </div>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white">
              Managed VPS hosting, patching, and monitoring
            </h2>
            <p className="text-sm text-neutral-400 mt-2 max-w-2xl leading-relaxed">
              We provide NVMe Linux servers, configure firewalls and Docker containers, apply ongoing security updates, and run automated off-site backups.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/services/vps-selling-hosting/"
              className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors"
            >
              VPS Plans
            </Link>
            <Link
              href="/services/vps-management/"
              className="px-4 py-2 rounded-lg bg-[#111318] border border-white/15 text-white font-medium text-xs hover:border-white/30 transition-colors"
            >
              VPS Management
            </Link>
            {!onHubPage ? (
              <Link
                href="/vps-cloud/"
                className="px-4 py-2 rounded-lg bg-[#111318] border border-white/10 text-xs text-[#93c5fd] hover:text-white transition-colors"
              >
                Cloud Hub →
              </Link>
            ) : null}
          </div>
        </div>

        {/* Traffic & Protection Flow */}
        <div className="rounded-2xl bg-[#111318] p-5 sm:p-6 border border-white/10">
          <div className="text-xs font-medium text-neutral-300 mb-4 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            Standard Production Server Layout
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            {[
              { title: "1. Edge & DNS", sub: "Cloudflare WAF / DNS" },
              { title: "2. Reverse Proxy", sub: "Nginx TLS 1.3 + Headers" },
              { title: "3. App Containers", sub: "Docker + Health Checks" },
              { title: "4. Private Data", sub: "Postgres + Redis (Internal)" },
              { title: "5. Patch & Backup", sub: "CVE Updates + Restic" },
            ].map((node) => (
              <div
                key={node.title}
                className="p-3.5 rounded-xl bg-[#09090b] border border-white/10"
              >
                <div className="text-xs font-semibold text-white">{node.title}</div>
                <div className="text-[11px] font-mono-tech text-neutral-400 mt-1">{node.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Tab Operations Explorer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 flex flex-col gap-2.5">
            {VPS_MODES.map((m) => {
              const Icon = m.icon;
              const isSelected = m.id === modeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeId(m.id)}
                  className={`p-4 rounded-xl border text-left flex items-center gap-3.5 cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[#151821] border-[#60a5fa]/60"
                      : "bg-[#111318] border-white/10 hover:border-white/20"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? "bg-white text-black" : "bg-white/5 text-[#93c5fd]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">{m.label}</div>
                    <div className="text-xs text-neutral-400 truncate">{m.headline}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 rounded-2xl bg-[#151821] p-6 sm:p-7 border border-white/12 space-y-5">
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">{active.headline}</h3>
              <p className="text-sm text-neutral-300 leading-relaxed">{active.summary}</p>
            </div>

            <div className="rounded-xl bg-[#09090b] border border-white/10 p-4 font-mono-tech text-xs space-y-1.5 overflow-x-auto">
              <div className="flex items-center gap-1.5 text-neutral-400 pb-2 border-b border-white/10 mb-2">
                <Terminal className="w-3.5 h-3.5 text-[#93c5fd]" />
                <span>ops@karvion-vps:~# {active.id}</span>
              </div>
              {active.terminalLines.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.startsWith("$")
                      ? "text-emerald-300"
                      : line.includes("ALLOW") || line.includes("OK")
                        ? "text-[#93c5fd]"
                        : "text-neutral-300"
                  }
                >
                  {line}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {active.checks.map((c) => (
                <div key={c} className="flex items-center gap-2 text-xs text-neutral-200 bg-[#09090b] px-3.5 py-2.5 rounded-lg border border-white/10">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* VPS & Cloud Capabilities */}
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <Cloud className="w-5 h-5 text-[#93c5fd]" /> Server &amp; Cloud Capabilities
            </h3>
            <Link
              href={contactHref({ service: "VPS Management, Updates & Security Checking" })}
              className="text-xs text-[#93c5fd] hover:underline inline-flex items-center gap-1"
            >
              Request Server Review <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VPS_CLOUD_SKILLS.map((sk) => (
              <div key={sk.name} className="rounded-xl bg-[#111318] p-5 border border-white/10 space-y-2">
                <div className="text-[11px] font-mono-tech uppercase text-[#93c5fd]">{sk.category}</div>
                <h4 className="text-sm font-semibold text-white">{sk.name}</h4>
                <p className="text-xs text-neutral-400 leading-relaxed">{sk.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {showLiveChecker ? (
          <div className="rounded-2xl bg-[#151821] p-6 sm:p-8 border border-white/12">
            <SecurityHeaderChecker />
          </div>
        ) : null}
      </div>
    </section>
  );
}
