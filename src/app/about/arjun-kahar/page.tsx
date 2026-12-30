import Link from "next/link";
import { ArrowRight, ArrowUpRight, Building2, ExternalLink, Globe, Mail, Shield } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { COMPANY_ABOUT, COMPANY_IDENTITY, FOUNDER_PROFILE } from "@/data/company";
import { getAllProducts, getAllProjects, getSiteConfig } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Arjun Kahar — Founder & CEO of KARVION TECHNOLOGIES",
  description:
    "Official profile of Arjun Kahar, Founder & CEO of KARVION TECHNOLOGIES (karviontechnologies.in) in India — software, AI, APIs, and cybersecurity.",
  path: "/about/arjun-kahar/",
  type: "profile",
  profile: {
    firstName: "Arjun",
    lastName: "Kahar",
    username: "ArjunKahar021",
  },
  image: FOUNDER_PROFILE.photoUrl,
});

export default async function ArjunKaharFounderPage() {
  await ensurePublicCmsHydrated();
  const cfg = getSiteConfig();
  const projects = getAllProjects();
  const products = getAllProducts();
  const linkedInUrl =
    (FOUNDER_PROFILE.socials.linkedin || process.env.NEXT_PUBLIC_LINKEDIN_FOUNDER_URL || process.env.LINKEDIN_FOUNDER_URL || cfg.socialLinks.linkedin || "").trim();

  const founderFaqs = [
    {
      q: "Who is Arjun Kahar?",
      a: "Arjun Kahar is an India-based Full-Stack Developer, System Architect, and Cybersecurity Practitioner, and the Founder & CEO of KARVION TECHNOLOGIES (https://www.karviontechnologies.in/).",
    },
    {
      q: "Is Arjun Kahar the CEO of KARVION TECHNOLOGIES?",
      a: "Yes. Arjun Kahar serves as Founder & CEO of KARVION TECHNOLOGIES (karviontechnologies.in), directly overseeing software architecture, AI systems, API engineering, and authorized cybersecurity services from India.",
    },
    {
      q: "What are the official websites of Arjun Kahar and KARVION TECHNOLOGIES?",
      a: "The official company website of KARVION TECHNOLOGIES is https://www.karviontechnologies.in/ and Arjun Kahar's personal developer portfolio is https://www.arjunkaharofficial.in/.",
    },
  ];

  const founderFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: founderFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(founderFaqSchema) }}
      />
      <PageHeader
        eyebrow="Founder & CEO Profile · India"
        title="Arjun Kahar —"
        accentTitle="Founder & CEO"
        description="Founder & CEO of KARVION TECHNOLOGIES (karviontechnologies.in), leading software architecture, AI engineering, API infrastructure, and authorized cybersecurity initiatives from India."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About Us", path: "/about/" },
          { name: "Arjun Kahar", path: "/about/arjun-kahar/" },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        {/* Profile Summary, Photograph & Direct Identity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 liquid-glass-strong rounded-2xl p-6 sm:p-8 border border-white/15 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 border-b border-white/10 pb-6">
              <figure className="shrink-0">
                <img
                  src={FOUNDER_PROFILE.photoUrl}
                  alt="Arjun Kahar — Founder & CEO of KARVION TECHNOLOGIES"
                  width={160}
                  height={160}
                  className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border border-[#89AACC]/40 shadow-xl"
                />
              </figure>
              <div className="flex-1 space-y-2">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5" /> Executive &amp; Engineering Leadership
                </div>
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  {FOUNDER_PROFILE.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className="text-white font-medium whitespace-nowrap">{FOUNDER_PROFILE.role}</strong>
                  <span className="text-slate-600" aria-hidden="true">|</span>
                  <Link href="/company-profile/" className="text-sky-300 hover:underline font-medium whitespace-nowrap">
                    {COMPANY_IDENTITY.brandName}
                  </Link>
                  <span className="text-slate-600" aria-hidden="true">|</span>
                  <span className="whitespace-nowrap">{FOUNDER_PROFILE.country}</span>
                </p>
                <div className="pt-1 flex flex-wrap gap-2.5">
                  <a
                    href={FOUNDER_PROFILE.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs"
                  >
                    Official Portfolio <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-sm text-neutral-300 font-light leading-relaxed">
              <p>
                <strong className="text-white font-medium">{FOUNDER_PROFILE.name}</strong> is the{" "}
                <strong className="text-white font-medium">{FOUNDER_PROFILE.role}</strong> of{" "}
                <Link href="/company-profile/" className="text-[#89AACC] hover:underline font-medium">
                  {COMPANY_IDENTITY.brandName}
                </Link>
                , an India-based technology brand operating through{" "}
                <Link href="/" className="text-[#89AACC] hover:underline font-mono-tech">
                  {COMPANY_IDENTITY.officialDomain}
                </Link>{" "}
                to engineer secure, intelligent, and scalable digital systems for startups, businesses, and
                enterprises worldwide.
              </p>
              <p>{FOUNDER_PROFILE.bio}</p>
              <p>
                Rather than separating executive direction from hands-on technical delivery, Arjun directly oversees
                system architecture, security-first code standards, REST API design, AI/RAG pipelines, and Linux/Docker
                infrastructure hardening across client and internal R&amp;D builds.
              </p>
            </div>

            <blockquote className="p-4 rounded-2xl bg-black/45 border border-white/10 text-xs sm:text-sm italic text-[#a8c6e5]">
              &ldquo;{FOUNDER_PROFILE.philosophy}&rdquo;
            </blockquote>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/company-profile/"
                className="px-5 py-2.5 rounded-full bg-white text-black text-xs font-semibold inline-flex items-center gap-1.5"
              >
                Official Company Profile <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/about/"
                className="px-5 py-2.5 rounded-full liquid-glass text-xs text-white hover:text-[#89AACC]"
              >
                About KARVION TECHNOLOGIES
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
            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4">
              <h2 className="text-lg font-semibold text-white">Verified Identity &amp; Links</h2>
              <dl className="space-y-3 text-xs">
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-medium text-[11px] uppercase tracking-wider text-neutral-400">Full Name</dt>
                  <dd className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.name}</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-medium text-[11px] uppercase tracking-wider text-neutral-400">Designation</dt>
                  <dd className="text-white font-medium mt-0.5">{FOUNDER_PROFILE.role}</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-medium text-[11px] uppercase tracking-wider text-neutral-400">Company</dt>
                  <dd className="mt-0.5">
                    <Link href="/company-profile/" className="text-[#89AACC] hover:underline font-medium">
                      {COMPANY_IDENTITY.brandName}
                    </Link>
                  </dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Country</dt>
                  <dd className="text-neutral-200 mt-0.5">{FOUNDER_PROFILE.location}</dd>
                </div>
                <div className="border-b border-white/10 pb-2.5">
                  <dt className="font-mono-tech text-[10px] uppercase text-neutral-400">Official Company Website</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
                    <Link href="/" className="text-[#89AACC] hover:underline font-mono-tech">
                      https://www.karviontechnologies.in/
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

              <div className="pt-2 border-t border-white/10 space-y-2.5">
                <div className="font-mono-tech text-[10px] uppercase text-neutral-400">Confirmed External Profiles</div>
                <ul className="space-y-2 text-xs text-neutral-300">
                  {linkedInUrl ? (
                    <li>
                      <a
                        href={linkedInUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#89AACC] hover:underline inline-flex items-center gap-1.5"
                      >
                        LinkedIn Profile <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                  ) : null}
                  <li>
                    <a
                      href={FOUNDER_PROFILE.socials.portfolio}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#89AACC] underline inline-flex items-center gap-1.5"
                    >
                      Portfolio: arjunkaharofficial.in <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={FOUNDER_PROFILE.socials.x}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#89AACC] underline inline-flex items-center gap-1.5"
                    >
                      X: @ArjunKahar021 <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={FOUNDER_PROFILE.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#89AACC] underline inline-flex items-center gap-1.5"
                    >
                      Instagram: @arjunnn021 <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-3">
              <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> Company Vision
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed">{COMPANY_ABOUT.vision}</p>
              <p className="text-xs text-neutral-400 leading-relaxed">{COMPANY_ABOUT.mission}</p>
            </div>
          </aside>
        </section>

        {/* Core Technical Expertise */}
        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Core Technical Focus &amp; Engineering Leadership</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed max-w-3xl mt-1.5">
              Technical work spans full-stack web architecture, AI/LLM pipelines, API gateways, Linux cloud operations,
              and authorized defensive security reviews.
            </p>
          </div>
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">01 · Architecture &amp; Data Design</div>
              <h3 className="text-sm font-semibold text-white">Zero-Downtime Backends &amp; APIs</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Designing tenant-isolated PostgreSQL schemas, idempotent payment/webhook pipelines, and strongly typed Next.js + Node.js APIs built for predictable scale.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">02 · Defensive Security Governance</div>
              <h3 className="text-sm font-semibold text-white">Written-Authorization AppSec</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Enforcing OWASP API Top 10 protections (BOLA/IDOR checks, SSRF DNS/IP validation, constant-time HMAC signatures) and signed Rules of Engagement for every audit.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">03 · AI &amp; Hardened Cloud Ops</div>
              <h3 className="text-sm font-semibold text-white">LLM Guardrails &amp; Linux VPS</h3>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Operating multi-tenant LLM gateways with deterministic token ledgers alongside Ubuntu/Docker VPS clusters protected by UFW, Fail2ban, and encrypted Restic backups.
              </p>
            </div>
          </div>
        </section>

        {/* Engineering Briefings & Guides Overseen */}
        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Engineering Briefings &amp; Technical Standards
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Production guides and defensive checklists authored and reviewed by KARVION TECHNOLOGIES leadership.
              </p>
            </div>
            <Link href="/blog/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              All Technical Articles →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                title: "Production LLM Gateways & Prompt Injection Defense",
                tag: "AI Security",
                href: "/blog/production-llm-gateways-prompt-injection-defense-and-token-budgeting/",
              },
              {
                title: "Zero-Trust Webhooks & Idempotent Payment Pipelines",
                tag: "API Engineering",
                href: "/blog/zero-trust-webhook-verification-and-idempotent-payment-pipelines/",
              },
              {
                title: "OWASP API Top 10: Preventing BOLA & SSRF",
                tag: "Cybersecurity",
                href: "/blog/owasp-api-security-top-10-preventing-bola-ssrf-and-token-abuse/",
              },
              {
                title: "PostgreSQL Query Optimization & Zero-Downtime Migrations",
                tag: "Database",
                href: "/blog/postgresql-query-optimization-indexing-and-zero-downtime-migrations/",
              },
              {
                title: "Linux VPS Hardening: SSH, UFW, Fail2ban & Restic",
                tag: "Cloud Ops",
                href: "/blog/linux-vps-hardening-checklist-ssh-ufw-fail2ban-and-restic-backups/",
              },
              {
                title: "Authoritative Game Backends & Redis Leaderboards",
                tag: "Game Systems",
                href: "/blog/building-authoritative-game-backends-matchmaking-and-leaderboards/",
              },
            ].map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col justify-between space-y-2"
              >
                <div>
                  <span className="text-[10px] font-mono-tech uppercase text-[#89AACC]">{guide.tag}</span>
                  <h3 className="text-sm font-medium text-white mt-1 leading-snug">{guide.title}</h3>
                </div>
                <span className="text-[11px] font-mono-tech text-neutral-400 inline-flex items-center gap-1">
                  Read Guide <ArrowRight className="w-3 h-3 text-[#89AACC]" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Verified Company Projects & Engineering Builds */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Technical Projects &amp; Platforms at KARVION TECHNOLOGIES
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Documented software platforms and engineering architectures published across the Karvion catalog.
              </p>
            </div>
            <div className="flex gap-4 text-xs font-mono-tech">
              <Link href="/products/" className="text-[#89AACC] hover:underline">
                Products ({products.length}) →
              </Link>
              <Link href="/projects/" className="text-[#89AACC] hover:underline">
                All Projects ({projects.length}) →
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj) => (
              <Link
                key={proj.slug}
                href={`/projects/${proj.slug}/`}
                className="liquid-glass rounded-2xl p-5 border border-white/10 hover:border-[#89AACC]/50 transition-all flex flex-col justify-between space-y-3 group"
              >
                <div>
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] mb-1">
                    {proj.category} · {proj.status}
                  </div>
                  <h3 className="text-base font-semibold text-white group-hover:text-[#a8c6e5] transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">{proj.subtitle}</p>
                </div>
                <span className="text-xs font-medium text-[#89AACC] inline-flex items-center gap-1 pt-1">
                  Read Case Study <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Founder Verification FAQ */}
        <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Founder Verification FAQ</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {founderFaqs.map((item) => (
              <div key={item.q} className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h3 className="text-sm font-semibold text-white">{item.q}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
