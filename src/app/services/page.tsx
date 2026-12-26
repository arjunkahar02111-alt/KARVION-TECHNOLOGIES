import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ServicesDirectoryClient } from "@/components/ServicesDirectoryClient";
import { SERVICE_DIVISIONS } from "@/data/services";
import { getAllServices } from "@/lib/db";
import { ensurePublicCmsHydrated } from "@/lib/mongodb";
import { buildMetadata, canonicalUrl, ORGANIZATION_ID } from "@/lib/seo";

export const revalidate = 3600;

export const metadata = buildMetadata({
  title: "Services Directory | 14 Divisions | Karvion Technologies",
  description:
    "Explore 14 engineering & security divisions: custom software, APIs, Telegram & Discord bots, AI agents, cybersecurity, VPS hosting, and mobile apps.",
  path: "/services/",
});

export default async function ServicesDirectoryPage() {
  await ensurePublicCmsHydrated();
  const allServices = getAllServices();

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "KARVION TECHNOLOGIES Services Directory",
    url: canonicalUrl("/services/"),
    about: { "@id": ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: SERVICE_DIVISIONS.length,
      itemListElement: SERVICE_DIVISIONS.map((d, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: d.title,
        url: canonicalUrl(`/services/${d.slug}/`),
      })),
    },
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <PageHeader
        eyebrow="Complete Services Directory"
        title="Technology"
        accentTitle="services"
        description="Fourteen specialized engineering and cybersecurity divisions built to take projects from scoping and architecture through hardened deployment."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services/" },
        ]}
      />
      <ServicesDirectoryClient divisions={SERVICE_DIVISIONS} services={allServices} />
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 pt-4">
        <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-white">Explore Industry-Specific Engineering</h2>
            <p className="text-xs text-neutral-300 mt-1">
              See how our 14 service divisions map across SaaS, FinTech, AI, Gaming, Cloud, and Enterprise IT verticals.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/industries/" className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-xs text-white hover:border-[#89AACC]">
              Industries We Serve →
            </Link>
            <Link href="/solutions/" className="px-4 py-2 rounded-full accent-gradient text-black font-semibold text-xs">
              Solutions by Goal →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
