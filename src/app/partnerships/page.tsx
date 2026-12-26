import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHeader } from "@/components/PageHeader";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Partnerships & Agency Collaboration | Karvion Technologies",
  description:
    "Partner with Karvion Technologies for white-label software engineering, cybersecurity assessments, API infrastructure, and dedicated development.",
  path: "/partnerships/",
});

export default function PartnershipsPage() {
  const cfg = getSiteConfig();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Strategic Partnerships"
        title="Collaborate"
        accentTitle="globally"
        description="We partner with digital agencies, consultancies, and technology businesses seeking a reliable engineering and security partner."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Partnerships", path: "/partnerships/" },
        ]}
      />
      <div className="max-w-[1100px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">Partner Collaboration Models</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
              Design studios, digital marketing agencies, and IT consultancies partner with Karvion Technologies to expand delivery capacity across complex backend, API, VPS, and authorized AppSec projects.
            </p>
            <ul className="space-y-2.5 text-xs text-neutral-300">
              {[
                "NDA-backed engineering delivery with clean repository handover",
                "Co-delivered web, mobile, REST API, and Telegram/Discord automation builds",
                "Authorized pre-launch web & API security assessments for agency clients",
                "Dedicated Linux VPS provisioning, patching, and monitoring support",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-white/10 flex flex-wrap gap-3 text-xs font-mono-tech">
              <Link href="/service-agreement/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline">
                NDA &amp; Governance <ArrowRight className="w-3 h-3" />
              </Link>
              <Link href="/company-profile/" className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
                Company Profile Brief <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            defaultKind="Partnership"
            defaultService="Digital Consulting & Technical Services"
            budgetTiers={cfg.budgetTiers}
            servicesList={SERVICE_DIVISIONS.map((d) => d.title)}
          />
        </div>
      </div>
    </div>
  );
}
