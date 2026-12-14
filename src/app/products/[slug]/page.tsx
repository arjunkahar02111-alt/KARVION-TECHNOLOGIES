import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getProductBySlug } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureMongoHydrated();
  const prod = getProductBySlug(slug);
  if (!prod || !prod.isPublished) {
    return buildMetadata({ title: "Product Not Found", description: "", path: `/products/${slug}/`, noindex: true });
  }
  return buildMetadata({ title: prod.seoTitle, description: prod.seoDescription, path: `/products/${prod.slug}/` });
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureMongoHydrated();
  const prod = getProductBySlug(slug);
  if (!prod || !prod.isPublished) notFound();

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: prod.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web / Cloud",
    description: prod.overview,
    url: canonicalUrl(`/products/${prod.slug}/`),
    publisher: { "@id": ORGANIZATION_ID },
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }} />
      <PageHeader
        eyebrow={`// PRODUCT STATUS: ${prod.status.toUpperCase()}`}
        title={prod.name}
        description={prod.tagline}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products/" },
          { name: prod.name, path: `/products/${prod.slug}/` },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-5">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-[11px] font-mono-tech uppercase bg-white/5 border border-white/15 text-[#89AACC] mb-3">
                Current Status: {prod.status}
              </span>
              <h2 className="text-2xl font-display italic text-white mb-2">Product Overview</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{prod.overview}</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-2">Problem It Solves</h2>
              <p className="text-sm text-neutral-300 font-light leading-relaxed">{prod.problemSolved}</p>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-3">Core Capabilities</h2>
              <ul className="space-y-2">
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
            <div className="liquid-glass rounded-3xl p-6 border border-white/10">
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

            <div className="liquid-glass rounded-3xl p-6 border border-white/10">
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

            <div className="liquid-glass-strong rounded-3xl p-6 border border-white/20 space-y-3">
              <h2 className="text-xl font-display italic text-white">Interested in {prod.name}?</h2>
              <p className="text-xs text-neutral-300">
                Request beta access, custom deployment, or enterprise licensing information.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href={`/contact/?kind=Product%20Access&service=${encodeURIComponent(prod.name)}`}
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
      </div>
    </div>
  );
}
