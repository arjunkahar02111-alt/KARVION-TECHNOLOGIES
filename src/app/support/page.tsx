import Link from "next/link";
import { ArrowRight, CheckCircle2, LifeBuoy } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SupportCenterClient } from "@/components/SupportCenterClient";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Client Support Center | Karvion Technologies",
  description:
    "Open a support ticket, track resolution status, or request technical maintenance from Karvion Technologies.",
  path: "/support/",
});

const SUPPORT_CHANNELS = [
  {
    title: "Production Incident & VPS Support",
    detail:
      "Report container downtime, Nginx TLS renewals, database latency, or server alert escalations with your project reference or ticket number.",
    href: "/vps-cloud/",
    label: "VPS & Cloud Operations",
  },
  {
    title: "Application & API Maintenance",
    detail:
      "Request bug fixes, dependency upgrades, webhook troubleshooting, or schema migrations for delivered Next.js, Node.js, Python, and mobile builds.",
    href: "/knowledge-base/",
    label: "Client Knowledge Base",
  },
  {
    title: "Responsible Security Disclosure",
    detail:
      "Report verified security issues affecting Karvion Technologies infrastructure responsibly or request post-remediation re-testing under an active engagement.",
    href: "/security-center/",
    label: "Security Knowledge Centre",
  },
];

export default function SupportPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Client Support"
        title="Support"
        accentTitle="center"
        description="Submit a technical, billing, API, or maintenance support ticket and track engineering responses."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Support Center", path: "/support/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        <SupportCenterClient />

        <section className="space-y-5 pt-4 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2 mb-1">
                <LifeBuoy className="w-3.5 h-3.5" /> Support Triage &amp; Workflows
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                How Engineering Support Requests Are Handled
              </h2>
            </div>
            <Link href="/faq/" className="text-xs font-mono-tech text-[#89AACC] hover:underline shrink-0">
              Browse Common FAQs →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SUPPORT_CHANNELS.map((ch) => (
              <div key={ch.title} className="liquid-glass rounded-3xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold tracking-tight text-white">{ch.title}</h3>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{ch.detail}</p>
                </div>
                <Link href={ch.href} className="inline-flex items-center gap-1 text-xs font-mono-tech text-[#89AACC] hover:underline">
                  {ch.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-300">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              Direct escalation email: <span className="text-white font-mono-tech">admin@karviontechnologies.in</span> · Existing clients can also check enquiry progress anytime.
            </span>
            <div className="flex flex-wrap gap-4">
              <Link href="/assistant/" className="text-[#89AACC] hover:underline font-mono-tech">
                Ask Company Assistant →
              </Link>
              <Link href="/track-enquiry/" className="text-[#89AACC] hover:underline font-mono-tech">
                Track Enquiry Status →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
