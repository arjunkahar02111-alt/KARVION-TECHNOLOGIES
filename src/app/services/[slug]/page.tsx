import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, ArrowUpRight, CheckCircle2, Info } from "lucide-react";
import { BlogReadingProgress } from "@/components/BlogArticleEnhancements";
import { PageHeader } from "@/components/PageHeader";
import { SectionJumpBar } from "@/components/SectionJumpBar";
import { DELIVERY_PROCESS_STEPS } from "@/data/company";
import { getAllBlogPosts, getAllServices, getServiceBySlug } from "@/lib/db";
import { contactHref } from "@/lib/links";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, serviceJsonLd } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const svc = getServiceBySlug(slug);
  if (!svc || svc.isPublished === false) {
    return buildMetadata({ title: "Service Not Found", description: "", path: `/services/${slug}/`, noindex: true });
  }
  return buildMetadata({
    title: svc.seoTitle,
    description: svc.seoDescription,
    path: `/services/${svc.slug}/`,
    imageAlt:
      svc.divisionTitle && svc.divisionTitle.toLowerCase() !== svc.title.toLowerCase()
        ? `${svc.title} — ${svc.divisionTitle} | KARVION TECHNOLOGIES`
        : `${svc.title} | KARVION TECHNOLOGIES`,
  });
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const svc = getServiceBySlug(slug);
  if (!svc || svc.isPublished === false) notFound();

  const allServices = getAllServices();
  const relatedServices = allServices.filter((s) => svc.relatedSlugs.includes(s.slug));
  const relatedPosts = getAllBlogPosts().filter((p) => p.relatedServiceSlugs.includes(svc.slug));
  const faqSchema =
    svc.commonQuestions && svc.commonQuestions.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: svc.commonQuestions.map((qa) => ({
            "@type": "Question",
            name: qa.q,
            acceptedAnswer: { "@type": "Answer", text: qa.a },
          })),
        }
      : null;

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <BlogReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            serviceJsonLd({
              name: svc.title,
              description: svc.seoDescription,
              path: `/services/${svc.slug}/`,
              category: svc.divisionTitle,
            })
          ),
        }}
      />
      {faqSchema ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      ) : null}

      <PageHeader
        eyebrow={svc.divisionTitle}
        title={svc.title}
        description={svc.tagline}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
          { name: svc.title, path: `/services/${svc.slug}/` },
        ]}
      />

      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        <SectionJumpBar
          sections={[
            { id: "service-overview", label: "Overview" },
            { id: "service-capabilities", label: "Capabilities & Deliverables" },
            { id: "service-delivery", label: "How We Deliver" },
            { id: "service-faq", label: "FAQ" },
          ]}
        />

        {/* Quick Overview Strip */}
        <div className="liquid-glass rounded-2xl p-5 sm:p-6 border border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">Division</div>
              <div className="text-xs sm:text-sm font-medium text-white mt-0.5">{svc.divisionTitle}</div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">Core Stack</div>
              <div className="text-xs sm:text-sm text-neutral-200 mt-0.5 leading-snug">
                {svc.technologies.slice(0, 3).join(" · ")}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC]">Governance</div>
              <div className="text-xs sm:text-sm text-neutral-200 mt-0.5">
                {svc.requiresAuthorizationNotice ? "Written RoE Required" : "Milestone SOW & Full IP"}
              </div>
            </div>
          </div>
          <div className="md:col-span-4 flex flex-wrap md:justify-end gap-2">
            <Link
              href="/project-estimator/"
              className="px-4 py-2 rounded-full bg-white/5 border border-white/15 hover:border-[#89AACC]/60 text-xs text-neutral-200 hover:text-white transition-colors"
            >
              Cost Estimator
            </Link>
            <Link
              href={contactHref({ service: svc.title })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs"
            >
              Request Quote <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {svc.requiresAuthorizationNotice && svc.authorizationNotice ? (
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs sm:text-sm text-amber-100 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block text-amber-300 mb-1">Mandatory Authorization &amp; Legal Scope</strong>
              {svc.authorizationNotice}
            </div>
          </div>
        ) : null}

        {svc.scopeClarityNotice ? (
          <div className="p-5 rounded-2xl bg-[#89AACC]/10 border border-[#89AACC]/30 text-xs sm:text-sm text-neutral-200 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#89AACC] shrink-0 mt-0.5" />
            <div>
              <strong className="block text-[#89AACC] mb-1">AI Engineering Scope Clarity</strong>
              {svc.scopeClarityNotice}
            </div>
          </div>
        ) : null}

        {/* Overview, Deliverables, Problems Solved, Audience */}
        <div id="service-overview" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white mb-2">Overview</h2>
              <p className="text-sm text-neutral-200 font-normal leading-relaxed">{svc.whatItIs}</p>
            </div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white mb-2">What We Build &amp; Deliver</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{svc.whatWeProvide}</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">Problems This Solves</h2>
              <ul className="space-y-2">
                {svc.problemsSolved.map((p) => (
                  <li key={p} className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="liquid-glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-semibold text-white mb-3">Who It&apos;s Built For</h2>
              <div className="flex flex-wrap gap-2">
                {svc.whoNeedsIt.map((w) => (
                  <span key={w} className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-200">
                    {w}
                  </span>
                ))}
              </div>
            </div>

            <div className="liquid-glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-semibold text-white mb-3">Technology Stack</h2>
              <div className="flex flex-wrap gap-2">
                {svc.technologies.map((t) => (
                  <span key={t} className="px-3 py-1.5 rounded-full bg-[#89AACC]/10 border border-[#89AACC]/30 text-xs font-mono-tech text-[#a8c6e5]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="liquid-glass-strong rounded-2xl p-6 border border-white/20 space-y-4">
              <h2 className="text-xl font-semibold tracking-tight text-white">Ready to scope this engagement?</h2>
              <p className="text-xs text-neutral-300 leading-relaxed">
                Receive a scoped proposal, milestones, and quotation tailored to your technical goals.
              </p>
              <Link
                href={contactHref({ service: svc.title })}
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full accent-gradient text-black font-semibold text-xs sm:text-sm"
              >
                {svc.ctaLabel} <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Capabilities & Deliverables */}
        <div id="service-capabilities" className="scroll-mt-32 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10">
            <h2 className="text-2xl font-semibold tracking-tight text-white mb-4">Core Capabilities</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {svc.capabilities.map((c) => (
                <li key={c} className="flex items-start gap-2 text-xs sm:text-sm text-neutral-300">
                  <CheckCircle2 className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10">
            <h2 className="text-2xl font-semibold tracking-tight text-white mb-4">What You Receive</h2>
            <ul className="space-y-2.5">
              {svc.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-2.5 text-xs sm:text-sm text-neutral-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Engagement Process */}
        <div id="service-delivery" className="scroll-mt-32 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10">
          <h2 className="text-2xl font-semibold tracking-tight text-white mb-6">How We Deliver</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DELIVERY_PROCESS_STEPS.slice(0, 4).map((st) => (
              <div key={st.step} className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="text-[11px] font-mono-tech text-[#89AACC] mb-1">STEP {st.step}</div>
                <div className="text-sm font-semibold text-white mb-1">{st.title}</div>
                <p className="text-xs text-neutral-400">{st.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Common Questions */}
        <div id="service-faq" className="scroll-mt-32 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {svc.commonQuestions.map((qa) => (
              <div key={qa.q} className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
                <h3 className="text-sm font-medium text-white mb-1.5">{qa.q}</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">{qa.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 10. Internal Linking Engine: Related Services & Articles */}
        {(relatedServices.length > 0 || relatedPosts.length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedServices.length > 0 && (
              <div className="liquid-glass rounded-2xl p-6 border border-white/10">
                <h2 className="text-lg font-semibold text-white mb-4">Related Services</h2>
                <div className="space-y-2.5">
                  {relatedServices.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/services/${rel.slug}/`}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/10 text-xs text-neutral-200"
                    >
                      <span>{rel.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedPosts.length > 0 && (
              <div className="liquid-glass rounded-2xl p-6 border border-white/10">
                <h2 className="text-lg font-semibold text-white mb-4">Related Technical Guides</h2>
                <div className="space-y-2.5">
                  {relatedPosts.map((post) => (
                    <Link
                      key={post.slug}
                      href={`/blog/${post.slug}/`}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/10 text-xs text-neutral-200"
                    >
                      <span>{post.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#89AACC]" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="liquid-glass rounded-2xl p-5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
          <Link href="/services/" className="text-[#89AACC] hover:underline whitespace-nowrap shrink-0">
            ← Explore All 14 Service Divisions
          </Link>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/guides/" className="text-neutral-300 hover:text-white whitespace-nowrap">
              Technical Guides →
            </Link>
            <Link href="/vps-cloud/" className="text-neutral-300 hover:text-white whitespace-nowrap">
              VPS &amp; Cloud Hub →
            </Link>
            <Link href="/services/database-development/" className="text-neutral-300 hover:text-white whitespace-nowrap">
              Database Development →
            </Link>
            <Link href="/assistant/" className="text-neutral-300 hover:text-white whitespace-nowrap">
              Company Assistant →
            </Link>
            <Link href="/projects/" className="text-neutral-300 hover:text-white whitespace-nowrap">
              Engineering Case Studies →
            </Link>
            <Link href="/products/" className="text-neutral-300 hover:text-white whitespace-nowrap">
              Software Platforms →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
