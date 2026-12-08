import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { getAllProducts } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "Documentation Portal | Karvion Technologies",
  description: "Technical documentation, API standards, and product specifications for Karvion Technologies platforms.",
  path: "/docs/",
});

export default function DocsPage() {
  const products = getAllProducts();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// DOCUMENTATION PORTAL"
        title="Technical"
        accentTitle="documentation"
        description="Architecture references, REST API standards, and product roadmaps."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Documentation", path: "/docs/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((p) => (
            <div key={p.slug} className="liquid-glass rounded-3xl p-6 border border-white/10 space-y-3">
              <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono-tech text-[#89AACC]">
                {p.status}
              </span>
              <h2 className="text-xl font-display italic text-white">{p.name}</h2>
              <p className="text-xs text-neutral-300 leading-relaxed">{p.overview}</p>
              <Link href={`/products/${p.slug}/`} className="inline-block text-xs text-[#89AACC] hover:underline">
                View Product Specification →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
