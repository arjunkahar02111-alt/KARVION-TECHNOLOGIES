import Link from "next/link";
import { ArrowRight, ArrowUpRight, Layers } from "lucide-react";
import { MotionReveal, StaggerGrid, StaggerItem } from "@/components/MotionPrimitives";
import { PageHeader } from "@/components/PageHeader";
import { SpotlightTiltCard } from "@/components/SpotlightTiltCard";
import { getAllProducts } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Proprietary Products & Platforms | Karvion Technologies",
  description:
    "Explore Karvion Technologies' software platforms: Karvion API Manager, Developer Tools, AI Studio, Security Intelligence, and Network Intelligence.",
  path: "/products/",
});

export default async function ProductsPage() {
  await ensurePublicCmsHydrated();
  const products = getAllProducts();
  return (
    <div className="bg-[#06080d] min-h-screen pb-24">
      <PageHeader
        eyebrow="Proprietary Products"
        title="Software"
        accentTitle="platforms"
        description="Proprietary tools and R&D platforms engineered by Karvion Technologies. Every product lists its verified development status transparently."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Products", path: "/products/" },
        ]}
      />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-12 space-y-12">
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => {
            const isBeta = /beta/i.test(p.status);
            return (
              <StaggerItem key={p.slug} className={isBeta ? "md:col-span-2 lg:col-span-2" : ""}>
                <SpotlightTiltCard maxTilt={4} className="h-full">
                  <div
                    className={`liquid-glass kinetic-card rounded-2xl p-6 border ${
                      isBeta
                        ? "border-sky-400/35 bg-gradient-to-br from-sky-500/[0.06] via-[#0d111a]/90 to-[#0d111a]/90"
                        : "border-white/10"
                    } flex flex-col justify-between group h-full`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
                            isBeta
                              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                              : "bg-black/70 border-white/15 text-sky-300"
                          }`}
                        >
                          {isBeta ? (
                            <span className="relative flex h-2 w-2 shrink-0">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                            </span>
                          ) : null}
                          {p.status}
                        </span>
                        <Link
                          href={`/products/${p.slug}/`}
                          aria-label={`Inspect ${p.name}`}
                          className="text-neutral-400 hover:text-white transition-colors"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </Link>
                      </div>
                      <Link href={`/products/${p.slug}/`} className="block">
                        <h2 className="text-2xl font-semibold tracking-tight text-white group-hover:text-[#89AACC] transition-colors mb-2">
                          {p.name}
                        </h2>
                      </Link>
                      <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed mb-4">{p.tagline}</p>
                    </div>
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-1.5 pt-4 border-t border-white/10">
                        {p.techStack.map((t) => (
                          <span key={t} className="px-2.5 py-0.5 rounded-full bg-white/5 text-[11px] text-neutral-300">
                            {t}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <Link href={`/products/${p.slug}/`} className="text-[#89AACC] font-medium hover:underline">
                          {isBeta ? "Inspect Platform Spec →" : "View Architecture & Roadmap →"}
                        </Link>
                        {p.slug === "karvion-developer-tools" ? (
                          <Link href="/free-tools/" className="interactive-press px-3 py-1 rounded-full accent-gradient text-black font-semibold text-[11px]">
                            Open Live Tools
                          </Link>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </SpotlightTiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <MotionReveal>
          <section className="liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-5">
          <div className="text-xs font-medium uppercase tracking-wider text-[#89AACC] flex items-center gap-2">
            <Layers className="w-3.5 h-3.5" /> Live Utilities &amp; Custom Platform Engineering
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-white">
            Try Our Live Developer Tools or Commission a Custom Build
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 font-light leading-relaxed max-w-3xl">
            While several Karvion platforms are in active Beta or R&amp;D stages, engineering teams can immediately use our free browser-native security and SEO utilities or engage Karvion Technologies to deploy tailored API gateways, RAG AI workflows, and infrastructure monitoring stacks for their own organization.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Transparent Roadmap Statuses</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Each platform displays its exact stage (Beta, In Development, or Coming Soon) so technical evaluators never confuse upcoming modules with generally available releases.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Modular API &amp; Cloud Readiness</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Built on TypeScript, Next.js, Python FastAPI, PostgreSQL, and Redis so components can deploy either in managed cloud environments or dedicated client VPS infrastructure.
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
              <h3 className="text-sm font-semibold text-white">Custom Enterprise Licensing</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Organizations requiring dedicated single-tenant deployments, custom SSO, or API gateway extensions can request scoped custom builds directly through our engineering team.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-1 text-xs">
            <Link href="/free-tools/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full accent-gradient text-black font-semibold">
              Open Free Dev Tools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/free-seo-tools/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white hover:border-[#89AACC]">
              Open Free SEO Tools <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link href="/docs/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-[#89AACC] hover:text-white">
              Documentation Portal <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
        </MotionReveal>
      </div>
    </div>
  );
}
