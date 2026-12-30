import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ExternalLink, Globe, Mail, Shield, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PrintProfileButton } from "@/components/PrintProfileButton";
import {
  COMPANY_ABOUT,
  COMPANY_IDENTITY,
  DELIVERY_PROCESS_STEPS,
  ENGAGEMENT_MODELS,
  FOUNDER_PROFILE,
} from "@/data/company";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllProducts, getAllProjects, getSiteConfig } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "KARVION TECHNOLOGIES — Official Company Profile, India",
  description:
    "Official Company Profile for KARVION TECHNOLOGIES (karviontechnologies.in) in India, founded by Arjun Kahar (Founder & CEO): services, products, and contact.",
  path: "/company-profile/",
});

export default async function CompanyProfilePage() {
  await ensurePublicCmsHydrated();
  const cfg = getSiteConfig();
  const products = getAllProducts();
  const projects = getAllProjects();

  const officialProfiles = [
    { label: "Official Website (India)", href: COMPANY_IDENTITY.officialDomain, display: "www.karviontechnologies.in" },
    { label: "Founder Profile", href: "/about/arjun-kahar/", display: "Arjun Kahar — Founder & CEO", internal: true },
    { label: "Founder Portfolio", href: FOUNDER_PROFILE.socials.portfolio, display: "www.arjunkaharofficial.in" },
    ...(cfg.socialLinks.linkedin
      ? [{ label: "LinkedIn", href: cfg.socialLinks.linkedin, display: cfg.socialLinks.linkedin.replace(/^https?:\/\//, "") }]
      : []),
    ...(cfg.socialLinks.x
      ? [{ label: "X (Twitter)", href: cfg.socialLinks.x, display: "@ArjunKahar021" }]
      : []),
    ...(cfg.socialLinks.instagram
      ? [{ label: "Instagram", href: cfg.socialLinks.instagram, display: "@arjunnn021" }]
      : []),
  ];

  const companyFaqs = [
    {
      q: "What is KARVION TECHNOLOGIES in India?",
      a: "KARVION TECHNOLOGIES is an India-based information technology and digital engineering brand operating via https://www.karviontechnologies.in/, delivering AI development, custom software, web & mobile applications, REST APIs, cybersecurity, game development, authorized reverse engineering, and managed cloud infrastructure.",
    },
    {
      q: "Who founded KARVION TECHNOLOGIES and who serves as CEO?",
      a: "KARVION TECHNOLOGIES was founded by Arjun Kahar, who serves as Founder & CEO in India, overseeing software architecture, AI systems, API design, and authorized security practices.",
    },
    {
      q: "What is the official website of KARVION TECHNOLOGIES India?",
      a: "The official Indian website of KARVION TECHNOLOGIES is https://www.karviontechnologies.in/, and the official contact email is admin@karviontechnologies.in.",
    },
    {
      q: "How can I verify KARVION TECHNOLOGIES (karviontechnologies.in) vs. similarly named companies?",
      a: COMPANY_IDENTITY.disambiguationNotice,
    },
  ];

  const companyFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: companyFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(companyFaqSchema) }}
      />
      <div className="print:hidden">
        <PageHeader
          eyebrow="Official Company Profile · India"
          title="KARVION TECHNOLOGIES —"
          accentTitle="Official Company Profile"
          description="Official brand identity, website verification, Founder & CEO leadership, actual technology services, genuine products and engineering projects, and verified contact channels for KARVION TECHNOLOGIES in India."
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "About", path: "/about/" },
            { name: "Company Profile", path: "/company-profile/" },
          ]}
        />
      </div>

      <div className="max-w-[1050px] mx-auto px-6 md:px-12 pt-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link href="/about/arjun-kahar/" className="text-[#89AACC] hover:underline">
              Founder &amp; CEO Profile →
            </Link>
            <Link href="/services/" className="text-neutral-300 hover:text-white">
              Services Directory →
            </Link>
          </div>
          <div className="flex flex-wrap gap-3">
            <PrintProfileButton />
            <Link
              href="/contact/"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full liquid-glass text-xs text-white"
            >
              Request Proposal <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <article className="liquid-glass rounded-2xl p-5 sm:p-10 border border-white/15 space-y-8 print:border-neutral-300 print:bg-white print:text-black">
          <header className="border-b border-white/10 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
              <img
                src="/images/karvion-logo.png"
                alt="KARVION TECHNOLOGIES official company logo"
                width={56}
                height={56}
                className="w-14 h-14 rounded-full object-cover border border-[#89AACC]/40 shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] sm:tracking-widest text-[#89AACC] leading-snug">
                  Official Brand &amp; Capability Profile · {COMPANY_IDENTITY.country}
                </div>
                <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight text-white mt-1 break-words print:text-black">
                  {COMPANY_IDENTITY.brandName}
                </h2>
                <p className="text-xs sm:text-sm text-neutral-300 mt-1 leading-relaxed print:text-neutral-700">{cfg.tagline}</p>
              </div>
            </div>
            <div className="text-xs font-mono-tech text-neutral-300 space-y-1.5 print:text-neutral-700 min-w-0 sm:shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Globe className="w-3.5 h-3.5 text-[#89AACC] shrink-0" aria-hidden="true" />
                <span className="break-all sm:break-normal">{COMPANY_IDENTITY.officialDomain}</span>
              </div>
              <div className="flex items-center gap-2 min-w-0">
                <Mail className="w-3.5 h-3.5 text-[#89AACC] shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${COMPANY_IDENTITY.officialEmail}`}
                  className="hover:text-sky-300 transition-colors break-all sm:break-normal"
                >
                  {COMPANY_IDENTITY.officialEmail}
                </a>
              </div>
            </div>
          </header>

          {/* Visible Official Website Identification & Brand Verification Section */}
          <section
            aria-labelledby="official-website-id"
            className="rounded-2xl p-6 bg-white/[0.035] border border-[#89AACC]/35 space-y-5 print:border-neutral-400"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="official-website-id" className="text-lg sm:text-xl font-semibold text-white flex items-center gap-2 print:text-black">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" /> Official Website Identification
              </h2>
              <span className="text-[10px] font-mono-tech uppercase px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 print:text-black">
                Verified Indian Brand Identity
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 print:border-neutral-300">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Official Brand Name</dt>
                <dd className="text-white font-semibold mt-1 print:text-black">{COMPANY_IDENTITY.brandName}</dd>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 print:border-neutral-300 min-w-0">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Official Indian Website</dt>
                <dd className="mt-1 font-mono-tech text-[11px] break-all">
                  <Link href="/" className="text-sky-300 hover:underline print:text-black">
                    {COMPANY_IDENTITY.officialDomain}
                  </Link>
                </dd>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 print:border-neutral-300">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Country of Operation</dt>
                <dd className="text-white font-medium mt-1 print:text-black">{COMPANY_IDENTITY.country} (IST · UTC +5:30)</dd>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 print:border-neutral-300">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Founder</dt>
                <dd className="mt-1">
                  <Link href="/about/arjun-kahar/" className="text-sky-300 hover:underline font-semibold print:text-black">
                    {COMPANY_IDENTITY.founderName}
                  </Link>
                </dd>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 print:border-neutral-300">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Founder Designation</dt>
                <dd className="text-white font-medium mt-1 print:text-black">{COMPANY_IDENTITY.founderDesignation}</dd>
              </div>
              <div className="p-3.5 rounded-xl bg-black/35 border border-white/10 print:border-neutral-300 min-w-0">
                <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Official Contact Email</dt>
                <dd className="mt-1 font-mono-tech text-[11px] break-all">
                  <a href={`mailto:${COMPANY_IDENTITY.officialEmail}`} className="text-sky-300 hover:underline print:text-black">
                    {COMPANY_IDENTITY.officialEmail}
                  </a>
                </dd>
              </div>
            </dl>

            <div className="p-4 rounded-xl bg-black/45 border border-white/15 text-xs sm:text-sm text-neutral-200 leading-relaxed print:border-neutral-400 print:text-black">
              <strong className="block text-[11px] font-semibold uppercase tracking-wider text-sky-300 mb-1 print:text-black">
                Domain &amp; Brand Verification Notice
              </strong>
              {COMPANY_IDENTITY.disambiguationNotice}
            </div>
          </section>

          {/* Overview, Mission, Vision */}
          <section className="space-y-3">
            <h3 className="text-lg font-semibold text-white print:text-black">Executive Overview</h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed print:text-neutral-800">
              <strong className="text-white print:text-black">{COMPANY_IDENTITY.brandName}</strong> is an India-based
              technology brand founded by{" "}
              <Link href="/about/arjun-kahar/" className="text-[#89AACC] hover:underline font-medium print:text-black">
                {FOUNDER_PROFILE.name} ({FOUNDER_PROFILE.role})
              </Link>
              , operating through{" "}
              <span className="font-mono-tech text-neutral-200 print:text-black">{COMPANY_IDENTITY.officialDomain}</span>.{" "}
              {COMPANY_ABOUT.intro}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 print:border-neutral-300">
                <div className="text-[11px] font-medium uppercase tracking-wider text-sky-300 mb-1">Mission</div>
                <p className="text-xs text-neutral-200 leading-relaxed print:text-neutral-800">
                  {COMPANY_ABOUT.mission}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 print:border-neutral-300">
                <div className="text-[11px] font-medium uppercase tracking-wider text-sky-300 mb-1">Vision</div>
                <p className="text-xs text-neutral-200 leading-relaxed print:text-neutral-800">
                  {COMPANY_ABOUT.vision}
                </p>
              </div>
            </div>
          </section>

          {/* Actual Technology Services */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-white print:text-black">
                14 Specialized Technology &amp; Security Service Divisions
              </h3>
              <Link href="/services/" className="text-xs font-medium text-sky-300 hover:underline print:hidden">
                Browse Full Directory →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_DIVISIONS.map((div, idx) => (
                <Link
                  key={div.slug}
                  href={`/services/${div.slug}/`}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 hover:border-[#89AACC]/50 transition-colors space-y-1.5 print:border-neutral-300"
                >
                  <div className="text-[10px] font-mono-tech text-[#89AACC]">
                    {String(idx + 1).padStart(2, "0")} · {div.subServices.length} Capabilities
                  </div>
                  <div className="text-sm font-semibold text-white print:text-black">{div.title}</div>
                  <p className="text-xs text-neutral-400 leading-relaxed print:text-neutral-700">
                    {div.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>

          {/* Genuine Products & Projects */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold text-white print:text-black">
                Genuine Software Products &amp; Engineering Projects
              </h3>
              <div className="flex gap-4 text-xs font-mono-tech print:hidden">
                <Link href="/products/" className="text-[#89AACC] hover:underline">
                  Products ({products.length}) →
                </Link>
                <Link href="/projects/" className="text-[#89AACC] hover:underline">
                  Projects ({projects.length}) →
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map((prod) => (
                <Link
                  key={prod.slug}
                  href={`/products/${prod.slug}/`}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 hover:border-[#89AACC]/50 transition-colors space-y-1.5 print:border-neutral-300"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-[#89AACC]">
                    <span>PRODUCT</span>
                    <span>{prod.status}</span>
                  </div>
                  <div className="text-sm font-semibold text-white print:text-black">{prod.name}</div>
                  <p className="text-xs text-neutral-400 leading-relaxed print:text-neutral-700">{prod.tagline}</p>
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {projects.map((proj) => (
                <Link
                  key={proj.slug}
                  href={`/projects/${proj.slug}/`}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 hover:border-[#89AACC]/50 transition-colors space-y-1.5 print:border-neutral-300"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech text-[#89AACC]">
                    <span>{proj.category}</span>
                    <span>{proj.status}</span>
                  </div>
                  <div className="text-sm font-semibold text-white print:text-black">{proj.title}</div>
                  <p className="text-xs text-neutral-400 leading-relaxed print:text-neutral-700">{proj.subtitle}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Delivery Lifecycle & Engagement Models */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-white print:text-black">7-Step Delivery Lifecycle</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {DELIVERY_PROCESS_STEPS.map((st, idx) => (
                <div
                  key={st.title}
                  className="p-3.5 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1 print:border-neutral-300"
                >
                  <div className="text-[10px] font-mono-tech text-[#89AACC]">STEP {st.step || idx + 1}</div>
                  <div className="text-xs font-semibold text-white print:text-black">{st.title}</div>
                  <p className="text-[11px] text-neutral-400 print:text-neutral-700">{st.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-white print:text-black">Engagement Models</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ENGAGEMENT_MODELS.map((m) => (
                <div
                  key={m.name}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1 print:border-neutral-300"
                >
                  <div className="text-xs font-semibold text-white flex items-center gap-1.5 print:text-black">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#89AACC]" /> {m.name}
                  </div>
                  <div className="text-[10px] font-mono-tech text-[#89AACC]">Best for: {m.bestFor}</div>
                  <p className="text-[11px] text-neutral-400 print:text-neutral-700">{m.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Official Contact Channels & Social Media Accounts */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-white print:text-black">
              Official Contact Channels &amp; Verified Accounts
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.025] border border-white/10 space-y-2.5 text-xs print:border-neutral-300">
                <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">Direct Business Channels</div>
                <div>
                  <span className="text-neutral-400 print:text-neutral-700">Official Email: </span>
                  <a href={`mailto:${COMPANY_IDENTITY.officialEmail}`} className="text-[#89AACC] hover:underline font-mono-tech print:text-black">
                    {COMPANY_IDENTITY.officialEmail}
                  </a>
                </div>
                <div>
                  <span className="text-neutral-400 print:text-neutral-700">Project Scoping &amp; Quotes: </span>
                  <Link href="/contact/" className="text-[#89AACC] hover:underline print:text-black">
                    https://www.karviontechnologies.in/contact/
                  </Link>
                </div>
                <div>
                  <span className="text-neutral-400 print:text-neutral-700">Support Desk: </span>
                  <Link href="/support/" className="text-[#89AACC] hover:underline print:text-black">
                    https://www.karviontechnologies.in/support/
                  </Link>
                </div>
                <div className="text-neutral-300 print:text-neutral-700">{COMPANY_IDENTITY.businessHours}</div>
              </div>

              <div className="p-5 rounded-2xl bg-white/[0.025] border border-white/10 space-y-2.5 text-xs print:border-neutral-300">
                <div className="text-[10px] font-mono-tech uppercase text-[#89AACC]">Official Online Profiles</div>
                <ul className="space-y-2">
                  {officialProfiles.map((prof) => (
                    <li key={prof.label} className="flex items-center justify-between gap-2">
                      <span className="text-neutral-400 print:text-neutral-700">{prof.label}:</span>
                      {prof.internal ? (
                        <Link href={prof.href} className="text-[#89AACC] hover:underline inline-flex items-center gap-1 print:text-black">
                          {prof.display} <ArrowRight className="w-3 h-3" />
                        </Link>
                      ) : (
                        <a
                          href={prof.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#89AACC] hover:underline inline-flex items-center gap-1 print:text-black"
                        >
                          {prof.display} <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Official Identity & Brand Verification FAQ */}
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-white print:text-black">
              Official Identity &amp; Verification FAQ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {companyFaqs.map((item) => (
                <div
                  key={item.q}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1.5 print:border-neutral-300"
                >
                  <h4 className="text-xs sm:text-sm font-semibold text-white print:text-black">{item.q}</h4>
                  <p className="text-xs text-neutral-300 leading-relaxed print:text-neutral-700">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

          <footer className="space-y-3">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2.5 print:text-black print:border-neutral-400">
              <Shield className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Governance &amp; Authorization Policy: All penetration testing, security auditing, and reverse
                engineering engagements are performed strictly under signed written authorization, agreed scope, and
                lawful research guidelines.
              </span>
            </div>
          </footer>
        </article>
      </div>
    </div>
  );
}
