"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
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
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { SplitTextSlideDown } from "@/components/MotionPrimitives";
import { SecurityHeaderChecker } from "@/components/SecurityHeaderChecker";
import { SpotlightTiltCard } from "@/components/SpotlightTiltCard";
import { VPS_CLOUD_SKILLS } from "@/data/company";

const VPS_MODES = [
  {
    id: "management",
    label: "VPS Management",
    icon: Server,
    headline: "Provisioning, SSH Hardening & Container Isolation",
    summary:
      "Every Ubuntu/Debian VPS is provisioned with non-root sudo privileges, key-only SSH, UFW/nftables ingress filtering, Fail2ban intrusion bans, and isolated Docker bridge networks.",
    terminalLines: [
      "$ sudo ufw status verbose",
      "Status: active  |  Default: deny (incoming), allow (outgoing)",
      "80/tcp, 443/tcp -> ALLOW IN (Cloudflare / Edge Proxy)",
      "$ fail2ban-client status sshd",
      "|- Currently banned: blocked brute-force probes",
      "|- Docker databases bound strictly to internal bridge (172.20.0.0/16)",
    ],
    checks: [
      "Disable root password SSH login",
      "Enforce UFW / nftables least-privilege ports",
      "Isolate PostgreSQL & Redis from public interfaces",
      "Configure systemd restart & log rotation caps",
    ],
  },
  {
    id: "updates",
    label: "Updates & Patching",
    icon: RefreshCw,
    headline: "Automated OS, Kernel & Dependency Patch Lifecycle",
    summary:
      "Prevent silent CVE drift with unattended OS security updates, controlled kernel/reboot windows, Docker base-image rebuilds, and health-checked rollbacks.",
    terminalLines: [
      "$ unattended-upgrade --dry-run --debug",
      "Checking security origins: Ubuntu ESM / security updates",
      "Staging container rebuild -> image digest verified",
      "Running pre-cutover /api/health/ probe -> HTTP 200 OK",
      "Zero-downtime Nginx upstream swap complete · Previous image retained",
    ],
    checks: [
      "Daily automated CVE security patch checks",
      "Staged Node.js, Python & OpenSSL runtime updates",
      "Health-checked Docker container rollouts",
      "Instant rollback tag preserved on every deploy",
    ],
  },
  {
    id: "security-check",
    label: "Security Checking",
    icon: ShieldCheck,
    headline: "Scheduled Server Security Checking & Posture Verification",
    summary:
      "Continuous verification of exposed TCP/UDP ports, TLS certificate expiry, Nginx security headers, suspicious SUID/file changes, and anomalous auth logs.",
    terminalLines: [
      "$ ss -tulnp | grep LISTEN",
      "LISTEN 0.0.0.0:80, 0.0.0.0:443 (Nginx Reverse Proxy)",
      "0 exposed database or Redis ports on public interface",
      "TLS 1.3 valid · HSTS + X-Frame-Options + CSP enforced",
      "Disk inode & memory headroom verified · No unauthorized keys",
    ],
    checks: [
      "External & local listening-port audit",
      "TLS/SSL expiry & cipher suite checks",
      "Authorized SSH keys & sudoers diff review",
      "Nginx rate-limit & security header audit",
    ],
  },
  {
    id: "backups",
    label: "Backups & Recovery",
    icon: HardDrive,
    headline: "Encrypted Off-Site Snapshots & Restore Verification",
    summary:
      "Automated daily encrypted PostgreSQL/MongoDB dumps and volume snapshots shipped off-site via Restic to S3/R2, paired with periodic test restores.",
    terminalLines: [
      "$ pg_dump karvion_db | restic backup --stdin --stdin-filename db.sql",
      "Encrypted snapshot created (AES-256) -> off-site vault",
      "Retention policy applied: 7 daily, 4 weekly, 3 monthly",
      "Restore drill verified in ephemeral container -> checksum OK",
    ],
    checks: [
      "Client-side encrypted off-site backups",
      "Automated retention & storage pruning",
      "CPU, RAM, disk & HTTP uptime alert hooks",
      "Documented RTO/RPO recovery runbook",
    ],
  },
];

