import Link from "next/link";
import { ArrowRight, CheckCircle2, Shield } from "lucide-react";
import { MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { COMPANY_ABOUT } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Our Mission, Vision & Values | Karvion Technologies",
  description:
    "Discover Karvion Technologies' mission, global vision, and core principles: security first, transparency, reliability, and responsible engineering.",
  path: "/mission-vision/",
});

const GOVERNANCE_COMMITMENTS = [
  {
    title: "Security-by-Design Architecture",
    detail:
      "Every web application, REST API, database schema, and Linux VPS deployment starts with threat modeling, strict input validation, least-privilege roles, and encrypted transport rather than bolting on security before launch.",
    href: "/security-center/",
    label: "Security Knowledge Centre",
  },
  {
    title: "Written Authorization & Lawful Boundaries",
    detail:
      "Penetration testing, vulnerability assessments, and reverse engineering engagements operate strictly under signed written authorization, explicit Rules of Engagement (RoE), and defensive research ethics.",
    href: "/service-agreement/",
    label: "Read Service & Authorization Policy",
  },
  {
    title: "Full IP Ownership & Zero Lock-In",
    detail:
      "Clients receive clean, documented source repositories, infrastructure-as-code Docker/Nginx configurations, and database migration playbooks upon milestone completion—never trapped in proprietary black boxes.",
    href: "/trust-center/",
    label: "Visit Trust Center",
  },
  {
    title: "Honest Status & Verifiable Claims",
    detail:
      "We publish verified product readiness states transparently (Beta, In Development, Coming Soon) and never fabricate client testimonials, fake certifications, or artificial pricing claims.",
    href: "/why-choose-us/",
    label: "Working Principles",
  },
];

export default function MissionVisionPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Mission & Vision"
        title="Purpose-driven"
        accentTitle="engineering"
        description="Building long-term international partnerships grounded in security, transparency, and reliable software craftsmanship."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Mission & Vision", path: "/mission-vision/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <StaggerItem>
            <div className="liquid-glass kinetic-card rounded-2xl p-8 border border-white/10 h-full">
              <span className="text-xs font-medium uppercase tracking-wider text-sky-300">Our Mission</span>
              <h2 className="text-3xl font-semibold tracking-tight text-white mt-2 mb-4">Practical software built for real work</h2>
              <p className="text-sm text-slate-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
            </div>
          </StaggerItem>
          <StaggerItem>
            <div className="liquid-glass kinetic-card rounded-2xl p-8 border border-white/10 h-full">
              <span className="text-xs font-medium uppercase tracking-wider text-sky-300">Our Vision</span>
              <h2 className="text-3xl font-semibold tracking-tight text-white mt-2 mb-4">Trusted global engineering partner</h2>
              <p className="text-sm text-slate-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
            </div>
          </StaggerItem>
        </StaggerGrid>

        <section className="space-y-4">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Core Engineering Values</h2>
          <MotionReveal>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {COMPANY_ABOUT.coreValues.map((v) => (
                <div key={v.title} className="liquid-glass kinetic-card rounded-2xl p-5 border border-white/10">
                  <h3 className="text-base font-semibold text-white mb-1.5">{v.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{v.detail}</p>
                </div>
              ))}
            </div>
          </MotionReveal>
        </section>

        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2 mb-1">
                <Shield className="w-3.5 h-3.5" /> Operational Charter
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                How Our Mission Translates Into Engineering Practice
              </h2>
            </div>
            <Link href="/company-profile/" className="text-xs font-medium text-[#89AACC] hover:underline shrink-0">
              View Company Profile Brief →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GOVERNANCE_COMMITMENTS.map((item) => (
              <div key={item.title} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold tracking-tight text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{item.title}</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">{item.detail}</p>
                </div>
                <Link href={item.href} className="inline-flex items-center gap-1 text-xs font-medium text-[#89AACC] hover:underline">
                  {item.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3 text-xs">
            <Link href="/about/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:text-white">
              About Karvion
            </Link>
            <Link href="/how-we-work/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:text-white">
              7-Step Delivery Lifecycle
            </Link>
            <Link href="/services/" className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-neutral-200 hover:text-white">
              14 Service Divisions
            </Link>
          </div>
          <Link href="/contact/" className="inline-flex px-7 py-3 rounded-full accent-gradient text-black font-semibold text-xs sm:text-sm">
            Discuss Your Requirements
          </Link>
        </div>
      </div>
    </div>
  );
}
