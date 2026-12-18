import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Globe, Mail, Shield } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PrintProfileButton } from "@/components/PrintProfileButton";
import { COMPANY_ABOUT, DELIVERY_PROCESS_STEPS, ENGAGEMENT_MODELS, FOUNDER_PROFILE } from "@/data/company";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getSiteConfig } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Company Profile & Brief | Karvion Technologies",
  description:
    "Printable corporate overview, 14 engineering & cybersecurity service divisions, delivery methodology, and engagement models for Karvion Technologies.",
  path: "/company-profile/",
});

export default function CompanyProfilePage() {
  const cfg = getSiteConfig();

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <div className="print:hidden">
        <PageHeader
          eyebrow="// COMPANY PROFILE BRIEF"
          title="Karvion"
          accentTitle="capability profile"
          description="Executive engineering summary, 14 technology divisions, security governance, and delivery methodology. Print or save directly as PDF."
          breadcrumbs={[
            { name: "Home", path: "/" },
            { name: "About", path: "/about/" },
            { name: "Company Profile", path: "/company-profile/" },
          ]}
        />
      </div>

      <div className="max-w-[1000px] mx-auto px-6 md:px-12 pt-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href="/services/" className="text-xs text-[#89AACC] hover:underline">
            ← Back to Services Directory
          </Link>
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

        <article className="liquid-glass rounded-3xl p-8 sm:p-10 border border-white/15 space-y-8 print:border-neutral-300 print:bg-white print:text-black">
          <header className="border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src="/images/karvion-logo.png"
                alt="KARVION TECHNOLOGIES official company logo"
                width={56}
                height={56}
                className="w-14 h-14 rounded-full object-cover border border-[#89AACC]/40 shrink-0"
              />
              <div>
                <div className="text-xs font-mono-tech uppercase tracking-widest text-[#89AACC]">
                  CORPORATE CAPABILITY BRIEF
                </div>
                <h2 className="text-3xl sm:text-4xl font-display italic text-white mt-1 print:text-black">
                  {cfg.companyName}
                </h2>
                <p className="text-sm text-neutral-300 mt-1 print:text-neutral-700">{cfg.tagline}</p>
              </div>
            </div>
            <div className="text-xs font-mono-tech text-neutral-300 space-y-1 print:text-neutral-700">
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#89AACC]" /> {cfg.domain}
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#89AACC]" /> {cfg.officialEmail}
              </div>
            </div>
          </header>

          <section className="space-y-3">
            <h3 className="text-lg font-semibold text-white print:text-black">Executive Overview</h3>
            <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed print:text-neutral-800">
              {COMPANY_ABOUT.intro}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 print:border-neutral-300">
                <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] mb-1">Mission</div>
                <p className="text-xs text-neutral-200 leading-relaxed print:text-neutral-800">
                  {COMPANY_ABOUT.mission}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 print:border-neutral-300">
                <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] mb-1">Vision</div>
                <p className="text-xs text-neutral-200 leading-relaxed print:text-neutral-800">
                  {COMPANY_ABOUT.vision}
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-white print:text-black">
              14 Specialized Engineering &amp; Security Divisions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SERVICE_DIVISIONS.map((div, idx) => (
                <div
                  key={div.slug}
                  className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 space-y-1.5 print:border-neutral-300"
                >
                  <div className="text-[10px] font-mono-tech text-[#89AACC]">
                    {String(idx + 1).padStart(2, "0")} · {div.subServices.length} Capabilities
                  </div>
                  <div className="text-sm font-semibold text-white print:text-black">{div.title}</div>
                  <p className="text-xs text-neutral-400 leading-relaxed print:text-neutral-700">
                    {div.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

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

          <footer className="space-y-3">
            <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/10 text-xs text-neutral-300 flex flex-wrap items-center justify-between gap-2 print:text-black print:border-neutral-300">
              <span>
                <Link href="/about/arjun-kahar/" className="text-white hover:text-[#89AACC] print:text-black">
                  <strong>{FOUNDER_PROFILE.role}:</strong> {FOUNDER_PROFILE.name}
                </Link>
              </span>
              <a
                href={FOUNDER_PROFILE.website}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-tech text-[#89AACC] hover:underline print:text-black"
              >
                arjunkaharofficial.in
              </a>
            </div>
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
