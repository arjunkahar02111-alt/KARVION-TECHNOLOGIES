import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, Server, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { VpsOperationsShowcase } from "@/components/VpsOperationsShowcase";
import { getAllProjects } from "@/lib/db";
import { contactHref } from "@/lib/links";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, serviceJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "VPS Selling, Management & Security | Karvion Technologies",
  description:
    "Custom NVMe Linux VPS selling & provisioning, managed server updates, live security checking, Docker isolation, Nginx TLS, and encrypted off-site backups.",
  path: "/vps-cloud/",
});

const VPS_ARCHITECTURE_PILLARS = [
  {
    title: "Baseline Linux Hardening & Firewalling",
    points: [
      "Non-root sudo administration with Ed25519 SSH keys only (root password SSH disabled)",
      "UFW / nftables default-deny ingress rules permitting only HTTP/HTTPS and authorized admin ports",
      "Fail2ban brute-force jails, sysctl kernel hardening, and automated log rotation caps",
    ],
    href: "/services/linux-server-administration/",
    label: "Linux Server Administration",
  },
  {
    title: "Container Isolation & Zero-Downtime Reverse Proxy",
    points: [
      "PostgreSQL, MongoDB, and Redis bound exclusively to private Docker bridge networks",
      "Nginx / Caddy reverse proxy with TLS 1.3, HSTS, CSP, and per-route rate limiting",
      "Health-checked rolling container deployments keeping previous digests ready for rollback",
    ],
    href: "/services/vps-management/",
    label: "Managed VPS Operations",
  },
  {
    title: "Custom NVMe Provisioning & Encrypted Backups",
    points: [
      "Right-sized KVM NVMe VPS instances across global regions for bots, APIs, and SaaS apps",
      "Unattended OS CVE patching with scheduled kernel maintenance windows",
      "Encrypted daily Restic / pg_dump off-site snapshots with periodic restore verification drills",
    ],
    href: "/services/vps-selling-hosting/",
    label: "Order Custom NVMe VPS",
  },
  {
    title: "Server Deployment & Performance Optimization",
    points: [
      "Zero-downtime Docker Compose rollouts with pre-cutover health checks",
      "Nginx HTTP/2, Brotli/gzip compression, and Linux sysctl TCP/BBR tuning",
      "Redis caching and PostgreSQL connection pooling for predictable latency",
    ],
    href: "/services/devops/",
    label: "Cloud & DevOps Engineering",
  },
];

const VPS_FAQS = [
  {
    q: "Do you provision new VPS servers or manage existing client-owned servers?",
    a: "Both. Karvion Technologies offers custom-sized NVMe Linux VPS provisioning as well as full management, patching, and security checking for existing Ubuntu or Debian servers across major cloud providers.",
  },
  {
    q: "What security hardening is applied to managed Linux VPS nodes?",
    a: "Standard baselines include Ed25519 SSH-key-only authentication (root password login disabled), UFW/nftables default-deny firewalls, Fail2ban intrusion jails, TLS 1.3 reverse proxies, and private Docker bridge isolation for databases.",
  },
  {
    q: "How are application performance and OS updates handled without downtime?",
    a: "We apply unattended CVE security patches on controlled schedules, tune Nginx HTTP/2/Brotli, Redis caching, and database connection pools, and run health-checked container swaps keeping previous image digests ready for rollback.",
  },
  {
    q: "How do backups and recovery verification work?",
    a: "Automated daily encrypted pg_dump, MongoDB, and volume snapshots are shipped off-site via Restic with retention rotation and periodic test restores in isolated containers.",
  },
];

