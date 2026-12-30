import Link from "next/link";
import { ArrowRight, LifeBuoy, Mail, Server, ShieldCheck, Wrench } from "lucide-react";
import { StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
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
    icon: Server,
    title: "Production Incident & VPS Support",
    detail:
      "Report container downtime, Nginx TLS renewals, database latency, or server alert escalations with your project reference or ticket number.",
    href: "/vps-cloud/",
    label: "VPS & Cloud Operations",
  },
  {
    icon: Wrench,
    title: "Application & API Maintenance",
    detail:
      "Request bug fixes, dependency upgrades, webhook troubleshooting, or schema migrations for delivered Next.js, Node.js, Python, and mobile builds.",
    href: "/knowledge-base/",
    label: "Client Knowledge Base",
  },
  {
    icon: ShieldCheck,
    title: "Responsible Security Disclosure",
    detail:
      "Report verified security issues affecting Karvion Technologies infrastructure responsibly or request post-remediation re-testing under an active engagement.",
    href: "/security-center/",
    label: "Security Knowledge Centre",
  },
];

export default function SupportPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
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

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SUPPORT_CHANNELS.map((ch) => {
              const Icon = ch.icon;
              return (
                <StaggerItem key={ch.title}>
                  <div className="liquid-glass kinetic-card rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4 h-full">
                    <div className="space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-sky-400/10 border border-sky-400/20 flex items-center justify-center">
                        <Icon className="w-4 h-4 text-sky-300" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight text-white">{ch.title}</h3>
                      <p className="text-xs text-slate-300 font-light leading-relaxed">{ch.detail}</p>
                    </div>
                    <Link
                      href={ch.href}
                      className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[#89AACC] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <span>{ch.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </Link>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <div className="liquid-glass rounded-2xl p-5 sm:p-6 border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-sky-400/10 border border-sky-400/25 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4 text-sky-300" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1 sm:gap-2">
                    <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400">
                      Direct escalation email
                    </span>
                    <a
                      href="mailto:admin@karviontechnologies.in"
                      className="text-xs sm:text-[13px] font-mono-tech font-medium text-white hover:text-sky-300 transition-colors break-all sm:break-normal"
                    >
                      admin@karviontechnologies.in
                    </a>
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed">
                    Existing clients can also check enquiry progress anytime.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                <Link
                  href="/assistant/"
                  className="interactive-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/[0.04] border border-white/15 hover:border-sky-400/50 text-xs font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>Ask Company Assistant</span>
                  <ArrowRight className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                </Link>
                <Link
                  href="/track-enquiry/"
                  className="interactive-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full accent-gradient text-slate-950 font-semibold text-xs hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <span>Track Enquiry Status</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </div>
        </section>
      </div>
    </div>
  );
}
