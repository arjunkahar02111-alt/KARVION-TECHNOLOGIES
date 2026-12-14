import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { getAllProducts } from "@/lib/db";
import { ensureMongoHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Proprietary Products & Platforms | Karvion Technologies",
  description:
    "Explore Karvion Technologies' software platforms: Karvion API Manager, Developer Tools, AI Studio, Security Intelligence, and Network Intelligence.",
  path: "/products/",
});

export default async function ProductsPage() {
  await ensureMongoHydrated();
  const products = getAllProducts();
  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <PageHeader
        eyebrow="// PROPRIETARY PRODUCTS"
        title="Software"
        accentTitle="platforms"
        description="Proprietary tools and R&D platforms engineered by Karvion Technologies. Every product lists its verified development status transparently."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <Link
            key={p.slug}
            href={`/products/${p.slug}/`}
            className="liquid-glass rounded-3xl p-6 border border-white/10 hover:border-white/25 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-mono-tech uppercase bg-black/70 border border-white/15 text-[#89AACC]">
                  {p.status}
                </span>
                <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-white" />
              </div>
              <h2 className="text-2xl font-display italic text-white mb-2">{p.name}</h2>
              <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-4">{p.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-4 border-t border-white/10">
              {p.techStack.map((t) => (
                <span key={t} className="px-2.5 py-0.5 rounded-full bg-white/5 text-[10px] text-neutral-300">
                  {t}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
