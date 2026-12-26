import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageHeader } from "@/components/PageHeader";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Book a Technical Consultation | Karvion Technologies",
  description:
    "Schedule a technical consultation with Karvion Technologies for software architecture, AI integration, API design, or cybersecurity posture planning.",
  path: "/consultation/",
});

export default function ConsultationPage() {
  const cfg = getSiteConfig();
  const servicesList = SERVICE_DIVISIONS.map((d) => d.title);

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Technical Consultation"
        title="Schedule a"
        accentTitle="consultation"
        description="Discuss software architecture, stack selection, cloud migration, or authorized security testing directly with our engineering team."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Consultation", path: "/consultation/" },
        ]}
      />
      <div className="max-w-[1100px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
            <h2 className="text-xl font-semibold tracking-tight text-white">What We Cover in a Technical Consultation</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
              Consultations connect founders, CTOs, and operations leads directly with Karvion engineering specialists to evaluate architecture trade-offs before committing to full implementation.
            </p>
            <ul className="space-y-2.5 text-xs text-neutral-300">
              {[
                "Software & multi-tenant SaaS stack and database schema validation",
                "REST API gateway design, rate limiting, and webhook security review",
                "Ubuntu VPS sizing, Docker isolation, and zero-downtime migration planning",
                "Authorized penetration testing scope and Rules of Engagement preparation",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-white/10 flex flex-wrap gap-3 text-xs font-mono-tech">
              <Link href="/services/technology-consulting/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline">
                Consulting Division <ArrowRight className="w-3 h-3" />
              </Link>
              <Link href="/trust-center/" className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
                Trust Center <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            defaultKind="Consultation"
            defaultService="Digital Consulting & Technical Services"
            budgetTiers={cfg.budgetTiers}
            servicesList={servicesList}
          />
        </div>
      </div>
    </div>
  );
}