export function VpsOperationsShowcase({ showLiveChecker = false }: { showLiveChecker?: boolean }) {
  const pathname = usePathname() || "/";
  const onHubPage = pathname.startsWith("/vps-cloud");
  const [modeId, setModeId] = useState("management");
  const active = VPS_MODES.find((m) => m.id === modeId) || VPS_MODES[0];

  return (
    <section className="relative w-full bg-[#0a0a0a] text-white py-16 md:py-20 px-6 md:px-12 overflow-hidden">
      <div className="laser-divider mb-12 relative z-10" aria-hidden="true" />
      <AmbientBackdrop variant="subtle" />
      <div className="relative z-10 max-w-[1200px] mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#89AACC] uppercase tracking-[0.18em] mb-2">
              <span className="w-6 h-px bg-[#89AACC]/60" />
              <span>VPS Management, Updates &amp; Security</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">
              <SplitTextSlideDown text="Cloud & VPS" trigger="inView" />{" "}
              <SplitTextSlideDown
                text="operations"
                trigger="inView"
                delay={0.14}
                className="font-display italic"
                letterClassName="accent-text-gradient"
              />
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-2.5 max-w-2xl leading-relaxed">
              We provision NVMe Linux servers, configure firewalls and Docker isolation, apply routine CVE security updates, and maintain encrypted off-site backups.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/services/vps-selling-hosting/"
              className="interactive-press px-4 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs hover:opacity-95 transition-opacity"
            >
              VPS Selling &amp; Plans
            </Link>
            <Link
              href="/services/vps-management/"
              className="interactive-press px-4 py-2.5 rounded-full bg-white text-black font-semibold text-xs hover:bg-neutral-200 transition-colors"
            >
              VPS Management Service
            </Link>
            {!onHubPage ? (
              <Link
                href="/vps-cloud/"
                className="interactive-press px-4 py-2.5 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white"
              >
                Full VPS &amp; Cloud Hub →
              </Link>
            ) : null}
          </div>
        </div>

        {/* Animated Traffic & Security Pipeline Strip */}
        <div className="liquid-glass rounded-2xl p-5 sm:p-6 border border-white/10 overflow-hidden figma-grid-bg">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-neutral-300 mb-4">
            <span className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              Hardened Production VPS Traffic &amp; Protection Flow
            </span>
            <span className="text-[11px] font-mono-tech text-[#89AACC]">TLS 1.3 · Bridge Isolation · Restic Vault</span>
          </div>
          <div className="relative grid grid-cols-2 sm:grid-cols-5 gap-3 items-center text-center">
            {[
              { title: "Global Edge", sub: "Cloudflare WAF / DNS", color: "border-[#89AACC]/40 text-[#89AACC]" },
              { title: "Reverse Proxy", sub: "Nginx TLS 1.3 + Headers", color: "border-white/20 text-white" },
              { title: "App Containers", sub: "Docker + Health Probes", color: "border-emerald-400/35 text-emerald-300" },
              { title: "Private Data", sub: "Postgres + Redis (Bridge)", color: "border-[#89AACC]/40 text-[#a8c6e5]" },
              { title: "Patch & Vault", sub: "CVE Updates + Restic", color: "border-amber-400/35 text-amber-300" },
            ].map((node, i) => (
              <motion.div
                key={node.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                viewport={{ once: true }}
                transition={{ duration: 0.36, delay: i * 0.07 }}
                className={`p-3.5 rounded-2xl bg-[#0c0e13]/95 border ${node.color}`}
              >
                <div className="text-xs font-semibold text-white">{node.title}</div>
                <div className="text-[11px] font-mono-tech opacity-85 mt-0.5">{node.sub}</div>
              </motion.div>
            ))}
          </div>
          <div className="mt-4 h-[2px] w-full rounded-full bg-white/[0.06] overflow-hidden" aria-hidden="true">
            <motion.div
              className="h-full w-1/4 bg-gradient-to-r from-transparent via-[#89AACC] to-transparent"
              animate={{ x: ["-100%", "420%"] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>

        {/* Interactive 4-Tab Operations Simulator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 flex flex-col gap-2.5">
            {VPS_MODES.map((m) => {
              const Icon = m.icon;
              const isSelected = m.id === modeId;
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.16 }}
                  onClick={() => setModeId(m.id)}
                  className={`relative p-4 rounded-2xl border text-left flex items-center gap-3.5 cursor-pointer transition-colors duration-200 ${
                    isSelected
                      ? "border-[#89AACC]/50 shadow-[0_0_16px_rgba(137,170,204,0.1)]"
                      : "liquid-glass border-white/10 hover:border-white/25"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="vpsModeActiveBg"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-2xl liquid-glass-strong -z-10 pointer-events-none"
                    />
                  )}
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isSelected ? "accent-gradient text-black scale-105" : "bg-white/5 text-[#89AACC]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white">{m.label}</div>
                    <div className="text-[11px] text-neutral-400 truncate">{m.headline}</div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="lg:col-span-8 liquid-glass-strong border-beam rounded-2xl p-6 sm:p-7 border border-white/15">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mb-2">{active.headline}</h3>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{active.summary}</p>
                </div>

                {/* Terminal Preview */}
                <div className="rounded-xl bg-black/75 border border-white/10 p-4 font-mono-tech text-[11px] space-y-1.5 overflow-x-auto">
                  <div className="flex items-center gap-1.5 text-neutral-400 pb-2 border-b border-white/10 mb-2">
                    <Terminal className="w-3.5 h-3.5 text-[#89AACC]" />
                    <span>ops@karvion-vps:~# {active.id}</span>
                  </div>
                  {active.terminalLines.map((line, i) => (
                    <motion.div
                      key={`${active.id}-${i}`}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.18, delay: i * 0.045 }}
                      className={
                        line.startsWith("$")
                          ? "text-emerald-300"
                          : line.includes("ALLOW") || line.includes("OK")
                            ? "text-[#89AACC]"
                            : "text-neutral-300"
                      }
                    >
                      {line}
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {active.checks.map((c) => (
                    <div key={c} className="flex items-center gap-2 text-xs text-neutral-200 bg-white/[0.03] px-3.5 py-2.5 rounded-xl border border-white/10">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{c}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* VPS & Cloud Skills Matrix */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Cloud className="w-5 h-5 text-[#89AACC]" /> VPS, Cloud &amp; Server Security Skills
            </h3>
            <Link
              href={contactHref({ service: "VPS Management, Updates & Security Checking" })}
              className="text-xs font-mono-tech text-[#89AACC] hover:underline inline-flex items-center gap-1"
            >
              Request VPS Audit <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VPS_CLOUD_SKILLS.map((sk, idx) => (
              <SpotlightTiltCard key={sk.name} maxTilt={3.5}>
                <div className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-3 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-medium text-[#89AACC]">{sk.category}</span>
                      <span className="text-[11px] font-mono-tech text-neutral-400">{sk.level}%</span>
                    </div>
                    <h4 className="text-sm font-semibold text-white mb-1">{sk.name}</h4>
                    <p className="text-[13px] text-neutral-300 leading-relaxed">{sk.detail}</p>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.45, delay: (idx % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      style={{ width: `${sk.level}%` }}
                      className="h-full origin-left rounded-full accent-gradient"
                    />
                  </div>
                </div>
              </SpotlightTiltCard>
            ))}
          </div>
        </div>

        {showLiveChecker ? (
          <div className="liquid-glass-strong rounded-3xl p-6 sm:p-8 border border-white/15">
            <SecurityHeaderChecker />
          </div>
        ) : null}
      </div>
    </section>
  );
}
