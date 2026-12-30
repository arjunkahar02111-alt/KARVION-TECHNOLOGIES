import Link from "next/link";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";
import { FreeSeoToolsClient } from "@/components/FreeSeoToolsClient";
import { PageHeader } from "@/components/PageHeader";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Free SEO Tools for Websites | Karvion Technologies",
  description:
    "Free SEO utilities: Meta Tag & SERP preview, Robots.txt generator, XML sitemap validator, JSON-LD schema generator, and HTML checklist.",
  path: "/free-seo-tools/",
});

const SEO_CHECKLIST = [
  {
    title: "Canonicalization & Query Hygiene",
    detail:
      "Every indexable page should emit one absolute HTTPS canonical URL matching your preferred hostname and trailing-slash convention, while parameter filters point cleanly to their parent URL.",
    href: "/blog/technical-seo-and-http-security-headers-for-modern-nextjs-apps/",
    label: "Read Next.js Technical SEO Guide",
  },
  {
    title: "XML Sitemaps & Robots Governance",
    detail:
      "Include only HTTP 200 indexable canonical URLs inside sitemap.xml. Never use robots.txt to hide pages that already need Googlebot to crawl a noindex or canonical tag.",
    href: "/free-tools/",
    label: "Open HTTP Header & DNS Tools",
  },
  {
    title: "Valid JSON-LD Structured Data",
    detail:
      "Publish Organization, WebSite, BreadcrumbList, Article, Service, and SoftwareApplication JSON-LD that reflects real, visible page content—never fabricated reviews or ratings.",
    href: "/services/web-development/",
    label: "Web & SEO Architecture Services",
  },
];

export default function FreeSeoToolsPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Free SEO Utilities"
        title="Free SEO"
        accentTitle="tools"
        description="Practical, zero-cost technical SEO tools for generating metadata, validating sitemaps, building JSON-LD schema, and auditing HTML headings."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Free SEO Tools", path: "/free-seo-tools/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-12">
        <FreeSeoToolsClient />

        <section className="space-y-5 pt-4 border-t border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-[11px] font-mono-tech uppercase text-[#89AACC] flex items-center gap-2 mb-1">
                <Search className="w-3.5 h-3.5" /> Technical SEO Best Practices
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Production Crawlability &amp; Indexing Reference
              </h2>
            </div>
            <Link href="/guides/" className="text-xs font-mono-tech text-[#89AACC] hover:underline shrink-0">
              Browse Engineering Guides →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SEO_CHECKLIST.map((item) => (
              <div key={item.title} className="liquid-glass rounded-2xl p-6 border border-white/10 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono-tech text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>VERIFIED STANDARD</span>
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight text-white">{item.title}</h3>
                  <p className="text-xs text-neutral-300 font-light leading-relaxed">{item.detail}</p>
                </div>
                <Link href={item.href} className="inline-flex items-center gap-1 text-xs font-mono-tech text-[#89AACC] hover:underline">
                  {item.label} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>

          <div className="liquid-glass rounded-2xl p-6 sm:p-7 border border-white/10 space-y-4">
            <h3 className="text-xl font-semibold tracking-tight text-white">How to Audit New Pages Before Publishing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-neutral-300 leading-relaxed">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h4 className="font-semibold text-white">1. Title &amp; Meta Description Discipline</h4>
                <p>Keep page titles concise (typically 45–60 characters) with unique, intent-specific meta descriptions (120–160 characters) so search snippets never truncate mid-phrase or duplicate across routes.</p>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-1.5">
                <h4 className="font-semibold text-white">2. Single H1 &amp; Clean Heading Hierarchy</h4>
                <p>Render exactly one descriptive H1 matching the primary page topic, followed by logical H2/H3 sections and valid JSON-LD graphs grounded strictly in visible text.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
