import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Shield } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { contactHref } from "@/lib/links";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Cybersecurity Knowledge Centre | Karvion Technologies",
  description:
    "Defensive security checklists, API security controls, Linux hardening guides, responsible vulnerability disclosure, and authorized assessment requests.",
  path: "/security-center/",
});

export default function SecurityCenterPage() {
  const pillars = [
    {
      title: "Web & API Hardening Checklist",
      items: [
        "Enforce HTTPS + HSTS (`max-age=63072000`) + CSP + X-Frame-Options DENY",
        "Validate every JSON payload on the server via Zod/Pydantic schemas",
        "Verify object-level authorization (prevent BOLA/IDOR) on every endpoint",
        "Apply sliding-window rate limits on auth, upload, and enquiry endpoints",
      ],
    },
    {
      title: "Linux Server & Container Hardening",
      items: [
        "Disable root SSH login and password authentication; use SSH keys only",
        "Expose only ports 80/443 publicly; isolate Postgres & Redis in private networks",
        "Verify file upload MIME types via magic-byte headers before writing to disk",
        "Automate encrypted database backups and test restoration regularly",
      ],
    },
    {
      title: "Authentication & Session Hygiene",
      items: [
        "Hash passwords with Argon2id or bcrypt (cost >= 10)",
        "Use HttpOnly, Secure, SameSite=Lax cookies for privileged administrative sessions",
        "Implement account lockouts and audit logs for failed login attempts",
        "Never expose SMTP, database, or API secrets in frontend JS bundles",
      ],
    },
    {
      title: "Incident Response Readiness",
      items: [
        "Maintain immutable audit logs and centralized access telemetry",
        "Document key-rotation and session-revocation runbooks ahead of incidents",
        "Preserve forensic logs before wiping compromised containers",
        "Keep emergency contact workflows outside primary compromised channels",
      ],
    },
  ];

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Cybersecurity Knowledge Centre"
        title="Security"
        accentTitle="knowledge centre"
        description="Practical defensive checklists, responsible vulnerability disclosure standards, and authorized security assessment intake."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Security Center", path: "/security-center/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-8">
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-100 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="block text-amber-300 mb-1">Authorized Testing &amp; Responsible Disclosure Policy</strong>
            All active security assessments require written authorization and signed Rules of Engagement. To report a security vulnerability affecting Karvion Technologies assets responsibly, email{" "}
            <a
              href="mailto:admin@karviontechnologies.in"
              className="text-white hover:text-sky-300 underline font-mono-tech break-all sm:break-normal"
            >
              admin@karviontechnologies.in
            </a>{" "}
            with reproduction details and avoid accessing or modifying third-party data.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((p) => (
            <div key={p.title} className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4">
              <h2 className="text-xl font-semibold tracking-tight text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#89AACC]" /> {p.title}
              </h2>
              <ul className="space-y-2.5">
                {p.items.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-xs sm:text-sm text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Pre-Assessment Readiness &amp; Defensive Guides</h2>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            Effective application security combines automated regression checks with manual logic review. Before scheduling an authorized web or API assessment, engineering teams should prepare isolated staging accounts, map multi-tenant role boundaries, and verify HTTP response headers. Explore our detailed defensive engineering publications for step-by-step remediation patterns:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <Link href="/blog/owasp-api-security-top-10-preventing-bola-ssrf-and-token-abuse/" className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50 text-neutral-200">
              <span className="block font-semibold text-white mb-1">OWASP API Top 10 Defense</span>
              <span className="text-neutral-400">Preventing BOLA/IDOR, SSRF, and token abuse in modern REST APIs.</span>
            </Link>
            <Link href="/blog/zero-trust-webhook-verification-and-idempotent-payment-pipelines/" className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50 text-neutral-200">
              <span className="block font-semibold text-white mb-1">Zero-Trust Webhooks</span>
              <span className="text-neutral-400">HMAC signature verification, replay protection, and atomic order ledgers.</span>
            </Link>
            <Link href="/blog/what-is-penetration-testing-authorized-security-guide/" className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50 text-neutral-200">
              <span className="block font-semibold text-white mb-1">Authorized Pentesting Guide</span>
              <span className="text-neutral-400">How scope definition, RoE sign-off, and remediation re-testing work.</span>
            </Link>
          </div>
        </section>

        <div className="liquid-glass-strong rounded-2xl p-5 sm:p-8 border border-white/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Request an Authorized Security Assessment</h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-xl">
              Need manual web, API, or server security testing with formal scope verification and remediation guidance?
            </p>
          </div>
          <Link
            href={contactHref({ kind: "Security Assessment", service: "Penetration Testing Services" })}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full accent-gradient text-black font-semibold text-xs sm:text-sm shrink-0"
          >
            Request Security Assessment <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
