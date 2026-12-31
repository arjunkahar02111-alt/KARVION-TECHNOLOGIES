import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileCheck2,
  Layers,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { CountUpMetric, MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { COMPANY_ABOUT, DELIVERY_PROCESS_STEPS } from "@/data/company";
import { SERVICE_DIVISIONS } from "@/data/services";
import {
  getAllProjects,
  getAllServices,
  getSiteConfig,
  getVerifiedTestimonials,
} from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Trust Center & Credibility | Karvion Technologies",
  description:
    "Explore Karvion Technologies' engineering capabilities, security governance, verified client testimonials, case studies, and company policies.",
  path: "/trust-center/",
});

export default async function TrustCenterPage() {
  await ensurePublicCmsHydrated();
  const config = getSiteConfig();
  const services = getAllServices();
  const projects = getAllProjects();
  const testimonials = getVerifiedTestimonials();

  const uniqueTechSet = new Set<string>();
  for (const d of SERVICE_DIVISIONS) {
    for (const t of d.technologies) uniqueTechSet.add(t);
  }
  for (const p of projects) {
    for (const t of p.technologies) uniqueTechSet.add(t);
  }
  const uniqueTechnologies = Array.from(uniqueTechSet);

  const featuredProjects = projects.filter((p) => p.isFeatured).slice(0, 6);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 6);

  const trustSchemaJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Karvion Technologies Trust Center",
    url: canonicalUrl("/trust-center/"),
    description:
      "Company trust profile, security practices, verified client feedback, and engineering case studies for Karvion Technologies.",
    publisher: {
      "@id": ORGANIZATION_ID,
    },
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(trustSchemaJsonLd) }}
      />

      <PageHeader
        eyebrow="Trust Center & Credibility"
        title="Verified engineering"
        accentTitle="trust center"
        description="Transparent governance, defensive security practices, verified client feedback, and documented technical case studies."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Trust Center", path: "/trust-center/" },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        {/* D. Verified Credibility Indicators (backed strictly by actual DB/catalog records) */}
        <section aria-label="Verified credibility indicators" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" /> Verified Platform Indicators
            </h2>
            <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider">
              Live Data · Zero Fabricated Metrics
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { value: SERVICE_DIVISIONS.length, suffix: "", label: "Core Engineering Divisions" },
              { value: services.length, suffix: "", label: "Published Service Offerings" },
              { value: projects.length, suffix: "", label: "Documented Case Studies" },
              { value: uniqueTechnologies.length, suffix: "+", label: "Production Technologies" },
              { value: testimonials.length, suffix: "", label: "Verified Client Reviews" },
            ].map((stat) => (
              <div key={stat.label} className="liquid-glass card-elevate rounded-2xl p-5 border border-white/10">
                <div className="text-3xl font-semibold tracking-tight accent-text-gradient tabular-nums">
                  <CountUpMetric value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-[11px] font-medium text-neutral-400 uppercase tracking-wider mt-1.5 leading-snug">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* A. Company Trust Profile */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
            <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC]">
              Company Trust Profile
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              {config.companyName} · Legal &amp; Operational Standards
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
              {COMPANY_ABOUT.intro}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">Mission</div>
                <p className="text-xs text-neutral-300 leading-relaxed">{COMPANY_ABOUT.mission}</p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">Vision</div>
                <p className="text-xs text-neutral-300 leading-relaxed">{COMPANY_ABOUT.vision}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-2 text-slate-300 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-slate-400">Brand Identity:</span>
                  <strong className="text-white font-semibold">KARVION TECHNOLOGIES</strong>
                  <span className="text-slate-400">(India)</span>
                  <Link href="/company-profile/" className="text-sky-300 hover:underline font-mono-tech">
                    karviontechnologies.in
                  </Link>
                  <Link href="/about/arjun-kahar/" className="text-sky-300 hover:underline">
                    Founder &amp; CEO: Arjun Kahar
                  </Link>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-[#89AACC] shrink-0" aria-hidden="true" />
                    <a
                      href={`mailto:${config.officialEmail}`}
                      className="text-sky-300 hover:underline font-mono-tech break-all sm:break-normal"
                    >
                      {config.officialEmail}
                    </a>
                  </span>
                  <span className="text-slate-400">{config.businessHours}</span>
                </div>
              </div>
              <Link
                href="/track-enquiry/"
                className="interactive-press inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-white hover:border-[#89AACC]/60 shrink-0 whitespace-nowrap"
              >
                Track Enquiry Status →
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" /> Security &amp; Governance Commitments
              </h3>
              <ul className="space-y-2.5 text-xs text-neutral-300">
                {[
                  "Written Rules of Engagement (RoE) required before all security testing",
                  "Full IP & clean source-code handover upon milestone completion",
                  "End-to-end server-side Zod schema validation & RBAC authorization",
                  "Private encrypted client documents & isolated session cookies",
                  "Responsible vulnerability disclosure via admin@karviontechnologies.in",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-3">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#89AACC]" /> Corporate Policies &amp; Legal
              </h3>
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  { label: "Privacy Policy", href: "/privacy-policy/" },
                  { label: "Terms & Conditions", href: "/terms/" },
                  { label: "Service Agreement", href: "/service-agreement/" },
                  { label: "Refund Policy", href: "/refund-policy/" },
                  { label: "Cookie Policy", href: "/cookie-policy/" },
                  { label: "Security Center", href: "/security-center/" },
                ].map((p) => (
                  <Link
                    key={p.href}
                    href={p.href}
                    className="px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-neutral-300 hover:text-white hover:border-[#89AACC]/50 transition-colors"
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Development Methodology & Technology Expertise */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
            <h2 className="text-2xl font-semibold tracking-tight text-white">Development Methodology</h2>
            <div className="space-y-3">
              {DELIVERY_PROCESS_STEPS.map((st, idx) => (
                <div
                  key={st.title}
                  className="p-4 rounded-xl bg-white/[0.025] border border-white/10 flex items-start gap-3"
                >
                  <span className="text-xs font-mono-tech text-[#89AACC] pt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <div>
                    <div className="text-sm font-semibold text-white">{st.title}</div>
                    <p className="text-xs text-neutral-400 mt-0.5 leading-relaxed">{st.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#89AACC]" /> Technology &amp; Platform Expertise
            </h2>
            <p className="text-xs text-neutral-400">
              Supported platforms: Web Apps, iOS &amp; Android Mobile, Linux VPS &amp; Cloud, REST/GraphQL APIs, AI/RAG Systems, and Telegram/Discord Bots.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {uniqueTechnologies.slice(0, 32).map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono-tech text-neutral-200"
                >
                  {tech}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link href="/technologies/" className="text-xs text-[#89AACC] hover:underline inline-flex items-center gap-1">
                Inspect Complete Technology Matrix <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* B. Verified Client Testimonials */}
        <section id="testimonials" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#89AACC]" /> Verified Client Testimonials
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Published strictly with client permission and verified project delivery records.
              </p>
            </div>
          </div>

          {testimonials.length === 0 ? (
            <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Zero Fabricated Reviews Policy
                </div>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  Karvion Technologies publishes client testimonials only when explicitly authorized in writing by verified clients and approved by leadership. Inspect our documented technical case studies below in the meantime.
                </p>
              </div>
              <Link
                href="/contact/"
                className="px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs shrink-0"
              >
                Start an Engagement →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className={`liquid-glass rounded-2xl p-6 border flex flex-col justify-between space-y-4 ${
                    t.isFeatured ? "border-[#89AACC]/45" : "border-white/10"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[11px] font-medium text-[#89AACC]">
                        {t.projectCategory}
                      </span>
                      {t.isFeatured ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech text-emerald-300">
                          <Award className="w-3 h-3" /> Featured
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs sm:text-sm text-neutral-200 font-light leading-relaxed">
                      &ldquo;{t.feedback}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {t.avatarUrl ? (
                        <img
                          src={t.avatarUrl}
                          alt={t.clientName}
                          width={34}
                          height={34}
                          loading="lazy"
                          className="w-8 h-8 rounded-full object-cover border border-white/15 shrink-0"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{t.clientName}</div>
                        <div className="text-[11px] font-mono-tech text-[#89AACC] truncate">
                          {t.role}
                          {t.organization ? ` · ${t.organization}` : ""}
                        </div>
                      </div>
                    </div>

                    {t.externalReviewUrl ? (
                      <a
                        href={t.externalReviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`External review by ${t.clientName}`}
                        className="text-[#89AACC] hover:text-white shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* C. Project Case Studies Showcase */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#89AACC]" /> Architecture &amp; Project Case Studies
              </h2>
              <p className="text-xs text-neutral-400 mt-1">
                Verified engineering builds, problem statements, implemented architectures, and technology stacks.
              </p>
            </div>
            <Link href="/case-studies/" className="text-xs font-mono-tech text-[#89AACC] hover:underline">
              View All Case Studies →
            </Link>
          </div>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProjects.map((proj) => (
              <StaggerItem key={proj.slug}>
                <Link
                  href={`/projects/${proj.slug}/`}
                  className="liquid-glass card-elevate rounded-2xl overflow-hidden border border-white/10 flex flex-col justify-between group h-full"
                >
                <div>
                  <div className="h-40 bg-[#0c0e12] overflow-hidden">
                    <img
                      src={proj.imageUrl.startsWith("/images/projects/") ? `${proj.imageUrl}?v=2` : proj.imageUrl}
                      alt={`${proj.title} showcase`}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">
                      <span>{proj.category}</span>
                      <span>{proj.status}</span>
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight text-white group-hover:text-[#a8c6e5] transition-colors">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                      {proj.resultsSummary || proj.subtitle}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5 pt-2 flex flex-wrap gap-1.5">
                  {proj.technologies.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-neutral-300"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>

        {/* Bottom CTA */}
        <MotionReveal>
        <section className="liquid-glass-strong rounded-2xl p-8 border border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              Ready to Start a Verified Engineering Engagement?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-xl">
              Submit your project scope to receive an architectural review, transparent milestone plan, and dedicated enquiry &amp; support ticket tracking.
            </p>
          </div>
          <Link
            href="/contact/"
            className="interactive-press inline-flex items-center gap-2 px-6 py-3 rounded-full accent-gradient text-black font-semibold text-xs sm:text-sm shrink-0"
          >
            Start a Project <ArrowUpRight className="w-4 h-4" />
          </Link>
        </section>
        </MotionReveal>
      </div>
    </div>
  );
}
