import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getAllProducts } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Documentation Portal | Karvion Technologies",
  description: "Technical documentation, API standards, and product specifications for Karvion Technologies platforms.",
  path: "/docs/",
});

export default async function DocsPage() {
  await ensurePublicCmsHydrated();
  const products = getAllProducts();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="Documentation Portal"
        title="Technical"
        accentTitle="documentation"
        description="Architecture references, REST API standards, and product roadmaps."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Documentation", path: "/docs/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((p) => (
            <div key={p.slug} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-[#89AACC]">
                {p.status}
              </span>
              <h2 className="text-xl font-semibold tracking-tight text-white">{p.name}</h2>
              <p className="text-xs text-neutral-300 leading-relaxed">{p.overview}</p>
              <Link href={`/products/${p.slug}/`} className="inline-block text-xs text-[#89AACC] hover:underline">
                View Product Specification →
              </Link>
            </div>
          ))}
        </div>

        <section className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white">Engineering &amp; API Architecture Standards</h2>
            <p className="text-xs sm:text-sm text-neutral-300 font-light mt-1 leading-relaxed">
              Core conventions applied across KARVION TECHNOLOGIES platforms, custom REST APIs, and managed infrastructure.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-white">REST API &amp; Gateway Conventions</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Scoped bearer tokens, JSON schema validation, sliding-window rate limits, and idempotent webhook retries.
              </p>
              <Link href="/services/api-development/" className="inline-block text-xs text-[#89AACC] hover:underline">
                API Development Services →
              </Link>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-white">Security &amp; Responsible Disclosure</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Strict CSP, HSTS, SSRF protections, and written authorization governance for security audits.
              </p>
              <Link href="/security-center/" className="inline-block text-xs text-[#89AACC] hover:underline">
                Security Knowledge Centre →
              </Link>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
              <h3 className="text-sm font-semibold text-white">Developer Utilities &amp; Support</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Browser-native security header inspectors, DNS tools, SEO validators, and engineering support channels.
              </p>
              <Link href="/free-tools/" className="inline-block text-xs text-[#89AACC] hover:underline">
                Open Free Dev Tools →
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
