import Link from "next/link";
import { ArrowRight, ArrowUpRight, ExternalLink, Globe, Mail, Shield, Terminal } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { COMPANY_ABOUT, FOUNDER_PROFILE } from "@/data/company";
import { getAllProjects } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Arjun Kahar — Founder & CEO of KARVION TECHNOLOGIES",
  description:
    "Official profile of Arjun Kahar, Founder & CEO of KARVION TECHNOLOGIES — full-stack engineering, AI systems, API architecture, and authorized cybersecurity in India.",
  path: "/about/arjun-kahar/",
});

export default async function ArjunKaharFounderPage() {
  await ensureMongoHydrated();
  const projects = getAllProjects().slice(0, 6);

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// FOUNDER & CEO PROFILE"
        title="Arjun Kahar —"
        accentTitle="Founder & CEO"
        description="Founder & CEO of KARVION TECHNOLOGIES, leading software architecture, AI engineering, API infrastructure, and authorized cybersecurity initiatives from India."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about/" },
          { name: "Arjun Kahar", path: "/about/arjun-kahar/" },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        {/* Profile Summary & Direct Identity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 liquid-glass-strong rounded-3xl p-6 sm:p-8 border border-white/15 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <div className="text-[11px] font-mono-tech uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5" /> Executive &amp; Engineering Leadership
                </div>
                <h2 className="text-2xl sm:text-3xl font-display italic text-white mt-1">
                  {FOUNDER_PROFILE.name}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-300 mt-1">
                  {FOUNDER_PROFILE.role} ·{" "}
                  <Link href="/" className="text-[#89AACC] hover:underline font-medium">
                    KARVION TECHNOLOGIES
                  </Link>{" "}
                  · {FOUNDER_PROFILE.location}
                </p>
              </div>
              <a
                href={FOUNDER_PROFILE.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs shrink-0"
              >
                Official Portfolio <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-4 text-sm text-neutral-300 font-light leading-relaxed">
              <p>
                <strong className="text-white font-medium">{FOUNDER_PROFILE.name}</strong> is the{" "}
                <strong className="text-white font-medium">{FOUNDER_PROFILE.role}</strong> of{" "}
                <Link href="/" className="text-[#89AACC] hover:underline">
                  KARVION TECHNOLOGIES
                </Link>
                , an India-based technology brand focused on engineering secure, intelligent, and scalable digital
                systems for startups, businesses, and enterprises worldwide.
              </p>
              <p>{FOUNDER_PROFILE.bio}</p>
              <p>
                Rather than separating executive direction from hands-on technical delivery, Arjun directly oversees
                system architecture, security-first code standards, API design, and infrastructure hardening across
                client and internal R&amp;D builds.
              </p>
            </div>

            <blockquote className="p-4 rounded-2xl bg-black/45 border border-white/10 text-xs sm:text-sm italic text-[#a8c6e5]">
              &ldquo;{FOUNDER_PROFILE.philosophy}&rdquo;
            </blockquote>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about/"
                className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold inline-flex items-center gap-1.5"
              >
                About KARVION TECHNOLOGIES <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/services/"
                className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white hover:text-[#89AACC]"
              >
                Explore Engineering Services
              </Link>
              <Link
                href="/contact/"
                className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white inline-flex items-center gap-1.5"
              >
                Contact Leadership <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold text-white">Verified Identity &amp; Links</h2>
              <dl className="space-y-3 text-xs">
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Name</dt>
                  <dd className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.name}</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Designation</dt>
                  <dd className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.role}</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Organization</dt>
                  <dd className="mt-0.5">
                    <Link href="/" className="text-[#89AACC] hover:underline font-medium">
                      KARVION TECHNOLOGIES
                    </Link>
                  </dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Country</dt>
                  <dd className="text-neutral-200 mt-0.5">India (IST · UTC +5:30)</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Official Website</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
                    <Link href="/" className="text-[#89AACC] hover:underline font-mono-tech">
                      www.karviontechnologies.in
                    </Link>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Direct Contact</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
                    <a
                      href={`mailto:${FOUNDER_PROFILE.email}`}
                      className="text-[#89AACC] hover:underline font-mono-tech"
                    >
                      {FOUNDER_PROFILE.email}
                    </a>
                  </dd>
                </div>
              </dl>

              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="font-mono-tech text-[10px] uppercase text-neutral-400">Official Profiles</div>
                <div className="flex flex-wrap gap-3 text-xs text-neutral-300">
                  <a
                    href={FOUNDER_PROFILE.socials.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#89AACC] underline"
                  >
                    Portfolio ↗
                  </a>
                  <a
                    href={FOUNDER_PROFILE.socials.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#89AACC] underline"
                  >
                    X (Twitter) ↗
                  </a>
                  <a
                    href={FOUNDER_PROFILE.socials.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#89AACC] underline"
                  >
                    Instagram ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-mono-tech uppercase text-[#89AACC] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> Company Vision
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">{COMPANY_ABOUT.vision}</p>
              <p className="text-xs text-neutral-400 leading-relaxed">{COMPANY_ABOUT.mission}</p>
            </div>
          </aside>
        </section>

        {/* Core Technical Expertise */}
        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-display italic text-white">Core Technical Focus &amp; Engineering Interests</h2>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed max-w-3xl">
            Technical work spans full-stack web architecture, AI/LLM pipelines, API gateways, Linux cloud operations,
            and authorized defensive security reviews.
          </p>
          <div className="flex flex-wrap gap-2.5">
            {FOUNDER_PROFILE.specializations.map((sp) => (
              <span
                key={sp}
                className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-mono-tech text-neutral-200"
              >
                {sp}
              </span>
            ))}
          </div>
        </section>

        {/* Verified Company Projects & Engineering Builds */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-display italic text-white">
                Engineering Builds &amp; R&amp;D Architectures at KARVION TECHNOLOGIES
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Documented internal platforms and architecture blueprints published across the Karvion catalog.
              </p>
            </div>
            <Link href="/projects/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              View All Projects →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj) => (
              <Link
                key={proj.slug}
                href={`/projects/${proj.slug}/`}
                className="liquid-glass rounded-3xl p-5 border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="text-[10px] font-mono-tech uppercase text-[#89AACC] mb-1">
                    {proj.category} · {proj.status}
                  </div>
                  <h3 className="text-base font-semibold text-white group-hover:text-[#a8c6e5] transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">{proj.subtitle}</p>
                </div>
                <span className="text-xs font-mono-tech text-[#89AACC] inline-flex items-center gap-1 pt-1">
                  Read Case Study <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
