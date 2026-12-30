import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, CheckCircle2, Layers } from "lucide-react";
import { BlogReadingProgress } from "@/components/BlogArticleEnhancements";
import { PageHeader } from "@/components/PageHeader";
import { ProductPreviewWorkbench } from "@/components/ProductPreviewWorkbench";
import { SectionJumpBar } from "@/components/SectionJumpBar";
import { getAllProducts, getProductBySlug } from "@/lib/db";
import { contactHref } from "@/lib/links";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

const PRODUCT_CROSS_LINKS: Record<
  string,
  Array<{ label: string; href: string; kind: string }>
> = {
  "karvion-ai-studio": [
    { label: "AI & Machine Learning Services", href: "/services/ai-development/", kind: "Service" },
    { label: "AI Agent Development", href: "/services/ai-agent-development/", kind: "Service" },
    { label: "RAG Architecture Technical Guide", href: "/blog/retrieval-augmented-generation-rag-for-business-apps/", kind: "Guide" },
    { label: "Interactive Company Assistant", href: "/assistant/", kind: "Demo" },
  ],
  "karvion-developer-tools": [
    { label: "Free Developer & Security Tools", href: "/free-tools/", kind: "Live Tool" },
    { label: "Free Technical SEO Tools", href: "/free-seo-tools/", kind: "Live Tool" },
    { label: "Security Knowledge Centre", href: "/security-center/", kind: "Guide" },
    { label: "API Development & Management", href: "/services/api-development/", kind: "Service" },
  ],
  "karvion-api-manager": [
    { label: "API Development & Gateways", href: "/services/api-development/", kind: "Service" },
    { label: "API Security Testing", href: "/services/api-security/", kind: "Service" },
    { label: "API Gateway Case Study", href: "/projects/api-management-platform/", kind: "Case Study" },
    { label: "Designing Secure REST APIs Guide", href: "/blog/designing-secure-rest-apis-rate-limiting-auth/", kind: "Guide" },
  ],
  "karvion-security-intelligence": [
    { label: "Penetration Testing Services", href: "/services/penetration-testing/", kind: "Service" },
    { label: "Penetration Testing Guide", href: "/blog/what-is-penetration-testing-authorized-security-guide/", kind: "Guide" },
    { label: "Security Knowledge Centre", href: "/security-center/", kind: "Resource" },
    { label: "Vulnerability Assessment", href: "/services/vulnerability-assessment/", kind: "Service" },
  ],
  "karvion-network-intelligence": [
    { label: "VPS & Cloud Operations Hub", href: "/vps-cloud/", kind: "Hub" },
    { label: "Managed VPS Operations", href: "/services/vps-management/", kind: "Service" },
    { label: "Ubuntu VPS Docker Guide", href: "/blog/deploying-secure-nextjs-apps-ubuntu-vps-docker-nginx/", kind: "Guide" },
    { label: "Network Engineering", href: "/services/network-engineering/", kind: "Service" },
  ],
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const prod = getProductBySlug(slug);
  if (!prod || !prod.isPublished) {
    return buildMetadata({ title: "Product Not Found", description: "", path: `/products/${slug}/`, noindex: true });
  }
  return buildMetadata({
    title: prod.seoTitle,
    description: prod.seoDescription,
    path: `/products/${prod.slug}/`,
    imageAlt: `${prod.name} (${prod.status}) — KARVION TECHNOLOGIES`,
  });
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensurePublicCmsHydrated();
  const prod = getProductBySlug(slug);
  if (!prod || !prod.isPublished) notFound();

  const siblingProducts = getAllProducts().filter((p) => p.slug !== prod.slug).slice(0, 3);
  const crossLinks = PRODUCT_CROSS_LINKS[prod.slug] || [
    { label: "Services Directory", href: "/services/", kind: "Directory" },
    { label: "Technical Guides", href: "/guides/", kind: "Guides" },
    { label: "Documentation Portal", href: "/docs/", kind: "Docs" },
  ];

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: prod.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web / Cloud",
    description: prod.overview,
    featureList: prod.features,
    url: canonicalUrl(`/products/${prod.slug}/`),
    mainEntityOfPage: canonicalUrl(`/products/${prod.slug}/`),
    inLanguage: "en-US",
    author: { "@id": ORGANIZATION_ID },
    creator: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };

  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <BlogReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <PageHeader
        eyebrow={`Product Status: ${prod.status}`}
        title={prod.name}
        description={prod.tagline}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products/" },
          { name: prod.name, path: `/products/${prod.slug}/` },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-10 space-y-10">
        <SectionJumpBar
          sections={[
            { id: "product-workbench", label: "Architecture Preview" },
            { id: "product-overview", label: "Overview & Features" },
            { id: "product-pathways", label: "Connected Pathways" },
          ]}
        />

        <ProductPreviewWorkbench product={prod} />

        <div id="product-overview" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-6">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-wider bg-white/5 border border-white/15 text-[#89AACC] mb-3">
                Current Status: {prod.status}
              </span>
              <h2 className="text-2xl font-semibold tracking-tight text-white mb-2">Product Overview</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{prod.overview}</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-2">Problem It Solves</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{prod.problemSolved}</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">Core Capabilities</h2>
              <ul className="space-y-2.5">
                {prod.capabilities.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-xs sm:text-sm text-neutral-300">
                    <CheckCircle2 className="w-4 h-4 text-[#89AACC] shrink-0 mt-0.5" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="liquid-glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-semibold text-white mb-3">Key Features</h2>
              <ul className="space-y-2 text-xs sm:text-sm text-neutral-300">
                {prod.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="liquid-glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-semibold text-white mb-3">Intended Users &amp; Stack</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {prod.intendedUsers.map((u) => (
                  <span key={u} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-neutral-200">
                    {u}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {prod.techStack.map((t) => (
                  <span key={t} className="px-2.5 py-1 rounded-full bg-[#89AACC]/10 border border-[#89AACC]/30 text-[11px] font-mono-tech text-[#a8c6e5]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="liquid-glass-strong rounded-2xl p-6 border border-white/20 space-y-3">
              <h2 className="text-xl font-semibold tracking-tight text-white">Interested in {prod.name}?</h2>
              <p className="text-xs text-neutral-300">
                Request beta access, custom deployment, or enterprise licensing information.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={contactHref({ kind: "Product Access", service: prod.name })}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full accent-gradient text-black font-semibold text-xs"
                >
                  Request Access <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                {prod.docsPath ? (
                  <Link href={prod.docsPath} className="px-4 py-2.5 rounded-full liquid-glass text-xs text-white">
                    Documentation
                  </Link>
                ) : null}
                <Link href="/products/" className="px-4 py-2.5 rounded-full liquid-glass text-xs text-[#89AACC] hover:text-white">
                  All Products
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Related Engineering Services, Guides & Ecosystem */}
        <section id="product-pathways" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
              <Layers className="w-3.5 h-3.5" /> Related Services, Tools &amp; Guides
            </div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Connected Engineering Pathways
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed">
              {prod.name} integrates directly with Karvion Technologies&apos; engineering services, architecture guides, and hardened infrastructure tooling.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {crossLinks.map((cl) => (
                <Link
                  key={cl.href}
                  href={cl.href}
                  className="p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/10 flex items-center justify-between gap-2 text-xs text-neutral-200"
                >
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-[#89AACC]">{cl.kind}</div>
                    <div className="font-medium text-white mt-0.5">{cl.label}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#89AACC] shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
            <h2 className="text-lg font-semibold text-white">More Karvion Platforms</h2>
            <div className="space-y-3">
              {siblingProducts.map((sp) => (
                <Link
                  key={sp.slug}
                  href={`/products/${sp.slug}/`}
                  className="block p-3.5 rounded-xl bg-white/[0.025] hover:bg-white/[0.06] border border-white/10 transition-colors"
                >
                  <div className="flex items-center justify-between text-[11px] font-medium text-[#89AACC]">
                    <span>{sp.status}</span>
                    <span>→</span>
                  </div>
                  <div className="text-sm font-medium text-white mt-0.5">{sp.name}</div>
                  <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">{sp.tagline}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