export default async function VpsCloudPage() {
  await ensurePublicCmsHydrated();
  const cloudProjects = getAllProjects().filter((p) => p.category === "Cloud & Infrastructure");
  const vpsFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: VPS_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            serviceJsonLd({
              name: "Managed Linux VPS Hosting & Cloud Operations",
              description:
                "Custom NVMe Linux VPS provisioning, automated OS & security patching, Docker isolation, Nginx TLS, and encrypted off-site backups.",
              path: "/vps-cloud/",
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(vpsFaqSchema) }}
      />
      <PageHeader
        eyebrow="VPS Selling, Management & DevOps"
        title="VPS selling &"
        accentTitle="managed cloud ops"
        description="Custom-sized NVMe Linux VPS provisioning & selling, automated OS/security updates, periodic server security checking, Docker isolation, and encrypted backup recovery."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
          { name: "VPS & Cloud Hub", path: "/vps-cloud/" },
        ]}
      />

      <VpsOperationsShowcase showLiveChecker />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-8 space-y-12">
        <div className="liquid-glass rounded-2xl p-5 sm:p-6 border border-white/10 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-1">In Simple Terms</div>
            <p className="text-neutral-300 font-light leading-relaxed">
              Need a reliable server for your app, website, or automation bot without managing Linux security updates yourself? We either set up a fast NVMe server for you or take care of your existing Ubuntu/Debian server with automated backups and monitoring.
            </p>
          </div>
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-1">Technical Implementation</div>
            <p className="text-neutral-300 font-light leading-relaxed">
              Ed25519 key-only SSH, UFW/nftables firewalls, Docker private bridge isolation for PostgreSQL/Redis, Nginx TLS 1.3 reverse proxies, and scheduled Restic encrypted snapshots.
            </p>
          </div>
        </div>

        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2 mb-1">
                <Server className="w-3.5 h-3.5" /> Infrastructure Architecture Standard
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Production VPS Security, Patching &amp; Backup Lifecycle
              </h2>
            </div>
            <Link
              href="/blog/deploying-secure-nextjs-apps-ubuntu-vps-docker-nginx/"
              className="text-xs font-medium text-[#89AACC] hover:underline shrink-0"
            >
              Read Ubuntu VPS Docker Guide →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {VPS_ARCHITECTURE_PILLARS.map((pillar) => (
              <div key={pillar.title} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold tracking-tight text-white">{pillar.title}</h3>
                  <ul className="space-y-2 text-xs text-neutral-300 leading-relaxed">
                    {pillar.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href={pillar.href} className="inline-flex items-center gap-1 text-xs font-medium text-[#89AACC] hover:underline">
                  {pillar.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
            <div className="flex items-start gap-2.5 text-neutral-300 min-w-0">
              <ShieldCheck className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-relaxed">
                Pair managed VPS infrastructure with database tuning, security audits, and endpoint telemetry.
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-2 shrink-0">
              <Link href="/services/database-development/" className="text-[#89AACC] hover:underline whitespace-nowrap">
                Database Engineering →
              </Link>
              <Link href="/services/penetration-testing/" className="text-[#89AACC] hover:underline whitespace-nowrap">
                Penetration Testing →
              </Link>
              <Link href="/products/karvion-network-intelligence/" className="text-[#89AACC] hover:underline whitespace-nowrap">
                Karvion Network Intelligence →
              </Link>
            </div>
          </div>
        </section>

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">VPS &amp; Cloud Infrastructure FAQ</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {VPS_FAQS.map((item) => (
              <div key={item.q} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="text-sm font-semibold text-white">{item.q}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Verified Cloud &amp; VPS Projects</h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/services/vps-selling-hosting/" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-black font-semibold text-xs">
                Order Custom VPS <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link href={contactHref({ service: "VPS Management, Updates & Security Checking" })} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs">
                Request VPS Management <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {cloudProjects.map((proj) => (
              <Link
                key={proj.slug}
                href={`/projects/${proj.slug}/`}
                className="liquid-glass rounded-2xl overflow-hidden border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col"
              >
                <div className="h-44 bg-[#0b0d12]">
                  <img
                    src={proj.imageUrl.startsWith("/images/projects/") ? `${proj.imageUrl}?v=2` : proj.imageUrl}
                    alt={`${proj.title} architecture diagram`}
                    width={800}
                    height={450}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">{proj.status}</div>
                    <h3 className="text-base font-semibold text-white mt-1">{proj.title}</h3>
                    <p className="text-xs text-neutral-400 mt-1">{proj.subtitle}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-3">
                    {proj.technologies.slice(0, 4).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] text-neutral-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
