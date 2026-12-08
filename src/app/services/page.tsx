import Link from "next/link";
import { AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllServices } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Services Directory | 14 Technology & Security Divisions | Karvion Technologies",
  description:
    "Explore Karvion Technologies' 14 engineering & cybersecurity divisions: authorized penetration testing, custom software, SaaS, AI/LLM, APIs, cloud/DevOps, mobile apps, and reverse engineering.",
  path: "/services/",
});

export default function ServicesDirectoryPage() {
  const allServices = getAllServices();

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// COMPLETE SERVICES DIRECTORY"
        title="Technology"
        accentTitle="services"
        description="Fourteen specialized engineering and cybersecurity divisions built to take projects from scoping and architecture through hardened deployment."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-14 space-y-12">
        {SERVICE_DIVISIONS.map((div, index) => {
          const matchingPages = allServices.filter((s) => s.divisionSlug === div.slug);
          return (
            <section
              key={div.slug}
              id={div.slug}
              className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <span className="text-[11px] font-mono-tech text-[#89AACC] uppercase tracking-wider">
                    Division {String(index + 1).padStart(2, "0")} · {div.subServices.length} Capabilities
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display italic text-white mt-1">{div.title}</h2>
                  <p className="text-xs sm:text-sm text-neutral-300 font-light mt-2 max-w-3xl leading-relaxed">
                    {div.summary}
                  </p>
                </div>
                <Link
                  href={`/contact/?service=${encodeURIComponent(div.title)}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs shrink-0 self-start"
                >
                  Enquire About {div.shortTitle} <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {div.requiresAuthorizationNotice && div.authorizationSummary ? (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>{div.authorizationSummary}</span>
                </div>
              ) : null}

              <div>
                <h3 className="text-xs font-mono-tech uppercase tracking-wider text-neutral-400 mb-3">
                  Included Service Capabilities
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {div.subServices.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.025] border border-white/10 text-xs text-neutral-200"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {matchingPages.length > 0 ? (
                <div className="pt-2">
                  <h3 className="text-xs font-mono-tech uppercase tracking-wider text-neutral-400 mb-3">
                    Dedicated Service Pages
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    {matchingPages.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/services/${p.slug}/`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#141414] border border-white/15 hover:border-[#89AACC] text-xs text-white transition-colors"
                      >
                        <span>{p.title}</span>
                        <ArrowRight className="w-3 h-3 text-[#89AACC]" />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
