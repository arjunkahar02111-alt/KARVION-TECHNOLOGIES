import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink, Shield, Terminal } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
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
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// ABOUT KARVION TECHNOLOGIES"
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
          <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="text-2xl font-display italic text-white">Who We Are</h2>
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
            <p className="text-xs text-neutral-400 pt-2">
              Official brand identity: <strong className="text-neutral-200">{COMPANY_IDENTITY.brandName}</strong> ·
              Country: <strong className="text-neutral-200">{COMPANY_IDENTITY.country}</strong> · Official website:{" "}
              <Link href="/company-profile/" className="text-[#89AACC] hover:underline font-mono-tech">
                www.karviontechnologies.in
              </Link>{" "}
              · Direct contact:{" "}
              <a href="mailto:admin@karviontechnologies.in" className="text-[#89AACC] hover:underline font-mono-tech">
                admin@karviontechnologies.in
              </a>
            </p>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC] mb-2">Mission</div>
              <p className="text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.mission}</p>
            </div>
            <div className="liquid-glass rounded-3xl p-6 border border-white/10">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC] mb-2">Vision</div>
              <p className="text-sm text-neutral-200 leading-relaxed">{COMPANY_ABOUT.vision}</p>
            </div>
          </div>
        </div>

        <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10">
          <h2 className="text-2xl font-display italic text-white mb-6 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[#89AACC]" /> Our Core Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COMPANY_ABOUT.coreValues.map((v) => (
              <div key={v.title} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <h3 className="text-sm font-semibold text-white mb-1">{v.title}</h3>
                <p className="text-xs text-neutral-400 leading-relaxed">{v.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Founder & Lead Architect Profile */}
        <section className="liquid-glass-strong rounded-3xl p-6 sm:p-8 border border-white/15 space-y-5">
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
                <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5" /> Founder &amp; CEO
                </div>
                <h2 className="text-2xl sm:text-3xl font-display italic text-white mt-1">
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
            <a href={FOUNDER_PROFILE.socials.github} target="_blank" rel="noopener noreferrer" className="hover:text-[#89AACC]">
              GitHub ↗
            </a>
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
      </div>
    </div>
  );
}
