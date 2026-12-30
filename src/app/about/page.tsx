import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink, Shield, Terminal } from "lucide-react";
import { MotionReveal } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { SpotlightTiltCard } from "@/components/SpotlightTiltCard";
import { COMPANY_ABOUT, COMPANY_IDENTITY, FOUNDER_PROFILE } from "@/data/company";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "About Karvion Technologies | Engineering & Security",
  description:
    "Learn about Karvion Technologies — our mission, engineering standards, security-first principles, and global software, AI, and cybersecurity capabilities.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="About Karvion Technologies"
        title="Engineering secure,"
        accentTitle="intelligent systems"
        description={COMPANY_ABOUT.intro}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Who We Are</h2>
            {COMPANY_ABOUT.overviewParagraphs.map((p, i) => (
              <p key={i} className="text-sm text-neutral-300 font-light leading-relaxed">
                {p}
              </p>
            ))}
            <div className="pt-4 flex flex-wrap gap-3">
              <Link href="/services/" className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold">
                Explore Services
              </Link>
              <Link href="/products/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white hover:text-[#89AACC]">
                View Software Products
              </Link>
              <Link href="/company-profile/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white">
                Company Profile Brief
              </Link>
              <Link href="/contact/" className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white inline-flex items-center gap-1.5">
                Start a Conversation <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-white/[0.08] text-xs">
              <div className="rounded-xl bg-white/[0.025] border border-white/[0.08] px-3.5 py-2.5">
                <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">Official Brand Identity</dt>
                <dd className="text-slate-100 font-medium mt-0.5">{COMPANY_IDENTITY.brandName}</dd>
              </div>
              <div className="rounded-xl bg-white/[0.025] border border-white/[0.08] px-3.5 py-2.5">
                <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">Country</dt>
                <dd className="text-slate-100 font-medium mt-0.5">{COMPANY_IDENTITY.country}</dd>
              </div>
              <div className="rounded-xl bg-white/[0.025] border border-white/[0.08] px-3.5 py-2.5 min-w-0">
                <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">Official Website</dt>
                <dd className="mt-0.5">
                  <Link href="/company-profile/" className="text-sky-300 hover:underline font-mono-tech break-all sm:break-normal">
                    www.karviontechnologies.in
                  </Link>
                </dd>
              </div>
              <div className="rounded-xl bg-white/[0.025] border border-white/[0.08] px-3.5 py-2.5 min-w-0">
                <dt className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">Direct Contact</dt>
                <dd className="mt-0.5">
                  <a href="mailto:admin@karviontechnologies.in" className="text-sky-300 hover:underline font-mono-tech break-all sm:break-normal">
                    admin@karviontechnologies.in
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">At a Glance</div>
              <dl className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-2.5">
                  <dt className="text-neutral-400">Operating Base</dt>
                  <dd className="text-white font-medium text-right">{COMPANY_IDENTITY.country} (Global Delivery)</dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-2.5">
                  <dt className="text-neutral-400">Service Scope</dt>
                  <dd className="text-white font-medium text-right">14 Engineering &amp; Security Divisions</dd>
                </div>
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-2.5">
                  <dt className="text-neutral-400">IP Ownership</dt>
                  <dd className="text-white font-medium text-right">Full client codebase handover</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-neutral-400">Security Ethics</dt>
                  <dd className="text-white font-medium text-right">Signed authorization &amp; RoE only</dd>
                </div>
              </dl>
              <div className="pt-2 flex flex-wrap gap-3 text-xs">
                <Link href="/mission-vision/" className="inline-flex items-center gap-1 text-[#89AACC] hover:underline font-medium">
                  Mission &amp; Governance Charter <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link href="/why-choose-us/" className="inline-flex items-center gap-1 text-neutral-300 hover:text-white">
                  Why Choose Karvion <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-2">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">In Simple Words</div>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
                We help businesses build dependable software, automate routine work with AI and APIs, host cleanly on Linux servers, and fix security gaps before attackers find them.
              </p>
            </div>
          </div>
        </div>

        <MotionReveal>
        <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#89AACC]" /> How We Deliver Software
            </h2>
            <Link href="/how-we-work/" className="text-xs font-medium text-[#89AACC] hover:underline">
              Explore 7-Step Process →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Clear Scoping First",
                detail: "Every build begins with agreed features, architecture diagrams, and realistic milestones.",
              },
              {
                title: "Security Built In",
                detail: "Input validation, strict user permissions, and TLS hardening are engineered from sprint one.",
              },
              {
                title: "Maintainable Code",
                detail: "Clean TypeScript, Python, and SQL codebases handed over with runbooks and migration scripts.",
              },
              {
                title: "Honest Statuses",
                detail: "Available services, Beta utilities, and in-development tools are labeled accurately at all times.",
              },
            ].map((v) => (
              <div key={v.title} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/35 transition-colors">
                <h3 className="text-sm font-semibold text-white mb-1">{v.title}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">{v.detail}</p>
              </div>
            ))}
          </div>
        </div>
        </MotionReveal>

        {/* Founder & Lead Architect Profile */}
        <MotionReveal delay={0.05}>
        <SpotlightTiltCard maxTilt={2.5}>
        <section className="liquid-glass-strong rounded-2xl p-6 sm:p-8 border border-white/15 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-center gap-4">
              <img
                src={FOUNDER_PROFILE.photoUrl}
                alt="Arjun Kahar — Founder & CEO of KARVION TECHNOLOGIES"
                width={80}
                height={80}
                loading="lazy"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#89AACC]/40 shrink-0"
              />
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5" /> Founder &amp; CEO
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-1">
                  {FOUNDER_PROFILE.name}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  {FOUNDER_PROFILE.role} of {COMPANY_IDENTITY.brandName} · {FOUNDER_PROFILE.location}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0 self-start">
              <Link
                href="/about/arjun-kahar/"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs"
              >
                Full Founder Profile <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <a
                href={FOUNDER_PROFILE.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full liquid-glass text-white text-xs hover:text-[#89AACC]"
              >
                Developer Portfolio <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
            {FOUNDER_PROFILE.bio}
          </p>
          <blockquote className="p-4 rounded-2xl bg-black/45 border border-white/10 text-xs italic text-[#a8c6e5]">
            &ldquo;{FOUNDER_PROFILE.philosophy}&rdquo;
          </blockquote>

          <div className="flex flex-wrap gap-2">
            {FOUNDER_PROFILE.specializations.map((sp) => (
              <span
                key={sp}
                className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-mono-tech text-neutral-200"
              >
                {sp}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 pt-2 text-xs text-neutral-400">
            <a href={FOUNDER_PROFILE.socials.portfolio} target="_blank" rel="noopener noreferrer" className="hover:text-[#89AACC]">
              Portfolio ↗
            </a>
            <a href={FOUNDER_PROFILE.socials.x} target="_blank" rel="noopener noreferrer" className="hover:text-[#89AACC]">
              X / Twitter ↗
            </a>
            <a href={FOUNDER_PROFILE.socials.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-[#89AACC]">
              Instagram ↗
            </a>
          </div>
        </section>
        </SpotlightTiltCard>
        </MotionReveal>
      </div>
    </div>
  );
}
